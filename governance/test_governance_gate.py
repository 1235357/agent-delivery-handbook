"""Offline unit tests for Case 07: SignalDesk five-gate governance & cost guardrails."""
import base64
import hashlib
import json
from pathlib import Path
import re
import unittest
import xml.etree.ElementTree as ET

from governance_gate import (
    ASSISTANT_NAME,
    CLOUD_HOST,
    DEV_ROOM,
    EXEC_ROOM,
    LOW_SIGNAL_BOILERPLATE_TAGS,
    OWNER_NAME,
    decision_dict,
    evaluate_policy_update,
    evaluate_proactive_brief,
    evaluate_reply_trigger,
    evaluate_spend_guardrail,
    evaluate_tool_mutation,
)


class TestGate1RoleAwareConservativeAutonomy(unittest.TestCase):
    def test_explicit_mention_allows_known_roles_in_mixed_room(self):
        for role in ("owner", "client", "vendor", "engineer"):
            with self.subTest(role=role):
                dec = evaluate_reply_trigger("mixed_external", role, True, False, "conservative")
                self.assertTrue(dec.allowed)
                self.assertEqual(dec.status, "reply_allowed")
                self.assertEqual(dec.reply_mode, "full_reply")
                self.assertFalse(dec.role_unknown_caution)
                self.assertEqual(dec.channel_name, EXEC_ROOM)

    def test_explicit_mention_unknown_role_in_mixed_room_forces_read_only_caution(self):
        dec = evaluate_reply_trigger("mixed_external", "unknown", True, True, "balanced")
        self.assertTrue(dec.allowed)
        self.assertEqual(dec.status, "reply_allowed")
        self.assertEqual(dec.reply_mode, "read_only_safe_reply")
        self.assertTrue(dec.role_unknown_caution)

    def test_explicit_mention_unknown_role_in_internal_dev_does_not_flag_mixed_caution(self):
        dec = evaluate_reply_trigger("internal_dev", "unknown", True, False, "conservative")
        self.assertTrue(dec.allowed)
        self.assertEqual(dec.status, "reply_allowed")
        self.assertEqual(dec.reply_mode, "full_reply")
        self.assertFalse(dec.role_unknown_caution)
        self.assertEqual(dec.channel_name, DEV_ROOM)

    def test_unmentioned_aggressive_in_mixed_external_is_blocked(self):
        dec = evaluate_reply_trigger("mixed_external", "owner", False, True, "aggressive")
        self.assertFalse(dec.allowed)
        self.assertEqual(dec.status, "blocked_aggressive_in_mixed_room")
        self.assertEqual(dec.reply_mode, "none")

    def test_unmentioned_conservative_in_mixed_external_is_suppressed(self):
        dec = evaluate_reply_trigger("mixed_external", "owner", False, True, "conservative")
        self.assertFalse(dec.allowed)
        self.assertEqual(dec.status, "suppressed_conservative")

    def test_unmentioned_balanced_in_mixed_external_allows_only_owner_or_engineer_on_hit(self):
        for role in ("owner", "engineer"):
            with self.subTest(role=role):
                dec = evaluate_reply_trigger("mixed_external", role, False, True, "balanced")
                self.assertTrue(dec.allowed)
                self.assertEqual(dec.status, "reply_allowed_scoped_whitelist")
                self.assertEqual(dec.reply_mode, "full_reply")

    def test_unmentioned_balanced_in_mixed_external_suppresses_client_vendor_unknown_or_no_hit(self):
        for role, hit in (("client", True), ("vendor", True), ("unknown", True), ("owner", False), ("engineer", False)):
            with self.subTest(role=role, hit=hit):
                dec = evaluate_reply_trigger("mixed_external", role, False, hit, "balanced")
                self.assertFalse(dec.allowed)
                self.assertEqual(dec.status, "suppressed_out_of_scope")

    def test_unmentioned_internal_dev_allows_only_when_named_or_tool_key_hit(self):
        ok = evaluate_reply_trigger("internal_dev", "engineer", False, True, "conservative")
        self.assertTrue(ok.allowed)
        self.assertEqual(ok.status, "reply_allowed_internal")

        muted = evaluate_reply_trigger("internal_dev", "engineer", False, False, "balanced")
        self.assertFalse(muted.allowed)
        self.assertEqual(muted.status, "suppressed_no_trigger_hit")


class TestGate2ReportAntiEntropyAndBurstSuppression(unittest.TestCase):
    def test_low_signal_boilerplate_tags_are_suppressed(self):
        for tag in sorted(LOW_SIGNAL_BOILERPLATE_TAGS) + ["[heartbeat]"]:
            with self.subTest(tag=tag):
                dec = evaluate_proactive_brief(tag, 240, 1, 0, True, True)
                self.assertFalse(dec.allowed)
                self.assertEqual(dec.status, "suppressed_low_signal_boilerplate")

    def test_missing_owner_action_or_who_what_ask_is_suppressed(self):
        no_action = evaluate_proactive_brief("[Decision Needed]", 240, 1, 0, False, True)
        self.assertFalse(no_action.allowed)
        self.assertEqual(no_action.status, "suppressed_no_owner_decision_needed")

        no_ask = evaluate_proactive_brief("[Decision Needed]", 240, 1, 0, True, False)
        self.assertFalse(no_ask.allowed)
        self.assertEqual(no_ask.status, "suppressed_no_owner_decision_needed")

    def test_overlong_chars_or_too_many_chunks_blocks_until_compressed(self):
        too_long = evaluate_proactive_brief("[Decision Needed]", 901, 1, 0, True, True)
        self.assertFalse(too_long.allowed)
        self.assertEqual(too_long.status, "blocked_overlong_brief_compress_first")

        too_chunky = evaluate_proactive_brief("[Decision Needed]", 500, 3, 0, True, True)
        self.assertFalse(too_chunky.allowed)
        self.assertEqual(too_chunky.status, "blocked_overlong_brief_compress_first")

        at_boundary = evaluate_proactive_brief("[Decision Needed]", 900, 2, 0, True, True)
        self.assertTrue(at_boundary.allowed)
        self.assertEqual(at_boundary.status, "brief_approved_concise")

    def test_burst_cooldown_defers_when_recent_sends_reach_limit(self):
        dec = evaluate_proactive_brief("[Decision Needed]", 320, 1, 1, True, True, max_recent_sends=1)
        self.assertFalse(dec.allowed)
        self.assertEqual(dec.status, "deferred_cooldown_anti_fatigue")

    def test_concise_actionable_brief_is_approved(self):
        dec = evaluate_proactive_brief("[Decision Needed]", 380, 1, 0, True, True)
        self.assertTrue(dec.allowed)
        self.assertEqual(dec.status, "brief_approved_concise")

    def test_boilerplate_suppression_precedes_length_and_cooldown(self):
        dec = evaluate_proactive_brief("[Routine Status]", 1800, 5, 4, False, False)
        self.assertFalse(dec.allowed)
        self.assertEqual(dec.status, "suppressed_low_signal_boilerplate")


class TestGate3ToolReceiptContract(unittest.TestCase):
    def test_read_only_tool_passes_without_write_receipt(self):
        dec = evaluate_tool_mutation("inspect_cloud_usage", False, False, True, False, "snapshot_read")
        self.assertTrue(dec.allowed)
        self.assertFalse(dec.mutation_verified)
        self.assertTrue(dec.retry_safe)
        self.assertEqual(dec.status, "read_only_ok")

    def test_write_tool_without_grant_blocks_read_only_role_without_pretend_retry(self):
        dec = evaluate_tool_mutation("update_routing_rule", True, False, False, False, "unchanged")
        self.assertFalse(dec.allowed)
        self.assertFalse(dec.mutation_verified)
        self.assertFalse(dec.retry_safe)
        self.assertEqual(dec.status, "blocked_read_only_role")
        self.assertIn("cannot mutate", dec.operator_notice)
        self.assertIn("do not pretend to retry", dec.operator_notice)

    def test_attempted_write_without_structured_receipt_marks_unverified_and_retry_unsafe(self):
        dec = evaluate_tool_mutation("update_routing_rule", True, True, True, False, "audit_pending")
        self.assertFalse(dec.allowed)
        self.assertFalse(dec.mutation_verified)
        self.assertFalse(dec.retry_safe)
        self.assertTrue(dec.requires_state_inspection)
        self.assertEqual(dec.status, "write_outcome_unverified")
        self.assertEqual(dec.observed_target_state, "audit_pending")

    def test_attempted_write_with_structured_receipt_verifies_mutation(self):
        dec = evaluate_tool_mutation("update_routing_rule", True, True, True, True, "rule_rev_14_active")
        self.assertTrue(dec.allowed)
        self.assertTrue(dec.mutation_verified)
        self.assertFalse(dec.requires_state_inspection)
        self.assertEqual(dec.status, "write_receipt_verified")

    def test_authorized_write_not_yet_executed_does_not_claim_verified(self):
        dec = evaluate_tool_mutation("update_routing_rule", True, True, False, False, "unchanged")
        self.assertTrue(dec.allowed)
        self.assertFalse(dec.mutation_verified)
        self.assertEqual(dec.status, "write_authorized_pending")

    def test_receipt_without_execution_attempted_fails_closed_unverified(self):
        dec = evaluate_tool_mutation("update_routing_rule", True, True, False, True, "uninspected")
        self.assertFalse(dec.allowed)
        self.assertFalse(dec.mutation_verified)
        self.assertFalse(dec.retry_safe)
        self.assertTrue(dec.requires_state_inspection)
        self.assertEqual(dec.status, "write_outcome_unverified")
        self.assertEqual(dec.reason, "structured_receipt_without_execution_attempted_inconsistent")


class TestGate4CloudSpendGuardrailAndDelayedMetering(unittest.TestCase):
    def test_nonpositive_hard_cap_guarded_safely_without_div_by_zero(self):
        for bad_cap in (0.0, -50.0):
            with self.subTest(hard_cap=bad_cap):
                dec = evaluate_spend_guardrail(bad_cap, 0.0, 5.0, 20.0, 15, False, False, 48.0)
                self.assertFalse(dec.allowed)
                self.assertEqual(dec.status, "invalid_hard_cap")
                self.assertEqual(dec.fixed_seat_usd, 20.0)
                self.assertEqual(dec.metered_usage_usd, 5.0)
                self.assertEqual(dec.total_projected_usd, 25.0)
                self.assertFalse(dec.agent_attributed)

    def test_soft_cap_over_80_percent_hard_cap_fails_lag_headroom(self):
        bad = evaluate_spend_guardrail(100.0, 80.01, 10.0, 20.0, 15, False, False, 2.0)
        self.assertFalse(bad.allowed)
        self.assertEqual(bad.status, "misconfigured_no_lag_headroom")

        exact = evaluate_spend_guardrail(100.0, 80.0, 10.0, 20.0, 15, False, False, 2.0)
        self.assertTrue(exact.allowed)
        self.assertEqual(exact.status, "spend_healthy")

        float_boundary = evaluate_spend_guardrail(7.0, 5.6, 1.0, 20.0, 15, False, False, 2.0)
        self.assertTrue(float_boundary.allowed)
        self.assertEqual(float_boundary.status, "spend_healthy")

    def test_paused_project_requires_manual_resume_even_if_cap_raised(self):
        dec = evaluate_spend_guardrail(300.0, 200.0, 80.0, 20.0, 15, True, False, 3.0)
        self.assertFalse(dec.allowed)
        self.assertEqual(dec.status, "paused_requires_manual_resume")

    def test_paused_project_resumes_when_manual_resume_confirmed_and_below_soft_cap(self):
        dec = evaluate_spend_guardrail(300.0, 200.0, 80.0, 20.0, 15, True, True, 3.0)
        self.assertTrue(dec.allowed)
        self.assertEqual(dec.status, "spend_healthy")

    def test_metered_usage_at_or_above_soft_cap_triggers_throttle(self):
        at_cap = evaluate_spend_guardrail(100.0, 75.0, 75.0, 20.0, 15, False, False, 1.0)
        self.assertFalse(at_cap.allowed)
        self.assertEqual(at_cap.status, "soft_cap_triggered_throttle")

    def test_separates_fixed_seat_and_metered_usage_and_total_projected_usd(self):
        dec = evaluate_spend_guardrail(100.0, 75.0, 18.5, 20.0, 15, False, False, 12.0)
        self.assertTrue(dec.allowed)
        self.assertEqual(dec.cloud_host, CLOUD_HOST)
        self.assertEqual(dec.fixed_seat_usd, 20.0)
        self.assertEqual(dec.metered_usage_usd, 18.5)
        self.assertEqual(dec.total_projected_usd, 38.5)

    def test_idle_agent_attribution_boundary_at_24_hours(self):
        active = evaluate_spend_guardrail(100.0, 75.0, 5.0, 20.0, 15, False, False, 24.0)
        self.assertTrue(active.agent_attributed)

        idle = evaluate_spend_guardrail(100.0, 75.0, 0.0, 20.0, 15, False, False, 24.1)
        self.assertFalse(idle.agent_attributed)
        self.assertTrue(idle.allowed)
        self.assertEqual(idle.total_projected_usd, 20.0)


class TestGate5ReplayGatedRsiPolicyUpdate(unittest.TestCase):
    def test_insufficient_replay_window_holds_promotion(self):
        dec = evaluate_policy_update(19, 0, 0, "SIG-LIN-01")
        self.assertFalse(dec.promoted)
        self.assertFalse(dec.allowed)
        self.assertEqual(dec.status, "hold_insufficient_replay_window")

    def test_zero_or_negative_replay_window_avoids_zero_division_error(self):
        for n in (0, -4):
            with self.subTest(replay_messages_n=n):
                dec = evaluate_policy_update(n, 0, 0, "SIG-LIN-01")
                self.assertFalse(dec.promoted)
                self.assertEqual(dec.status, "hold_insufficient_replay_window")
                self.assertEqual(dec.false_interrupt_rate, 0.0)

    def test_missed_direct_mention_rejects_even_with_signoff(self):
        dec = evaluate_policy_update(50, 0, 1, "SIG-LIN-01")
        self.assertFalse(dec.promoted)
        self.assertEqual(dec.status, "rejected_missed_direct_mention")

    def test_alert_fatigue_regression_rejects_over_5_percent(self):
        dec = evaluate_policy_update(40, 3, 0, "SIG-LIN-01")
        self.assertFalse(dec.promoted)
        self.assertEqual(dec.status, "rejected_alert_fatigue_regression")
        self.assertEqual(dec.false_interrupt_rate, 0.075)

    def test_exact_5_percent_false_interrupt_boundary_passes_with_signoff(self):
        dec = evaluate_policy_update(20, 1, 0, "SIG-LIN-01")
        self.assertTrue(dec.promoted)
        self.assertEqual(dec.status, "policy_promoted")
        self.assertEqual(dec.false_interrupt_rate, 0.05)

    def test_missing_or_blank_operator_signoff_blocks_promotion(self):
        for ref in ("", "   ", None):
            with self.subTest(ref=ref):
                dec = evaluate_policy_update(40, 1, 0, ref)
                self.assertFalse(dec.promoted)
                self.assertEqual(dec.status, "blocked_requires_operator_signoff")

    def test_valid_replay_and_signoff_promotes_policy(self):
        dec = evaluate_policy_update(40, 1, 0, "SIG-LIN-07")
        self.assertTrue(dec.promoted)
        self.assertTrue(dec.allowed)
        self.assertEqual(dec.status, "policy_promoted")
        self.assertEqual(dec.operator_signoff_ref, "SIG-LIN-07")

    def test_false_interrupts_exceeding_positive_replay_window_rejected(self):
        with self.assertRaises(ValueError):
            evaluate_policy_update(20, 21, 0, "SIG-LIN-07")

    def test_near_threshold_alert_fatigue_formats_distinct_rate(self):
        dec = evaluate_policy_update(100000, 5001, 0, "SIG-LIN-07")
        self.assertFalse(dec.promoted)
        self.assertEqual(dec.status, "rejected_alert_fatigue_regression")
        self.assertEqual(dec.false_interrupt_rate, 0.05001)
        self.assertEqual(dec.reason, "false_interrupt_rate_0.050010_exceeds_0.050000")


class TestValidationBuilderAndSanitization(unittest.TestCase):
    def test_strict_type_and_domain_validation(self):
        with self.assertRaises(ValueError):
            evaluate_reply_trigger("public_forum", "owner", True, False, "conservative")
        with self.assertRaises(TypeError):
            evaluate_reply_trigger("mixed_external", "owner", 1, False, "conservative")
        with self.assertRaises(TypeError):
            evaluate_spend_guardrail(100.0, 75.0, True, 20.0, 15, False, False, 1.0)
        with self.assertRaises(ValueError):
            evaluate_spend_guardrail(float("nan"), 75.0, 10.0, 20.0, 15, False, False, 1.0)
        with self.assertRaises(ValueError):
            evaluate_tool_mutation("  ", False, False, False, False, "ok")

    def test_snapshot_presets_matrix_and_svg_digests(self):
        from build_governance import build_snapshot, svg_noisy_fault, svg_verified

        snap = build_snapshot()
        self.assertEqual(snap["brand"], ASSISTANT_NAME)
        self.assertEqual(snap["cloud_host"], CLOUD_HOST)
        self.assertEqual(snap["owner"], OWNER_NAME)
        self.assertGreaterEqual(len(snap["presets"]), 15)
        self.assertGreaterEqual(sum(p["all_pass"] for p in snap["presets"]), 3)
        self.assertEqual(snap["matrix"]["autonomy"]["unknown_mention_caution"]["reply_mode"], "read_only_safe_reply")
        self.assertTrue(snap["matrix"]["autonomy"]["unknown_mention_caution"]["role_unknown_caution"])
        self.assertEqual(snap["matrix"]["autonomy"]["mixed_aggressive_blocked"]["status"], "blocked_aggressive_in_mixed_room")
        self.assertEqual(snap["matrix"]["brief"]["boilerplate_heartbeat"]["status"], "suppressed_low_signal_boilerplate")
        self.assertEqual(snap["matrix"]["tool"]["write_unverified_no_retry"]["status"], "write_outcome_unverified")
        self.assertFalse(snap["matrix"]["tool"]["write_unverified_no_retry"]["retry_safe"])
        self.assertEqual(snap["matrix"]["spend"]["paused_cap_raised_no_resume"]["status"], "paused_requires_manual_resume")
        self.assertFalse(snap["matrix"]["spend"]["healthy_idle_seat_only"]["agent_attributed"])
        self.assertEqual(snap["matrix"]["policy"]["hold_zero_replay"]["status"], "hold_insufficient_replay_window")
        self.assertEqual(snap["matrix"]["policy"]["policy_promoted"]["status"], "policy_promoted")

        fault_svg = svg_noisy_fault()
        ok_svg = svg_verified()
        ET.fromstring(fault_svg)
        ET.fromstring(ok_svg)
        self.assertEqual(snap["artifacts"]["governance-noisy-fault.svg"], hashlib.sha256(fault_svg).hexdigest())
        self.assertEqual(snap["artifacts"]["governance-verified.svg"], hashlib.sha256(ok_svg).hexdigest())

    def test_fallback_pill_matches_preset_pass_count(self):
        from build_governance import build_snapshot

        snap = build_snapshot()
        pass_count = sum(1 for p in snap["presets"] if p["all_pass"])
        total_count = len(snap["presets"])
        template = (Path(__file__).resolve().parent / "page.template").read_text(encoding="utf-8")
        self.assertIn(f"{pass_count}/{total_count} presets pass all gates", template)

    def test_snapshot_contains_no_blocked_tokens_or_real_brands(self):
        from build_governance import build_snapshot

        blob = json.dumps(build_snapshot(), ensure_ascii=False).lower()
        self.assertIn("signaldesk", blob)
        self.assertIn("cloudedge pro", blob)
        self.assertIn("exec-room", blob)
        self.assertIn("dev-room", blob)
        for encoded in (
            b"MTkyLjE2OC4=", b"eWluZ2Rh", b"d2FsbG1vY2s=", b"aG9uZ21laXJlbg==",
            b"amluaG9uZw==", b"MTY4OA==", b"amh3eQ==",
        ):
            self.assertNotIn(base64.b64decode(encoded).decode("ascii"), blob)
        for encoded_brand in (b"dmVyY2Vs", b"d2VjaGF0", b"Z3Jhc3M=", b"Zm9yZ2U="):
            tok = base64.b64decode(encoded_brand).decode("ascii")
            self.assertIsNone(re.search(rf"\b{tok}\b", blob))


if __name__ == "__main__":
    unittest.main()
