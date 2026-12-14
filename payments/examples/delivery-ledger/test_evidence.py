import unittest
from dataclasses import replace

from evidence import Lead, Window, cohort, preview, sample, version
from ledger import digest


class Evidence(unittest.TestCase):
    def test_denominator_changes_reading(self):
        partial, complete = sample().values()
        self.assertEqual(partial["missing"], ["bodies", "labels", "scope"])
        self.assertIsNone(partial["observed"]["short"]["qualified_per_delivery"])
        self.assertEqual(complete["observed"]["short"]["qualified_per_delivery"], "1")
        self.assertEqual(complete["observed"]["detail"]["qualified_per_delivery"], "1/2")
        self.assertEqual({row["qualified_per_eligible"] for row in complete["observed"].values()}, {"1/2"})

    def test_scope_and_window_not_counts(self):
        r = Window("a", "batch", True, True, True)
        x = Lead("company", "arm", "a", True, False)
        for rows, current, label in [([r], ["b"], "scope"), ([r, r], ["a"], "scope"),
                                      ([replace(r, batch="old")], ["a"], "different-window"),
                                      ([replace(r, complete_pages=False)], ["a"], "pages")]:
            result = cohort("batch", ["a"], current, rows, [x])
            self.assertIn(label, result["missing"])
            self.assertIsNone(result["observed"]["arm"]["qualified_per_delivery"])
        with self.assertRaises(ValueError):
            cohort("batch", ["a"], ["a"], [r], [x, replace(x, arm="b")])

    def test_unknown_is_not_zero(self):
        r = Window("a", "batch", True, True, True)
        x = Lead("company", "arm", "a", True, None)
        def project(lead):
            return cohort("batch", ["a"], ["a"], [r], [lead])["observed"]["arm"]
        self.assertIsNone(project(x)["qualified_per_delivery"])
        self.assertEqual(project(replace(x, qualified=False))["qualified_per_delivery"], "0")
        self.assertIsNone(project(replace(x, delivered=False))["qualified_per_delivery"])

    def test_approval_expires_on_any_content_change(self):
        facts = dict(project="x", lot="batch", asset_digest=digest("clip"), text_digest=digest("copy"),
                     workflow_digest=digest("v1"), channel="site")
        ok = version(**facts)
        full = dict(rights=True, disclosure=True, permitted=True, stock=True, **facts)
        self.assertTrue(preview(ok, **full))
        for k in full:
            value = digest("v2") if k.endswith("digest") else False if full[k] is True else "other"
            self.assertFalse(preview(ok, **(full | {k:value})))
