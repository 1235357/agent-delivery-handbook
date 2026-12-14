import unittest
from accounting import classify, summary, example


class Totals(unittest.TestCase):
    def test_demo(self):
        out = summary(example())
        self.assertEqual((out["nominal"], out["candidate"]), (60000, 12000))
        self.assertEqual([x["candidate"] for x in out["items"]], [0, 0, 0, 0, 12000])

    def test_ambiguous_payment_goes_to_review(self):
        row = example()[-1]
        for change in [dict(payments=()), dict(payments=(12000,12000)), dict(returned=1),
                       dict(payments=(2000,10000)), dict(state="cancelled"), dict(payments=(1,))]:
            self.assertEqual(classify(row._replace(**change)), ("check", 0))
        with self.assertRaises(ValueError):
            summary([row,row])
        with self.assertRaises(ValueError):
            classify(row._replace(returned=-1))
