from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
from dataclasses import replace
import json
from pathlib import Path
import sqlite3
from tempfile import TemporaryDirectory
from threading import Barrier
import unittest

from notice_outbox import Conflict, Fact, Outbox, MAX_AGE

FACT = Fact("studio", "draft", 1, "orchard", "review", 100, True)


class TestOutbox(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.path = Path(tmp.name) / "receipts.db"
        self.store = Outbox(self.path)
        self.addCleanup(lambda: self.store.close())
        for ch in ("group", "mail"):
            self.store.route("orchard", ch, 1, enabled=True)

    def restart(self):
        self.store.close()
        self.store = Outbox(self.path)

    def states(self):
        return [row["state"] for row in self.store.timeline()]

    def test_second_intent_failure_rolls_back_everything(self):
        self.store.db.execute("""
            CREATE TRIGGER stop_second BEFORE INSERT ON notices WHEN NEW.channel='mail'
            BEGIN SELECT RAISE(ABORT,'synthetic second write failure'); END
        """)
        with self.assertRaises(sqlite3.IntegrityError):
            self.store.commit(FACT)
        self.restart()
        self.assertEqual(self.store.timeline(), [])
        self.assertIsNone(self.store.reserve("group", 101))
        self.store.db.execute("DROP TRIGGER stop_second")
        self.assertEqual(self.store.commit(FACT), "pending")
        self.assertEqual(self.states(), ["pending", "pending"])

    def test_crash_after_commit_before_reservation(self):
        self.store.commit(FACT)
        self.restart()
        self.assertEqual(self.store.commit(FACT), "replay")
        self.assertEqual(self.store.reserve("group", 101).generation, 1)
        self.assertEqual(self.states(), ["unknown", "pending"])

    def test_uncertain_group_cannot_reissue_or_block_mail(self):
        self.store.commit(FACT)
        group = self.store.reserve("group", 101)
        self.restart()
        self.assertIsNone(self.store.reserve("group", 102))
        mail = self.store.reserve("mail", 102)
        self.assertNotEqual(group.request, mail.request)
        self.assertNotEqual(group.body_hash, mail.body_hash)
        self.record(mail, "accepted")
        self.assertEqual(self.states(), ["unknown", "accepted"])
        self.record(mail, "confirmed")
        self.record(group, "rejected")
        self.assertEqual(self.states(), ["rejected", "confirmed"])

    def record(self, item, status):
        return self.store.record_receipt(item.request, item.body_hash, status)

    def test_later_proof_is_monotone_and_request_bound(self):
        self.store.commit(FACT)
        first = self.store.reserve("group", 101)
        other = self.store.reserve("mail", 101)
        with self.assertRaises(Conflict):
            self.store.record_receipt(first.request, other.body_hash, "confirmed")
        self.assertTrue(self.record(first, "confirmed"))
        self.assertFalse(self.record(first, "confirmed"))
        self.assertFalse(self.record(first, "accepted"))
        with self.assertRaises(Conflict):
            self.record(first, "rejected")
        self.assertEqual(self.states(), ["confirmed", "unknown"])

    def test_receipt_before_an_attempt_is_not_confirmation(self):
        self.store.commit(FACT)
        row = self.store.db.execute("SELECT request,body_hash FROM notices LIMIT 1").fetchone()
        with self.assertRaises(Conflict):
            self.store.record_receipt(*row, "confirmed")
        self.assertEqual(self.states(), ["pending", "pending"])

    def test_silent_cannot_be_replayed_with_notice(self):
        self.assertEqual(self.store.commit(replace(FACT, notify=False)), "silent")
        with self.assertRaises(Conflict):
            self.store.commit(FACT)
        self.assertEqual(self.states(), ["silent"])

    def test_later_binding_does_not_create_a_historical_delivery(self):
        no_route = replace(FACT, project="supply")
        self.assertEqual(self.store.commit(no_route), "no_route")
        self.store.route("supply", "group", 1, enabled=True)
        self.assertEqual(self.store.commit(no_route), "replay")
        self.assertIsNone(self.store.reserve("group", 104))
        self.assertEqual(self.states(), ["no_route"])

    def test_same_revision_cannot_change_or_move(self):
        self.store.commit(FACT)
        for changes in (dict(stage="complete"), dict(observed=42), dict(project="trade", revision=2)):
            with self.subTest(changes=changes), self.assertRaises(Conflict):
                self.store.commit(replace(FACT, **changes))
        self.assertEqual(self.states(), ["pending", "pending"])

    def test_producer_and_revision_are_stronger_than_arrival_time(self):
        self.store.commit(replace(FACT, revision=2, observed=99))
        self.assertEqual(self.store.commit(FACT), "stale")
        self.store.commit(replace(FACT, producer="research", revision=2, observed=99))
        results = [self.store.reserve("group", 102) for _ in range(2)]
        self.assertNotEqual(results[0].request, results[1].request)
        self.assertIsNone(self.store.reserve("group", 102))

    def test_changed_route_never_releases_an_old_notice(self):
        self.store.commit(FACT)
        self.store.route("orchard", "group", 2, enabled=False)
        self.store.route("orchard", "group", 3, enabled=True)
        with self.assertRaises(Conflict):
            self.store.route("orchard", "group", 1, enabled=True)
        self.assertIsNone(self.store.reserve("group", 101))
        self.assertEqual(self.states(), ["retired", "pending"])
        self.store.commit(replace(FACT, revision=2))
        self.assertEqual(self.store.reserve("group", 102).generation, 3)

    def test_new_revision_does_not_erase_ambiguous_history(self):
        self.store.commit(FACT)
        old = self.store.reserve("mail", 101)
        self.store.route("orchard", "mail", 2, enabled=True)
        self.store.commit(replace(FACT, revision=2, stage="complete", observed=102))
        fresh = self.store.reserve("mail", 103)
        self.assertEqual(self.states(), ["superseded", "unknown", "pending", "unknown"])
        self.record(old, "confirmed")
        self.assertNotEqual(fresh.request, old.request)
        self.assertEqual(self.states(), ["superseded", "confirmed", "pending", "unknown"])

    def test_exact_deadline_and_future(self):
        self.store.commit(FACT)
        self.assertIsNone(self.store.reserve("group", 99))
        self.assertIsNotNone(self.store.reserve("group", 100 + MAX_AGE))
        self.assertIsNone(self.store.reserve("mail", 101 + MAX_AGE))
        self.assertEqual(self.states(), ["unknown", "expired"])

    def test_three_workers_cannot_reserve_the_same_channel(self):
        self.store.commit(FACT)
        gate = Barrier(3, timeout=10)

        def worker(_):
            with closing(Outbox(self.path)) as store:
                gate.wait()
                return store.reserve("group", 101)

        with ThreadPoolExecutor(max_workers=3) as pool:
            results = list(pool.map(worker, range(3)))
        self.assertEqual(results.count(None), 2)
        self.assertEqual(self.states(), ["unknown", "pending"])

    def test_changed_queue_identity_or_content_stops_reservation(self):
        self.store.commit(FACT)
        self.store.db.execute("UPDATE notices SET body_hash='changed' WHERE channel='group'")
        self.store.db.execute("UPDATE notices SET request='changed' WHERE channel='mail'")
        for channel in ("group", "mail"):
            with self.subTest(channel=channel), self.assertRaises(Conflict):
                self.store.reserve(channel, 101)
        self.assertEqual(self.states(), ["pending", "pending"])

    def test_invalid_source_data(self):
        for fields in (dict(revision=True), dict(revision=0), dict(project="a@b"),
                       dict(stage="sold"), dict(observed=0.1), dict(notify=1)):
            with self.subTest(fields=fields), self.assertRaises(ValueError):
                replace(FACT, **fields)
        with self.assertRaises(ValueError):
            self.store.route("orchard", "mail", 2, enabled=1)
        self.assertEqual(self.store.timeline(), [])


class TestReplay(unittest.TestCase):
    def test_reference_traces_come_from_an_actual_run(self):
        from replay import CASES, replay
        stored = json.loads(Path(__file__).with_name("traces.json").read_bytes())
        self.assertEqual(stored, {key: replay(key) for key in CASES})

    def test_two_crash_points_are_indistinguishable_until_readback(self):
        from replay import replay
        before, lost = replay("before_call"), replay("lost_reply")
        for index in [1, 2, 3, 4]:
            self.assertEqual(before[index]["group"], lost[index]["group"])
            self.assertEqual(before[index]["calls"]["group"], 0)
            self.assertEqual(lost[index]["calls"]["group"], 1)
        self.assertEqual(before[-1]["group"], ["unknown"])
        self.assertEqual(lost[-1]["group"], ["confirmed"])
        self.assertEqual(before[-1]["mail"], lost[-1]["mail"])


if __name__ == "__main__":
    unittest.main()
