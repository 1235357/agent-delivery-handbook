import unittest
from compare import compare, fixture


class Replay(unittest.TestCase):
    def test_equal_goodput_can_hide_regressions(self):
        report=compare(*fixture())
        self.assertEqual(report["delta_on_time_verified"],0)
        self.assertEqual(report["baseline"]["counts"]["attempts"],4)
        self.assertEqual(report["candidate"]["counts"]["attempts"],5)
        self.assertEqual(report["candidate"]["by_lane"]["report"]["on_time_verified"],0)
        self.assertEqual(report["candidate"]["interactive_verified_p95_ms"],1900)
        self.assertEqual(report["candidate"]["counts"]["unconfirmed"],1)

    def test_mismatched_replays(self):
        for change in ({"id":3},{"deadline_ms":3000},{"at_ms":20},{"elapsed_ms":5000000},
                       {"id":"private text"},{"raw":"not accepted"},{"result":"success"},
                       {"result":"unfinished"}):
            a,b=fixture()
            b["tasks"][0].update(change)
            with self.assertRaises(ValueError):
                compare(a,b)

    def test_missing_samples_and_partial(self):
        a,b=fixture()
        a["tasks"][0]["result"]="timeout"
        self.assertIsNone(compare(a,b)["baseline"]["interactive_verified_p95_ms"])
        b["tasks"].pop()
        with self.assertRaises(ValueError):
            compare(a,b)

    def test_no_real_and_synthetic_mixing(self):
        a,b=fixture()
        b["fixture"]=False
        with self.assertRaises(ValueError):
            compare(a,b)
