import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from pathlib import Path
from threading import Barrier

from capacity import Request, benchmark, physical_slots, replay
from demo import run
from ledger import Conflict, Ledger, slot

T = datetime(2026, 12, 11, 16, tzinfo=timezone.utc)


class Fixture(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.path = Path(temp.name) / "events.db"
        self.store = Ledger(self.path)
        self.addCleanup(self.store.close)

    def reserve(self, version="v1"):
        return self.store.contact("x", "firm", version, eligible=True)

    def settle(self, eid="p", value=12000):
        return self.store.pay("x", eid, "order", value, 7000, 300, 1000, live=True)

    def alert(self, **kwargs):
        options = dict(project="x", channel="group", generation=2, source_project="x",
                       metric="reviewed", value=3, when=T)
        return self.store.bulletin(**(options | kwargs))

    def test_competing_claims_on_disk(self):
        start = Barrier(8)

        def claim(_):
            s = Ledger(self.path)
            try:
                start.wait(8)
                return s.contact("x", "firm", "v1", eligible=True)
            finally:
                s.close()
        with ThreadPoolExecutor(max_workers=8) as pool:
            self.assertEqual(sum(pool.map(claim, range(8))), 1)

    def test_unknown_survives_restart(self):
        self.assertTrue(self.reserve())
        self.store.close()
        self.store = Ledger(self.path)
        self.addCleanup(self.store.close)
        self.assertFalse(self.reserve())
        self.assertEqual(self.store.state("x", "contact/firm"), "unknown")

    def test_missing_consent_and_changed_facts(self):
        with self.assertRaises(PermissionError):
            self.store.contact("x", "firm", "v1", eligible="true")
        self.reserve()
        with self.assertRaises(Conflict):
            self.reserve("v2")
        with self.assertRaises(ValueError):
            self.store.contact("x", "invalid name with spaces", "v1", eligible=True)

    def test_no_revocation_race_in_history(self):
        self.reserve()
        self.store.opt_out("firm")
        with self.assertRaises(PermissionError):
            self.store.contact("y", "firm", "v1", eligible=True)
        self.store.observe("x", "event", "contact/firm", "accepted")
        self.assertEqual(self.store.state("x", "contact/firm"), "accepted")

    def test_unknown_is_not_delivery(self):
        self.reserve()
        for name in ("won", "qualified", "delivered"):
            with self.assertRaises(ValueError):
                self.store.observe("x", "e", "contact/firm", name)
        self.assertTrue(self.store.observe("x", "e", "contact/firm", "accepted"))
        self.assertFalse(self.store.observe("x", "e", "contact/firm", "accepted"))
        with self.assertRaises(Conflict):
            self.store.observe("x", "e", "contact/firm", "delivered")
        self.assertEqual(self.store.state("x", "contact/firm"), "accepted")

    def test_bounce_terminal(self):
        self.reserve()
        self.store.observe("x", "a", "contact/firm", "accepted")
        self.store.observe("x", "b", "contact/firm", "bounced")
        with self.assertRaises(ValueError):
            self.store.observe("x", "c", "contact/firm", "qualified")

    def test_order_double_key(self):
        self.assertTrue(self.settle())
        self.assertFalse(self.settle())
        self.assertFalse(self.settle("p2"))
        with self.assertRaises(Conflict):
            self.settle("p3", 12001)
        self.assertEqual(self.store.view("x", "order")["source"], "unknown")

    def test_refunds_immutable(self):
        self.settle()
        def apply(eid, n):
            return self.store.refund("x", eid, "order", "refund", n)
        self.assertTrue(apply("e1", 2000))
        self.assertFalse(apply("e1", 2000))
        self.assertFalse(apply("e2", 2000))
        with self.assertRaises(Conflict):
            apply("e3", 2001)
        self.assertEqual(self.store.view("x", "order")["contribution"], 1700)
        with self.assertRaises(ValueError):
            self.store.refund("x", "e4", "order", "other", 10001)
        self.assertTrue(self.store.refund("x", "e4", "order", "other", 10000))
        self.assertEqual(self.store.view("x", "order")["contribution"], -7300)

    def test_money_and_test_exclusion(self):
        for amount in (True, -1, 1.0, "100", 0, 10**13):
            with self.assertRaises(ValueError):
                self.settle(value=amount)
        with self.assertRaises(ValueError):
            self.store.pay("x", "p", "order", 12000, 7000, 300, 1000)
        with self.assertRaises(KeyError):
            self.store.view("x", "order")

    def test_unknown_order_is_not_zero(self):
        self.settle()
        with self.assertRaises(KeyError):
            self.store.refund("y", "s", "order", "r", 500)
        with self.assertRaises(KeyError):
            self.store.view("y", "order")

    def test_concurrent_refunds_no_overdraft(self):
        self.settle()
        barrier = Barrier(2)
        def race(name):
            s = Ledger(self.path)
            try:
                barrier.wait(8)
                return s.refund("x", name, "order", name, 7000)
            except ValueError:
                return False
            finally:
                s.close()
        with ThreadPoolExecutor(max_workers=2) as pool:
            self.assertEqual(sum(pool.map(race, ("r1", "r2"))), 1)
        self.assertEqual(self.store.view("x", "order")["retained"], 5000)

    def test_offsets_and_daily_edges(self):
        self.assertEqual(slot(T - timedelta(seconds=1)), "2026-12-11-16")
        self.assertEqual(slot(T), "2026-12-12-00")
        self.assertEqual(slot(T.astimezone(timezone(timedelta(hours=-6)))), slot(T))
        self.assertEqual(len({slot(T + timedelta(hours=i)) for i in range(24)}), 3)
        with self.assertRaises(ValueError):
            slot(T.replace(tzinfo=None))

    def test_disabled_old_and_cross_project(self):
        with self.assertRaises(PermissionError):
            self.alert()
        self.store.bind("x", "group", 1, verified=True)
        self.store.bind("x", "group", 2)
        for gen in (1, 2):
            with self.assertRaises(PermissionError):
                self.alert(generation=gen)
        with self.assertRaises(Conflict):
            self.store.bind("x", "group", 1, verified=True)
        self.store.bind("x", "group", 3, verified=True)
        for inputs in ({"source_project":"y"}, {"channel":"mail"}, {"metric":"raw_text"},
                       {"metric":"reviewed", "value":"raw"}, {"generation":2}):
            with self.assertRaises((PermissionError, ValueError)):
                self.alert(**({"generation":3} | inputs))

    def test_duplicate_milestone_and_slot(self):
        self.store.bind("x", "group", 2, verified=True)
        self.assertTrue(self.alert()[1])
        self.assertFalse(self.alert(when=T + timedelta(hours=7))[1])
        with self.assertRaises(Conflict):
            self.alert(value=4)
        self.assertTrue(self.alert(when=None, milestone="milestone1")[1])
        self.assertFalse(self.alert(when=None, milestone="milestone1")[1])
        self.store.bind("x", "group", 3, verified=True)
        with self.assertRaises(Conflict):
            self.alert(generation=3)
        self.assertTrue(self.alert(when=T + timedelta(hours=8), generation=3)[1])

    def test_group_cannot_become_lead(self):
        self.store.bind("x", "group", 2, verified=True)
        key, _ = self.alert()
        for stage in ("accepted", "delivered"):
            self.store.observe("x", stage, key, stage)
        with self.assertRaises(ValueError):
            self.store.observe("x", "c", key, "qualified")

    def test_complete_example(self):
        result = run(self.path)
        self.assertFalse(result["reserved_after_restart"])
        self.assertTrue(result["suppression_enforced"])
        self.assertEqual([r["contribution"] for r in result["commerce"]], [3500, 1700, 1700, -7300])
        self.assertEqual(result["bulletins"], {
            "group": {"slots": 3, "milestone":"unknown"},
            "mail": {"slots": 3, "milestone":"accepted"},
        })


class Capacity(unittest.TestCase):
    def test_pool_identity(self):
        self.assertEqual(physical_slots([("x", "p", 2), ("y", "p", 2)]), {"p":2})
        for pair in ([("x", "p", 2), ("y", "p", 3)], [("x", "p", 2), ("x", "q", 2)]):
            with self.assertRaises(ValueError):
                physical_slots(pair)

    def test_reconcile_only_and_zero_capacity(self):
        result = replay([Request("a", 1, 1, 2, "reconcile"), Request("b", 0, 1, 2, "batch")],
                        [("alias","unknown",0)], 5)
        self.assertEqual(result["reconcile_only"], ["a"])
        self.assertEqual(result["due_unfinished"], 1)
        self.assertEqual(result["completed"], 0)
        self.assertIsNone(result["interactive_max_ticks"])

    def test_goodput_requires_proof_and_deadline(self):
        busy, held = benchmark()
        self.assertEqual((busy["on_time_with_proof"], held["on_time_with_proof"]), (2, 5))
        self.assertEqual((busy["interactive_max_ticks"], held["interactive_max_ticks"]), (6, 1))
        for row in (busy, held):
            self.assertEqual(row["completed"], 7)
            self.assertEqual(row["reconcile_only"], ["lost-ack"])


if __name__ == "__main__":
    unittest.main()
