from dataclasses import replace
import unittest

from render import BASE, REVIEW, SENT, SEEN, Delivery, Review, assess, graphic, snapshots


class Artifacts(unittest.TestCase):
    def test_cases(self):
        samples = snapshots()
        self.assertEqual(len({s["id"] for s in samples}), 12)
        self.assertEqual(sum(s["decision"] == "observed" for s in samples), 1)

    def test_changed_output(self):
        self.assertEqual(assess(replace(BASE, output=graphic(13)), REVIEW), "review")

    def test_new_name_same_bytes(self):
        self.assertEqual(assess(replace(BASE, filename="copy.svg"), REVIEW), "ready")

    def test_scope_changes_need_review(self):
        for change in (dict(caption="different"), dict(destination="elsewhere"), dict(workflow="layout-v2")):
            self.assertEqual(assess(replace(BASE, **change), REVIEW), "review")

    def test_alias_is_not_a_join_key(self):
        for change in (dict(job=""), dict(completed="other"), dict(history="other"), dict(node="preview")):
            self.assertEqual(assess(replace(BASE, **change), REVIEW), "wait")

    def test_fail_closed_when_empty(self):
        for change in (dict(output=b""), dict(destination=" "), dict(caption=""), dict(workflow="")):
            self.assertEqual(assess(replace(BASE, **change), Review(None, True)), "wait")

    def test_review_withdrawal(self):
        inactive = replace(REVIEW, active=False)
        self.assertEqual(assess(BASE, inactive), "stop")
        self.assertEqual(assess(BASE, inactive, SENT), "investigate")

    def test_no_readback(self):
        self.assertEqual(assess(BASE, REVIEW, SENT), "accepted")
        self.assertEqual(assess(BASE, REVIEW, Delivery("send-1", BASE.key())), "unknown")

    def test_only_matching_evidence_is_observed(self):
        self.assertEqual(assess(BASE, REVIEW, SEEN), "observed")
        for key in ["request", "accepted_request", "post", "seen_post", "seen_key", "submitted_key"]:
            self.assertEqual(assess(BASE, REVIEW, replace(SEEN, **{key: "elsewhere"})), "investigate")

    def test_missing_receipt_stays_unresolved(self):
        self.assertEqual(assess(BASE, REVIEW, replace(SEEN, accepted_request=None)), "unknown")

    def test_old_handoff_cannot_reactivate(self):
        self.assertEqual(assess(replace(BASE, completed=None), REVIEW, SENT), "investigate")
        self.assertEqual(assess(BASE, replace(REVIEW, key=None), SENT), "investigate")

    def test_graphic_domain(self):
        for wrong in [0, 61, True, "twelve", 1.5]:
            with self.assertRaises(ValueError):
                graphic(wrong)


if __name__ == "__main__":
    unittest.main()
