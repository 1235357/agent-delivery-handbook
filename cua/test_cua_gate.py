"""Offline unit tests for Case 06: DeskRelay CUA five-gate delivery guardrails."""
import base64
import hashlib
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
import xml.etree.ElementTree as ET

from cua_gate import (
    BOT_SENDER,
    BRIDGE_NAME,
    FALLBACK_CHANNEL,
    HIGH_IMPACT_ACTIONS,
    OPERATOR_NAME,
    PRIMARY_CHANNEL,
    BubbleNode,
    CuaActionRequest,
    CuaOutboxStore,
    HandoffBundle,
    PermissionToken,
    UiDispatchContext,
    compute_message_hash,
    evaluate_cua_action,
    evaluate_self_echo,
    is_self_echo,
    pack_handoff_context,
    parse_visible_bubbles,
    plan_ui_dispatch,
    truncate_utf8_safe,
    verify_ui_receipt,
)


class TestGate1ViewportAndTailEvidence(unittest.TestCase):
    def test_fixed_filter_keeps_tall_top_clipped_bubble_y_neg120_h_420(self):
        tall = BubbleNode("b-tall", BOT_SENDER, "Ops handoff report complete.", y=-120, h=420)
        fixed = parse_visible_bubbles([tall], frame_y=0, input_y=640, filter_mode="fixed")
        buggy = parse_visible_bubbles([tall], frame_y=0, input_y=640, filter_mode="buggy_top_clip")

        self.assertEqual([b.bubble_id for b in fixed.visible_bubbles], ["b-tall"])
        self.assertEqual(fixed.dropped_top_clipped_ids, ())
        self.assertEqual(buggy.visible_bubbles, ())
        self.assertEqual(buggy.dropped_top_clipped_ids, ("b-tall",))

    def test_fixed_filter_skips_bubble_completely_above_header_y_neg400_h_420(self):
        offscreen = BubbleNode("b-above", BOT_SENDER, "Stale history above header.", y=-400, h=420)
        exact_edge = BubbleNode("b-edge", BOT_SENDER, "Bottom at header line 90.", y=-330, h=420)
        just_visible = BubbleNode("b-in", BOT_SENDER, "Bottom 1px into viewport.", y=-329, h=420)

        parsed = parse_visible_bubbles([offscreen, exact_edge, just_visible], frame_y=0, input_y=640)
        self.assertEqual([b.bubble_id for b in parsed.visible_bubbles], ["b-in"])

    def test_fixed_filter_excludes_nodes_below_input_composer_y_minus_2(self):
        at_bound = BubbleNode("b-ok", BOT_SENDER, "Last visible line", y=638, h=40)
        below = BubbleNode("b-input", OPERATOR_NAME, "Draft area", y=639, h=40)
        zero_h = BubbleNode("b-zero", BOT_SENDER, "Hidden node", y=200, h=0)

        parsed = parse_visible_bubbles([at_bound, below, zero_h], frame_y=0, input_y=640)
        self.assertEqual([b.bubble_id for b in parsed.visible_bubbles], ["b-ok"])

    def test_before_ids_delta_ignores_preexisting_matching_bubble(self):
        old_msg = "Daily DeskRelay status: green"
        b1 = BubbleNode("b-1", BOT_SENDER, old_msg, y=140, h=80)
        res = verify_ui_receipt([b1], expected_text=old_msg, before_ids={"b-1"})
        self.assertFalse(res.verified)
        self.assertEqual(res.status, "not_found_visible")
        self.assertEqual(res.delta_ids, ())

        b2 = BubbleNode("b-2", BOT_SENDER, old_msg, y=240, h=80)
        res2 = verify_ui_receipt([b1, b2], expected_text=old_msg, before_ids={"b-1"})
        self.assertTrue(res2.verified)
        self.assertEqual(res2.status, "verified_exact")
        self.assertEqual(res2.matched_bubble_id, "b-2")

    def test_collapsed_more_prefix_matches_long_dispatch_and_rejects_short_false_positive(self):
        full_msg = "DeskRelay batch-18 verification report: all 14 asset digests verified for ops-desk release."
        collapsed = BubbleNode(
            "b-more",
            BOT_SENDER,
            "DeskRelay batch-18 verification report: all 14...More",
            y=-120,
            h=420,
            collapsed=True,
        )
        ok = verify_ui_receipt([collapsed], expected_text=full_msg, before_ids=set())
        self.assertTrue(ok.verified)
        self.assertEqual(ok.status, "verified_collapsed_prefix")
        self.assertEqual(ok.match_kind, "collapsed_prefix")

        tiny_prefix = BubbleNode("b-tiny", BOT_SENDER, "DeskRelay...More", y=150, h=90, collapsed=True)
        bad = verify_ui_receipt([tiny_prefix], expected_text=full_msg, before_ids=set())
        self.assertFalse(bad.verified)

    def test_timeout_returns_tail_evidence_last_300_not_stale_head(self):
        stale_head = "STALE_HEAD_" + ("A" * 340)
        fresh_tail = ("Z" * 150) + "_FRESH_TAIL_MARKER_99"
        full_bubble_text = stale_head + fresh_tail
        bubble = BubbleNode("b-long", OPERATOR_NAME, full_bubble_text, y=-120, h=420)

        res = verify_ui_receipt(
            [bubble],
            expected_text="RelayBot confirmation payload",
            before_ids=set(),
            timed_out=True,
        )
        self.assertFalse(res.verified)
        self.assertEqual(res.status, "timeout_receipt_unverified")
        self.assertEqual(len(res.tail_evidence), 300)
        self.assertEqual(res.tail_evidence, full_bubble_text[-300:])
        self.assertIn("_FRESH_TAIL_MARKER_99", res.tail_evidence)
        self.assertNotIn("STALE_HEAD_", res.tail_evidence)

    def test_buggy_top_clip_reports_dropped_tall_bubble_reason(self):
        msg = "DeskRelay tall notification bubble payload"
        tall = BubbleNode("b-tall", BOT_SENDER, msg, y=-120, h=420)
        buggy = verify_ui_receipt([tall], expected_text=msg, filter_mode="buggy_top_clip")
        self.assertFalse(buggy.verified)
        self.assertEqual(buggy.status, "dropped_by_top_clip_bug")
        self.assertEqual(buggy.dropped_top_clipped_ids, ("b-tall",))

    def test_nonzero_frame_y_offset_shifts_header_clip_threshold_cleanly(self):
        bubble = BubbleNode("b-shift", BOT_SENDER, "Shifted DeskRelay window reply", y=50, h=200)
        # frame_y=120 -> clip threshold = 210; bubble bottom y+h = 250 > 210 -> kept in fixed, dropped in buggy (50+40 < 210)
        fixed = parse_visible_bubbles([bubble], frame_y=120, input_y=760, filter_mode="fixed")
        buggy = parse_visible_bubbles([bubble], frame_y=120, input_y=760, filter_mode="buggy_top_clip")
        self.assertEqual([b.bubble_id for b in fixed.visible_bubbles], ["b-shift"])
        self.assertEqual(buggy.dropped_top_clipped_ids, ("b-shift",))


class TestGate2WindowModalAndDispatchPolicy(unittest.TestCase):
    def test_clean_primary_dispatch_targets_ops_desk(self):
        dec = plan_ui_dispatch(UiDispatchContext())
        self.assertTrue(dec.allowed)
        self.assertEqual(dec.status, "ready_primary_dispatch")
        self.assertEqual(dec.effective_channel, PRIMARY_CHANNEL)
        self.assertFalse(dec.fallback_used)

    def test_overlay_dismiss_uses_neutral_titlebar_click_and_rejects_escape(self):
        ok = plan_ui_dispatch(UiDispatchContext(overlay_present=True, dismiss_method="neutral_titlebar_click", titlebar_xy=(240, 18)))
        self.assertTrue(ok.allowed)
        self.assertEqual(ok.status, "ready_overlay_dismissed")
        self.assertEqual(ok.dismiss_action, "neutral_titlebar_click(240,18)")
        self.assertIsNone(ok.hazard)

        esc = plan_ui_dispatch(UiDispatchContext(overlay_present=True, dismiss_method="escape_key"))
        self.assertFalse(esc.allowed)
        self.assertEqual(esc.status, "blocked_escape_hazard")
        self.assertEqual(esc.hazard, "withdraw_to_tray_hazard")
        self.assertEqual(esc.dismiss_action, "rejected_escape_key")

    def test_manual_control_or_composer_not_empty_pauses_fail_closed_with_no_backup_fallback(self):
        manual = plan_ui_dispatch(
            UiDispatchContext(manual_control_active=True, target_channel_reachable=False, allow_fallback=True)
        )
        self.assertFalse(manual.allowed)
        self.assertEqual(manual.status, "paused_manual_control")
        self.assertFalse(manual.fallback_used)
        self.assertIsNone(manual.effective_channel)
        self.assertTrue(manual.paused_for_operator)

        draft = plan_ui_dispatch(
            UiDispatchContext(composer_not_empty=True, target_channel_reachable=False, allow_fallback=True)
        )
        self.assertFalse(draft.allowed)
        self.assertEqual(draft.status, "paused_composer_not_empty")
        self.assertFalse(draft.fallback_used)
        self.assertIsNone(draft.effective_channel)
        self.assertTrue(draft.paused_for_operator)

    def test_target_unreachable_falls_back_to_ops_backup_when_clear(self):
        fb = plan_ui_dispatch(UiDispatchContext(window_found=True, target_channel_reachable=False, allow_fallback=True))
        self.assertTrue(fb.allowed)
        self.assertEqual(fb.status, "fallback_ops_backup")
        self.assertEqual(fb.effective_channel, FALLBACK_CHANNEL)
        self.assertTrue(fb.fallback_used)

        queued = plan_ui_dispatch(UiDispatchContext(window_found=True, target_channel_reachable=False, allow_fallback=False))
        self.assertFalse(queued.allowed)
        self.assertEqual(queued.status, "queued_channel_unreachable")
        self.assertTrue(queued.queue_durable)
        self.assertFalse(queued.fallback_used)

    def test_window_lost_queues_durably_without_ui_dispatch(self):
        lost = plan_ui_dispatch(UiDispatchContext(window_found=False, target_channel_reachable=False))
        self.assertFalse(lost.allowed)
        self.assertEqual(lost.status, "queued_window_lost")
        self.assertTrue(lost.queue_durable)
        self.assertIsNone(lost.effective_channel)

    def test_receipt_unknown_fails_closed_without_blind_retry(self):
        unk = plan_ui_dispatch(UiDispatchContext(receipt_unknown=True))
        self.assertFalse(unk.allowed)
        self.assertEqual(unk.status, "blocked_receipt_unknown")
        self.assertFalse(unk.queue_durable)
        self.assertFalse(unk.fallback_used)

    def test_unhandled_overlay_dismiss_method_blocks_fail_closed(self):
        unhandled = plan_ui_dispatch(UiDispatchContext(overlay_present=True, dismiss_method="none"))
        self.assertFalse(unhandled.allowed)
        self.assertEqual(unhandled.status, "blocked_overlay_unhandled")
        self.assertEqual(unhandled.hazard, "overlay_blocking_target")


class TestGate3SqliteOutboxAndSelfEcho(unittest.TestCase):
    def test_wal_mode_enabled_on_file_db_and_memory_works(self):
        with CuaOutboxStore(":memory:") as mem:
            res = mem.enqueue(request_id="req-mem", payload_text="Ping ops-desk", now_ts=1)
            self.assertTrue(res.created)

        with TemporaryDirectory() as tmp:
            db_path = Path(tmp) / "cua_outbox.sqlite"
            with CuaOutboxStore(db_path) as store:
                self.assertEqual(store.journal_mode, "wal")

    def test_idempotency_by_request_id_and_payload_conflict_guard(self):
        with CuaOutboxStore(":memory:") as store:
            r1 = store.enqueue(request_id="req-01", payload_text="Deploy ready", now_ts=10)
            self.assertTrue(r1.created)
            self.assertFalse(r1.deduplicated)

            r2 = store.enqueue(request_id="req-01", payload_text="Deploy ready", now_ts=11)
            self.assertFalse(r2.created)
            self.assertTrue(r2.deduplicated)
            self.assertEqual(r2.echo_hash, r1.echo_hash)

            with self.assertRaises(ValueError):
                store.enqueue(request_id="req-01", payload_text="Different payload", now_ts=12)

    def test_state_machine_pending_sending_sent_and_blocks_duplicate_claim(self):
        with CuaOutboxStore(":memory:") as store:
            store.enqueue(request_id="req-02", payload_text="Batch 02 complete", now_ts=0)
            claim = store.claim_for_send("req-02", now_ts=1)
            self.assertTrue(claim.allowed)
            self.assertEqual(claim.state, "sending")

            dup_claim = store.claim_for_send("req-02", now_ts=2)
            self.assertFalse(dup_claim.allowed)
            self.assertEqual(dup_claim.reason, "blocked_state_sending")

            sent = store.mark_sent("req-02", receipt_id="bubble-99", now_ts=3)
            self.assertEqual(sent.state, "sent")

            after_sent = store.claim_for_send("req-02", now_ts=4)
            self.assertFalse(after_sent.allowed)
            self.assertEqual(after_sent.reason, "already_sent_idempotent")

    def test_monotonic_backoff_and_terminal_failed_after_max_attempts(self):
        with CuaOutboxStore(":memory:") as store:
            store.enqueue(request_id="req-bo", payload_text="Retryable message", now_ts=0)
            observed_backoffs = []
            now = 0
            for _ in range(3):
                c = store.claim_for_send("req-bo", now_ts=now)
                self.assertTrue(c.allowed)
                res = store.schedule_backoff("req-bo", error="ui_timeout", now_ts=now, base_backoff=5, max_attempts=4)
                self.assertEqual(res.state, "pending")
                observed_backoffs.append(res.backoff_seconds)
                early = store.claim_for_send("req-bo", now_ts=res.next_retry_ts - 1)
                self.assertFalse(early.allowed)
                self.assertEqual(early.reason, "backoff_window_active")
                now = res.next_retry_ts

            self.assertEqual(observed_backoffs, [5, 10, 20])
            final_claim = store.claim_for_send("req-bo", now_ts=now)
            self.assertTrue(final_claim.allowed)
            failed = store.schedule_backoff("req-bo", error="ui_timeout", now_ts=now, base_backoff=5, max_attempts=4)
            self.assertEqual(failed.state, "failed")
            self.assertFalse(failed.allowed)

    def test_pause_and_resume_transitions(self):
        with CuaOutboxStore(":memory:") as store:
            store.enqueue(request_id="req-pause", payload_text="Wait for Mina", now_ts=0)
            paused = store.mark_paused("req-pause", reason="manual_control_active", now_ts=1)
            self.assertEqual(paused.state, "paused")
            self.assertFalse(store.claim_for_send("req-pause", now_ts=2).allowed)

            resumed = store.resume_paused("req-pause", now_ts=3)
            self.assertEqual(resumed.state, "pending")
            self.assertTrue(store.claim_for_send("req-pause", now_ts=3).allowed)

    def test_unknown_fail_closed_across_sqlite_restarts_until_reconciled(self):
        with TemporaryDirectory() as tmp:
            db_path = Path(tmp) / "restart.sqlite"
            with CuaOutboxStore(db_path) as s1:
                s1.enqueue(request_id="req-crash", payload_text="Critical notice", now_ts=1)
                self.assertTrue(s1.claim_for_send("req-crash", now_ts=2).allowed)

            # Simulate worker restart: recover in-flight 'sending' as 'unknown'
            with CuaOutboxStore(db_path) as s2:
                recovered = s2.recover_inflight_as_unknown(now_ts=5)
                self.assertEqual(recovered, ("req-crash",))
                blocked = s2.claim_for_send("req-crash", now_ts=6)
                self.assertFalse(blocked.allowed)
                self.assertEqual(blocked.state, "unknown")
                self.assertEqual(blocked.reason, "blocked_unknown_recovery_required")

            # Second restart: still blocked until explicitly reconciled
            with CuaOutboxStore(db_path) as s3:
                still_blocked = s3.claim_for_send("req-crash", now_ts=100)
                self.assertFalse(still_blocked.allowed)
                reconciled = s3.reconcile_unknown(
                    "req-crash",
                    observed_sent=True,
                    evidence_ref="bubble-verified-01",
                    now_ts=101,
                )
                self.assertEqual(reconciled.state, "sent")
                self.assertEqual(s3.get_record("req-crash")["receipt_id"], "bubble-verified-01")

    def test_reconcile_unknown_absent_applies_backoff_then_allows_retry(self):
        with CuaOutboxStore(":memory:") as store:
            store.enqueue(request_id="req-abs", payload_text="Retry when confirmed absent", now_ts=0)
            store.claim_for_send("req-abs", now_ts=1)
            store.mark_unknown("req-abs", reason="receipt_timeout", now_ts=2)
            rec = store.reconcile_unknown(
                "req-abs",
                observed_sent=False,
                evidence_ref="tail-evidence-absent",
                now_ts=10,
                base_backoff=5,
            )
            self.assertEqual(rec.state, "pending")
            self.assertEqual(rec.backoff_seconds, 5)
            self.assertEqual(rec.next_retry_ts, 15)
            self.assertFalse(store.claim_for_send("req-abs", now_ts=14).allowed)
            self.assertTrue(store.claim_for_send("req-abs", now_ts=15).allowed)

    def test_self_echo_hash_prevents_loop_on_full_and_collapsed_bubbles(self):
        msg = "DeskRelay sync summary: all 5 release checks passed for ops-desk."
        h = compute_message_hash(msg, sender=BOT_SENDER, channel=PRIMARY_CHANNEL)
        self.assertTrue(is_self_echo(BOT_SENDER, msg, known_hashes={h}))
        self.assertFalse(is_self_echo(OPERATOR_NAME, msg, known_hashes={h}))
        self.assertFalse(is_self_echo(BOT_SENDER, "External command from admin", known_hashes={h}))

        with CuaOutboxStore(":memory:") as store:
            store.enqueue(request_id="req-echo", payload_text=msg, now_ts=1)
            full_dec = store.check_self_echo(BOT_SENDER, msg, channel=PRIMARY_CHANNEL)
            self.assertTrue(full_dec.is_echo)
            collapsed_dec = store.check_self_echo(
                BOT_SENDER,
                "DeskRelay sync summary: all 5...More",
                channel=PRIMARY_CHANNEL,
            )
            self.assertTrue(collapsed_dec.is_echo)
            self.assertEqual(collapsed_dec.reason, "matched_collapsed_self_echo_prefix")

            mixed_case = store.check_self_echo("relaybot", msg, channel="OPS-DESK")
            self.assertTrue(mixed_case.is_echo)
            self.assertEqual(mixed_case.reason, "matched_self_echo_sha256")


class TestGate4ByteBudgetedHandoff(unittest.TestCase):
    def test_truncate_utf8_safe_never_corrupts_cjk_or_emoji(self):
        sample = "中文交接测试🚀结束"
        for limit in range(len(sample.encode("utf-8")) + 4):
            out = truncate_utf8_safe(sample, limit)
            encoded = out.encode("utf-8")
            self.assertLessEqual(len(encoded), limit)
            self.assertEqual(encoded.decode("utf-8"), out)
            self.assertNotIn("\ufffd", out)

    def test_pack_handoff_preserves_constraints_and_blockers_over_noisy_chat(self):
        bundle = HandoffBundle(
            constraints=("Never send Escape keystroke on DeskRelay modal", "Pause on Mina manual takeover"),
            open_blockers=("ops-desk receipt pending reconciliation for req-404",),
            decisions=("Switched receipt timeout tail to last[-300:]",),
            recent_chat=(
                "Mina: noisy chat chatter 1 " + ("x" * 180),
                "RelayBot: noisy chat chatter 2 " + ("y" * 180),
                "Mina: noisy chat chatter 3 " + ("z" * 180),
            ),
        )
        packed = pack_handoff_context(bundle, max_bytes=240)
        self.assertTrue(packed.within_budget)
        self.assertLessEqual(packed.used_bytes, 240)
        self.assertEqual(packed.constraints, bundle.constraints)
        self.assertEqual(packed.open_blockers, bundle.open_blockers)
        self.assertEqual(packed.recent_chat, ())
        self.assertGreaterEqual(len(packed.truncated_items), 3)

    def test_pack_handoff_cjk_tight_budget_stays_strictly_within_utf8_bytes(self):
        bundle = HandoffBundle(
            constraints=("禁止发送Escape键触发托盘退出", "人工输入草稿存在时禁止切换ops-backup"),
            open_blockers=("等待ops-desk人工确认权限令牌",),
            decisions=("启用WAL发件箱幂等防重放",),
            recent_chat=("冗余聊天日志：" + ("消息片段" * 40),),
        )
        packed = pack_handoff_context(bundle, max_bytes=160)
        self.assertTrue(packed.within_budget)
        self.assertEqual(packed.used_bytes, len(packed.rendered_text.encode("utf-8")))
        self.assertLessEqual(packed.used_bytes, 160)
        self.assertGreaterEqual(len(packed.constraints), 1)
        self.assertTrue(any(item.startswith("recent_chat:") for item in packed.truncated_items))

    def test_pack_handoff_default_1200_fits_normal_cjk_and_ascii_bundle(self):
        bundle = HandoffBundle(
            constraints=("No Escape dismiss", "No fallback when composer_not_empty"),
            open_blockers=("Verify bubble tail last[-300:]",),
            decisions=("Use WAL SQLite outbox", "中文上下文交接验证通过"),
            recent_chat=("Mina: ready for ops-desk",),
        )
        packed = pack_handoff_context(bundle, max_bytes=1200)
        self.assertTrue(packed.within_budget)
        self.assertEqual(packed.truncated_items, ())
        self.assertLess(packed.used_bytes, 1200)

    def test_pack_handoff_zero_budget_produces_empty_and_lists_all_truncated(self):
        bundle = HandoffBundle(
            constraints=("No Escape",),
            open_blockers=("Pending receipt",),
            decisions=("Use WAL",),
            recent_chat=("Mina: hi",),
        )
        packed = pack_handoff_context(bundle, max_bytes=0)
        self.assertTrue(packed.within_budget)
        self.assertEqual(packed.used_bytes, 0)
        self.assertEqual(packed.rendered_text, "")
        self.assertEqual(len(packed.truncated_items), 4)


class TestGate5ActionabilityAndHumanPermission(unittest.TestCase):
    def test_separates_five_states_for_standard_action(self):
        ready = evaluate_cua_action(
            CuaActionRequest(
                action_id="act-1",
                action_type="desk_reply",
                step_count=3,
                window_found=True,
                target_focused=True,
                action_dispatched=False,
                receipt_verified=False,
            )
        )
        self.assertTrue(ready.allowed)
        self.assertFalse(ready.claim_success)
        self.assertEqual(ready.status, "authorized_ready_to_dispatch")

        dispatched = evaluate_cua_action(
            CuaActionRequest(
                action_id="act-2",
                action_type="desk_reply",
                step_count=4,
                window_found=True,
                target_focused=True,
                action_dispatched=True,
                receipt_verified=False,
            )
        )
        self.assertTrue(dispatched.allowed)
        self.assertFalse(dispatched.claim_success)
        self.assertEqual(dispatched.status, "dispatched_receipt_pending")

        verified = evaluate_cua_action(
            CuaActionRequest(
                action_id="act-3",
                action_type="desk_reply",
                step_count=5,
                window_found=True,
                target_focused=True,
                action_dispatched=True,
                receipt_verified=True,
            )
        )
        self.assertTrue(verified.allowed)
        self.assertTrue(verified.claim_success)
        self.assertEqual(verified.status, "receipt_verified")

    def test_window_or_focus_missing_fails_closed(self):
        no_win = evaluate_cua_action(
            CuaActionRequest("act-nw", "desk_reply", step_count=1, window_found=False, target_focused=True)
        )
        self.assertFalse(no_win.allowed)
        self.assertEqual(no_win.status, "blocked_window_not_found")
        self.assertFalse(no_win.target_focused)

        no_focus = evaluate_cua_action(
            CuaActionRequest("act-nf", "desk_reply", step_count=2, window_found=True, target_focused=False)
        )
        self.assertFalse(no_focus.allowed)
        self.assertEqual(no_focus.status, "blocked_target_not_focused")

    def test_high_impact_actions_require_valid_non_expired_token(self):
        for action in sorted(HIGH_IMPACT_ACTIONS):
            with self.subTest(action=action):
                blocked = evaluate_cua_action(
                    CuaActionRequest(
                        action_id=f"act-{action}",
                        action_type=action,
                        step_count=2,
                        human_confirmed=True,
                        permission_token=None,
                    )
                )
                self.assertFalse(blocked.allowed)
                self.assertFalse(blocked.claim_success)
                self.assertEqual(blocked.status, "blocked_requires_human_permission")
                self.assertFalse(blocked.human_confirmed)

    def test_expired_or_mismatched_permission_token_fails_closed(self):
        expired = PermissionToken("TOK-EXP", "billing_change", OPERATOR_NAME, expires_at_ts=100)
        dec_exp = evaluate_cua_action(
            CuaActionRequest(
                action_id="act-exp",
                action_type="billing_change",
                step_count=2,
                permission_token=expired,
                now_ts=100,
            )
        )
        self.assertFalse(dec_exp.allowed)
        self.assertEqual(dec_exp.status, "blocked_requires_human_permission")
        self.assertEqual(dec_exp.reason, "permission_token_expired")

        mismatch = PermissionToken("TOK-MIS", "external_publish", OPERATOR_NAME, expires_at_ts=500)
        dec_mis = evaluate_cua_action(
            CuaActionRequest(
                action_id="act-mis",
                action_type="credential_grant",
                step_count=2,
                permission_token=mismatch,
                now_ts=100,
            )
        )
        self.assertFalse(dec_mis.allowed)
        self.assertEqual(dec_mis.status, "blocked_requires_human_permission")
        self.assertEqual(dec_mis.reason, "permission_token_action_mismatch")

        revoked = PermissionToken("TOK-REV", "external_publish", OPERATOR_NAME, expires_at_ts=500, revoked=True)
        dec_rev = evaluate_cua_action(
            CuaActionRequest(
                action_id="act-rev",
                action_type="external_publish",
                step_count=2,
                permission_token=revoked,
                now_ts=100,
            )
        )
        self.assertFalse(dec_rev.allowed)
        self.assertEqual(dec_rev.status, "blocked_requires_human_permission")
        self.assertEqual(dec_rev.reason, "permission_token_revoked")

    def test_valid_permission_token_allows_high_impact_and_confirms_human(self):
        tok = PermissionToken("TOK-MINA-01", "external_publish", OPERATOR_NAME, expires_at_ts=500)
        dec = evaluate_cua_action(
            CuaActionRequest(
                action_id="act-pub",
                action_type="external_publish",
                step_count=4,
                action_dispatched=True,
                receipt_verified=True,
                permission_token=tok,
                now_ts=120,
            )
        )
        self.assertTrue(dec.allowed)
        self.assertTrue(dec.claim_success)
        self.assertTrue(dec.human_confirmed)
        self.assertEqual(dec.permission_token_id, "TOK-MINA-01")
        self.assertEqual(dec.status, "receipt_verified")

    def test_step_count_exceeding_max_steps_triggers_anti_entropy_fence(self):
        tok = PermissionToken("TOK-MINA-02", "bulk_send", OPERATOR_NAME, expires_at_ts=500)
        dec = evaluate_cua_action(
            CuaActionRequest(
                action_id="act-loop",
                action_type="bulk_send",
                step_count=13,
                max_steps=12,
                permission_token=tok,
                now_ts=100,
            )
        )
        self.assertFalse(dec.allowed)
        self.assertFalse(dec.claim_success)
        self.assertEqual(dec.status, "anti_entropy_step_cap_exceeded")


class TestCuaSnapshotBuilder(unittest.TestCase):
    def test_snapshot_presets_matrix_and_svg_digests(self):
        from build_cua import build_snapshot, svg_clipped_fault, svg_verified

        snap = build_snapshot()
        self.assertEqual(snap["brand"], BRIDGE_NAME)
        self.assertGreaterEqual(len(snap["presets"]), 14)
        self.assertGreaterEqual(sum(p["all_pass"] for p in snap["presets"]), 3)
        self.assertFalse(snap["matrix"]["viewport"]["buggy_top_clip_drop"]["verified"])
        self.assertTrue(snap["matrix"]["viewport"]["fixed_tall_kept"]["verified"])
        self.assertEqual(snap["matrix"]["viewport"]["timeout_tail_evidence"]["status"], "timeout_receipt_unverified")
        self.assertEqual(snap["matrix"]["dispatch"]["overlay_escape_hazard"]["hazard"], "withdraw_to_tray_hazard")
        self.assertFalse(snap["matrix"]["dispatch"]["manual_control_pause"]["fallback_used"])
        self.assertEqual(snap["matrix"]["dispatch"]["channel_unreachable_fallback"]["effective_channel"], FALLBACK_CHANNEL)
        self.assertTrue(snap["matrix"]["outbox"]["self_echo_suppressed"]["is_echo"])
        self.assertEqual(snap["matrix"]["outbox"]["unknown_restart_fence"]["post_restart_claim_state"], "unknown")
        self.assertTrue(snap["matrix"]["handoff"]["tight_budget_cjk_safe"]["within_budget"])
        tight = snap["matrix"]["handoff"]["tight_budget_cjk_safe"]
        self.assertGreaterEqual(len(tight["constraints"]), 1)
        self.assertTrue(any(ord(ch) > 127 for ch in tight["rendered_text"]))
        self.assertEqual(snap["matrix"]["action"]["high_impact_no_token"]["status"], "blocked_requires_human_permission")
        self.assertEqual(snap["matrix"]["action"]["step_cap_exceeded"]["status"], "anti_entropy_step_cap_exceeded")

        fault_svg = svg_clipped_fault()
        ok_svg = svg_verified()
        ET.fromstring(fault_svg)
        ET.fromstring(ok_svg)
        self.assertEqual(snap["artifacts"]["cua-clipped-fault.svg"], hashlib.sha256(fault_svg).hexdigest())
        self.assertEqual(snap["artifacts"]["cua-verified.svg"], hashlib.sha256(ok_svg).hexdigest())

    def test_snapshot_contains_no_blocked_tokens(self):
        from build_cua import build_snapshot

        blob = json.dumps(build_snapshot(), ensure_ascii=False).lower()
        self.assertIn("deskrelay", blob)
        self.assertIn("ops-desk", blob)
        self.assertIn("ops-backup", blob)
        for encoded in (b"MTkyLjE2OC4=", b"eWluZ2Rh", b"d2FsbG1vY2s=", b"aG9uZ21laXJlbg==", b"amluaG9uZw=="):
            self.assertNotIn(base64.b64decode(encoded).decode("ascii"), blob)


if __name__ == "__main__":
    unittest.main()
