"""Unit tests for Harbor Print Works storefront and POD print-manifest gates."""
from concurrent.futures import ThreadPoolExecutor
from dataclasses import replace
import hashlib
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Barrier
import unittest

from storefront_gate import (
    DEFAULT_SHELLS,
    PENDING_SHIPPING_ESTIMATE,
    FulfillmentClaim,
    PrintOrder,
    ShellSpec,
    SupplierProvenance,
    WebhookGate,
    evaluate_fulfillment,
    evaluate_print_manifest,
    sign_webhook_payload,
)

ARTWORK_DIGEST = hashlib.sha256(b"harbor-print-works-synthetic-artwork-v4").hexdigest()
SECRET = b"harbor-synthetic-webhook-secret-2026"
SHOP = "harbor-print-works.example"

VALID_PROVENANCE = SupplierProvenance(
    sku="HPW-SLATE6PRO-CASE",
    region="US",
    origin="Harbor East Print Hub (US-East)",
    dispatch_window="3-5 business days",
    evidence_ref="prov-hpw-us-04",
    verified=True,
)

VALID_ORDER = PrintOrder(
    order_id="ord-hpw-401",
    sku="HPW-SLATE6PRO-CASE",
    device_model="Slate-6 Pro",
    design_id="harbor-crest",
    design_revision=4,
    expected_design_revision=4,
    artwork_sha256=ARTWORK_DIGEST,
    dpi=300,
    safe_area_ok=True,
)


class TestFulfillmentGate(unittest.TestCase):
    def test_allows_matching_verified_provenance_and_claim(self):
        claim = FulfillmentClaim(
            sku="HPW-SLATE6PRO-CASE",
            region="US",
            claimed_origin="Harbor East Print Hub (US-East)",
            claimed_window="3-5 business days",
        )
        decision = evaluate_fulfillment(claim, VALID_PROVENANCE)
        self.assertTrue(decision.allowed)
        self.assertEqual(decision.status, "verified")
        self.assertEqual(decision.origin, "Harbor East Print Hub (US-East)")
        self.assertEqual(decision.estimate, "3-5 business days")
        self.assertEqual(decision.evidence_ref, "prov-hpw-us-04")

    def test_allows_verified_provenance_without_hardcoded_claim(self):
        claim = FulfillmentClaim(sku="HPW-SLATE6PRO-CASE", region="US")
        decision = evaluate_fulfillment(claim, VALID_PROVENANCE)
        self.assertTrue(decision.allowed)
        self.assertEqual(decision.reason, "verified_provenance_supplied")
        self.assertEqual(decision.estimate, "3-5 business days")

    def test_refuses_hardcoded_claim_when_provenance_missing(self):
        claim = FulfillmentClaim(
            sku="HPW-SLATE6PRO-CASE",
            region="US",
            claimed_origin="Ships from West Coast Depot",
            claimed_window="2-day express",
        )
        decision = evaluate_fulfillment(claim, None)
        self.assertFalse(decision.allowed)
        self.assertEqual(decision.status, "refused_fallback")
        self.assertEqual(decision.origin, "Unverified")
        self.assertEqual(decision.estimate, PENDING_SHIPPING_ESTIMATE)
        self.assertIsNone(decision.evidence_ref)

    def test_fallback_when_provenance_unverified_flag_false(self):
        claim = FulfillmentClaim(sku="HPW-SLATE6PRO-CASE", region="US")
        decision = evaluate_fulfillment(claim, replace(VALID_PROVENANCE, verified=False))
        self.assertFalse(decision.allowed)
        self.assertEqual(decision.status, "fallback")
        self.assertEqual(decision.reason, "unverified_provenance")
        self.assertEqual(decision.estimate, PENDING_SHIPPING_ESTIMATE)

    def test_refuses_sku_mismatch(self):
        claim = FulfillmentClaim(
            sku="HPW-SLATE7-CASE",
            region="US",
            claimed_origin=VALID_PROVENANCE.origin,
            claimed_window=VALID_PROVENANCE.dispatch_window,
        )
        decision = evaluate_fulfillment(claim, VALID_PROVENANCE)
        self.assertFalse(decision.allowed)
        self.assertEqual(decision.reason, "sku_mismatch")
        self.assertEqual(decision.estimate, PENDING_SHIPPING_ESTIMATE)

    def test_refuses_region_mismatch(self):
        claim = FulfillmentClaim(
            sku="HPW-SLATE6PRO-CASE",
            region="EU",
            claimed_origin=VALID_PROVENANCE.origin,
            claimed_window=VALID_PROVENANCE.dispatch_window,
        )
        decision = evaluate_fulfillment(claim, VALID_PROVENANCE)
        self.assertFalse(decision.allowed)
        self.assertEqual(decision.reason, "region_mismatch")
        self.assertEqual(decision.estimate, PENDING_SHIPPING_ESTIMATE)

    def test_refuses_hardcoded_origin_or_window_mismatch(self):
        bad_origin = FulfillmentClaim(
            sku="HPW-SLATE6PRO-CASE",
            region="US",
            claimed_origin="Hardcoded Local Warehouse",
            claimed_window=VALID_PROVENANCE.dispatch_window,
        )
        d1 = evaluate_fulfillment(bad_origin, VALID_PROVENANCE)
        self.assertFalse(d1.allowed)
        self.assertEqual(d1.reason, "hardcoded_origin_mismatch")
        self.assertEqual(d1.estimate, PENDING_SHIPPING_ESTIMATE)

        bad_window = FulfillmentClaim(
            sku="HPW-SLATE6PRO-CASE",
            region="US",
            claimed_origin=VALID_PROVENANCE.origin,
            claimed_window="Next-day guaranteed",
        )
        d2 = evaluate_fulfillment(bad_window, VALID_PROVENANCE)
        self.assertFalse(d2.allowed)
        self.assertEqual(d2.reason, "hardcoded_window_mismatch")
        self.assertEqual(d2.estimate, PENDING_SHIPPING_ESTIMATE)

    def test_refuses_empty_evidence_ref_even_if_verified_true(self):
        claim = FulfillmentClaim(sku="HPW-SLATE6PRO-CASE", region="US")
        decision = evaluate_fulfillment(claim, replace(VALID_PROVENANCE, evidence_ref=" "))
        self.assertFalse(decision.allowed)
        self.assertEqual(decision.reason, "incomplete_provenance")
        self.assertEqual(decision.estimate, PENDING_SHIPPING_ESTIMATE)


class TestWebhookGate(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.db_path = Path(tmp.name) / "webhooks.sqlite"
        self.gate = WebhookGate(self.db_path, SECRET)
        self.addCleanup(lambda: self.gate.close())

    def restart(self):
        self.gate.close()
        self.gate = WebhookGate(self.db_path, SECRET)

    def _signed_body(self, **fields):
        payload = {"order_id": "ord-hpw-401", "sku": "HPW-SLATE6PRO-CASE", **fields}
        raw = json.dumps(payload, sort_keys=True, separators=(",", ":")).encode("utf-8")
        return raw, sign_webhook_payload(SECRET, raw)

    def test_accepts_valid_signed_webhook_once(self):
        body, sig = self._signed_body()
        res = self.gate.process(
            raw_body=body,
            signature=sig,
            shop_domain=SHOP,
            event_id="evt-hpw-001",
            topic="orders/paid",
        )
        self.assertTrue(res.accepted)
        self.assertEqual(res.status, "processed")
        self.assertEqual(res.triggered_actions, 1)
        self.assertEqual(res.total_dispatches, 1)

    def test_rejects_duplicate_replay_across_restart_without_double_dispatch(self):
        body, sig = self._signed_body()
        first = self.gate.process(
            raw_body=body,
            signature=sig,
            shop_domain=SHOP,
            event_id="evt-hpw-002",
            topic="orders/paid",
        )
        self.assertTrue(first.accepted)
        self.restart()
        replay = self.gate.process(
            raw_body=body,
            signature=sig,
            shop_domain=SHOP,
            event_id="evt-hpw-002",
            topic="orders/paid",
        )
        self.assertFalse(replay.accepted)
        self.assertEqual(replay.status, "rejected_duplicate")
        self.assertEqual(replay.triggered_actions, 0)
        self.assertEqual(replay.total_dispatches, 1)
        self.assertEqual(len(self.gate.dispatch_history()), 1)

    def test_rejects_tampered_hmac_without_recording_event(self):
        body, sig = self._signed_body()
        tampered = sig[:-1] + ("0" if sig[-1] != "0" else "1")
        res = self.gate.process(
            raw_body=body,
            signature=tampered,
            shop_domain=SHOP,
            event_id="evt-hpw-003",
            topic="orders/paid",
        )
        self.assertFalse(res.accepted)
        self.assertEqual(res.status, "rejected_hmac")
        self.assertEqual(res.triggered_actions, 0)
        self.assertEqual(res.total_dispatches, 0)
        # Valid delivery with the same event_id still succeeds because forged attempt never poisoned store.
        valid = self.gate.process(
            raw_body=body,
            signature=sig,
            shop_domain=SHOP,
            event_id="evt-hpw-003",
            topic="orders/paid",
        )
        self.assertTrue(valid.accepted)
        self.assertEqual(valid.total_dispatches, 1)

    def test_rejects_wrong_shop_domain_even_with_valid_hmac(self):
        body, sig = self._signed_body()
        for bad_shop in ("rogue-mirror.example", "https://harbor-print-works.example", ""):
            with self.subTest(bad_shop=bad_shop):
                res = self.gate.process(
                    raw_body=body,
                    signature=sig,
                    shop_domain=bad_shop,
                    event_id="evt-hpw-004",
                    topic="orders/paid",
                )
                self.assertFalse(res.accepted)
                self.assertEqual(res.status, "rejected_shop")
                self.assertEqual(res.triggered_actions, 0)
                self.assertEqual(res.total_dispatches, 0)

    def test_rejects_event_id_reused_with_different_payload(self):
        body1, sig1 = self._signed_body(qty=1)
        body2, sig2 = self._signed_body(qty=99)
        self.assertTrue(
            self.gate.process(
                raw_body=body1,
                signature=sig1,
                shop_domain=SHOP,
                event_id="evt-hpw-005",
                topic="orders/paid",
            ).accepted
        )
        conflict = self.gate.process(
            raw_body=body2,
            signature=sig2,
            shop_domain=SHOP,
            event_id="evt-hpw-005",
            topic="orders/paid",
        )
        self.assertFalse(conflict.accepted)
        self.assertEqual(conflict.status, "rejected_conflict")
        self.assertEqual(conflict.triggered_actions, 0)
        self.assertEqual(conflict.total_dispatches, 1)

    def test_rejects_malformed_json_even_with_valid_hmac(self):
        raw = b"{not-valid-json"
        sig = sign_webhook_payload(SECRET, raw)
        res = self.gate.process(
            raw_body=raw,
            signature=sig,
            shop_domain=SHOP,
            event_id="evt-hpw-006",
            topic="orders/paid",
        )
        self.assertFalse(res.accepted)
        self.assertEqual(res.status, "rejected_payload")
        self.assertEqual(res.total_dispatches, 0)

    def test_concurrent_duplicate_deliveries_dispatch_exactly_once(self):
        body, sig = self._signed_body()
        barrier = Barrier(6)

        def worker():
            with WebhookGate(self.db_path, SECRET) as w:
                barrier.wait(timeout=5)
                return w.process(
                    raw_body=body,
                    signature=sig,
                    shop_domain=SHOP,
                    event_id="evt-hpw-race",
                    topic="catalog/update",
                )

        with ThreadPoolExecutor(max_workers=6) as pool:
            outcomes = list(pool.map(lambda _: worker(), range(6)))

        self.assertEqual(sum(o.accepted for o in outcomes), 1)
        self.assertEqual(sum(o.triggered_actions for o in outcomes), 1)
        self.assertEqual(sum(o.status == "rejected_duplicate" for o in outcomes), 5)
        self.assertEqual(self.gate.total_dispatches(), 1)


class TestPrintManifestGate(unittest.TestCase):
    def test_valid_slate6_and_slate6_pro_emit_deterministic_manifest(self):
        d1 = evaluate_print_manifest(VALID_ORDER)
        d2 = evaluate_print_manifest(VALID_ORDER)
        self.assertTrue(d1.approved)
        self.assertEqual(d1.status, "ready_for_print")
        self.assertEqual(d1.bound_model, "Slate-6 Pro")
        self.assertEqual(d1.mesh_id, "mesh-slate6pro-r2")
        self.assertEqual(d1.manifest_sha256, d2.manifest_sha256)
        self.assertEqual(len(d1.manifest_sha256), 64)

        s6 = evaluate_print_manifest(replace(VALID_ORDER, device_model="Slate-6"))
        self.assertTrue(s6.approved)
        self.assertEqual(s6.bound_model, "Slate-6")
        self.assertNotEqual(s6.manifest_sha256, d1.manifest_sha256)

    def test_rejects_unmodeled_slate7_without_substituting_slate6(self):
        decision = evaluate_print_manifest(replace(VALID_ORDER, device_model="Slate-7"))
        self.assertFalse(decision.approved)
        self.assertEqual(decision.status, "rejected_unmodeled_shell")
        self.assertIsNone(decision.bound_model)
        self.assertIsNone(decision.mesh_id)
        self.assertIsNone(decision.manifest_sha256)
        self.assertIn("Slate-7", decision.reason)

    def test_rejects_unavailable_shell_entry(self):
        catalog = dict(DEFAULT_SHELLS)
        catalog["Slate-7"] = ShellSpec("Slate-7", "mesh-slate7-draft", "shell-draft", 2000, 4000, available=False)
        decision = evaluate_print_manifest(replace(VALID_ORDER, device_model="Slate-7"), catalog)
        self.assertFalse(decision.approved)
        self.assertEqual(decision.status, "rejected_unmodeled_shell")
        self.assertIsNone(decision.manifest_sha256)

    def test_rejects_low_dpi_and_boolean_dpi(self):
        low = evaluate_print_manifest(replace(VALID_ORDER, dpi=299))
        self.assertFalse(low.approved)
        self.assertEqual(low.status, "rejected_low_dpi")
        self.assertIsNone(low.manifest_sha256)

        bool_dpi = evaluate_print_manifest(replace(VALID_ORDER, dpi=True))
        self.assertFalse(bool_dpi.approved)
        self.assertEqual(bool_dpi.status, "rejected_low_dpi")

    def test_rejects_unsafe_print_area(self):
        decision = evaluate_print_manifest(replace(VALID_ORDER, safe_area_ok=False))
        self.assertFalse(decision.approved)
        self.assertEqual(decision.status, "rejected_safe_area")
        self.assertIsNone(decision.manifest_sha256)

    def test_rejects_design_revision_mismatch(self):
        decision = evaluate_print_manifest(replace(VALID_ORDER, design_revision=3, expected_design_revision=4))
        self.assertFalse(decision.approved)
        self.assertEqual(decision.status, "rejected_revision")
        self.assertIsNone(decision.manifest_sha256)

    def test_rejects_invalid_artwork_digest(self):
        decision = evaluate_print_manifest(replace(VALID_ORDER, artwork_sha256="not-a-sha256"))
        self.assertFalse(decision.approved)
        self.assertEqual(decision.status, "rejected_artwork")
        self.assertIsNone(decision.manifest_sha256)

    def test_manifest_digest_changes_when_artwork_or_model_changes(self):
        base = evaluate_print_manifest(VALID_ORDER)
        alt_art = hashlib.sha256(b"harbor-print-works-synthetic-artwork-v5").hexdigest()
        changed_art = evaluate_print_manifest(replace(VALID_ORDER, artwork_sha256=alt_art))
        changed_rev = evaluate_print_manifest(
            replace(VALID_ORDER, design_revision=5, expected_design_revision=5)
        )
        self.assertNotEqual(base.manifest_sha256, changed_art.manifest_sha256)
        self.assertNotEqual(base.manifest_sha256, changed_rev.manifest_sha256)


class TestBuildSnapshot(unittest.TestCase):
    def test_snapshot_presets_and_matrix_invariants(self):
        from build_storefront import build_snapshot, svg_unverified, svg_valid

        snap = build_snapshot()
        self.assertEqual(snap["brand"], "Harbor Print Works")
        self.assertEqual(len(snap["presets"]), 11)
        self.assertEqual(sum(p["all_pass"] for p in snap["presets"]), 2)
        self.assertEqual(len(snap["matrix"]["manifest"]), 24)
        self.assertEqual(
            snap["artifacts"]["shell-valid.svg"],
            hashlib.sha256(svg_valid()).hexdigest(),
        )
        self.assertEqual(
            snap["artifacts"]["shell-unverified.svg"],
            hashlib.sha256(svg_unverified()).hexdigest(),
        )

    def test_snapshot_never_leaks_slate7_manifest(self):
        from build_storefront import build_snapshot

        snap = build_snapshot()
        slate7 = [v for k, v in snap["matrix"]["manifest"].items() if k.startswith("Slate-7|")]
        self.assertEqual(len(slate7), 8)
        self.assertTrue(all(not item["approved"] and item["manifest_sha256"] is None for item in slate7))


if __name__ == "__main__":
    unittest.main()
