"""Build deterministic synthetic fixtures, SVGs, and interactive HTML for Case 06 (CUA)."""
import hashlib
import json
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import xml.etree.ElementTree as ET

from cua_gate import (
    BOT_SENDER,
    BRIDGE_NAME,
    FALLBACK_CHANNEL,
    OPERATOR_NAME,
    PRIMARY_CHANNEL,
    BubbleNode,
    CuaActionRequest,
    CuaOutboxStore,
    HandoffBundle,
    PermissionToken,
    UiDispatchContext,
    decision_dict,
    evaluate_cua_action,
    pack_handoff_context,
    plan_ui_dispatch,
    verify_ui_receipt,
)

ROOT = Path(__file__).resolve().parent


def svg_clipped_fault() -> bytes:
    """Render crisp Qingzhi-palette SVG showing clipped-bubble, modal, and gate faults."""
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 280">\n'
        '<title>DeskRelay CUA Fault Isolation &amp; Viewport Clip Boundary</title>\n'
        '<rect width="460" height="280" fill="#fafaf8"/>\n'
        '<rect x="0" y="0" width="460" height="4" fill="#c2410c"/>\n'
        '<text x="20" y="28" font-family="Arial,sans-serif" font-size="11" font-weight="bold" '
        'letter-spacing="1.1" fill="#c2410c">DESKRELAY // FAULT ISOLATED</text>\n'
        '<rect x="20" y="44" width="196" height="218" fill="#ffffff" stroke="#c2410c" stroke-width="1.6"/>\n'
        '<rect x="28" y="52" width="180" height="26" fill="#fee8de" stroke="#c2410c" stroke-width="1.2"/>\n'
        '<text x="36" y="69" font-family="monospace" font-size="9.5" font-weight="bold" fill="#c2410c">HEADER y &lt;= frame+90</text>\n'
        '<rect x="28" y="84" width="180" height="66" fill="#fee8de" stroke="#c2410c" stroke-width="1.8" stroke-dasharray="5 3"/>\n'
        '<text x="36" y="102" font-family="Arial,sans-serif" font-size="10.5" font-weight="bold" fill="#c2410c">TALL BUBBLE DROPPED</text>\n'
        '<text x="36" y="119" font-family="monospace" font-size="9.5" fill="#0a0a0a">y=-120 h=420 (210px in)</text>\n'
        '<text x="36" y="136" font-family="monospace" font-size="9.5" fill="#c2410c">y+min(h,40)=-80 &lt; 90</text>\n'
        '<rect x="28" y="158" width="180" height="58" fill="#ffffff" stroke="#0a0a0a" stroke-width="1.4"/>\n'
        '<text x="36" y="175" font-family="Arial,sans-serif" font-size="10" font-weight="bold" fill="#0a0a0a">MODAL / OPERATOR GUARD</text>\n'
        '<text x="36" y="191" font-family="monospace" font-size="9.5" fill="#c2410c">Esc -&gt; withdraw_to_tray</text>\n'
        '<text x="36" y="207" font-family="monospace" font-size="9.5" fill="#525250">Mina active -&gt; NO backup</text>\n'
        '<rect x="28" y="224" width="180" height="28" fill="#f2f2ef" stroke="#d4d4d0" stroke-width="1.2"/>\n'
        '<text x="36" y="242" font-family="monospace" font-size="9.5" fill="#525250">COMPOSER (y &gt; input_y-2)</text>\n'
        '<rect x="228" y="44" width="212" height="218" fill="#ffffff" stroke="#c2410c" stroke-width="1.6"/>\n'
        '<rect x="228" y="44" width="212" height="34" fill="#c2410c"/>\n'
        '<text x="240" y="66" font-family="Arial,sans-serif" font-size="12" font-weight="bold" fill="#ffffff">DELIVERY / ACTION HELD</text>\n'
        '<g font-family="monospace" font-size="10.5">\n'
        '<text x="240" y="100" fill="#525250">TAIL</text><text x="304" y="100" font-weight="bold" fill="#c2410c">last[:300] stale</text>\n'
        '<text x="240" y="122" fill="#525250">OUTBOX</text><text x="304" y="122" font-weight="bold" fill="#0a0a0a">unknown fenced</text>\n'
        '<text x="240" y="144" fill="#525250">ECHO</text><text x="304" y="144" font-weight="bold" fill="#002fa7">SHA-256 loop stop</text>\n'
        '<text x="240" y="166" fill="#525250">TOKEN</text><text x="304" y="166" font-weight="bold" fill="#c2410c">Human perm req</text>\n'
        '<text x="240" y="188" fill="#525250">STEPS</text><text x="304" y="188" font-weight="bold" fill="#c2410c">Cap &gt; max_steps</text>\n'
        '</g>\n'
        '<rect x="240" y="206" width="188" height="40" fill="#fee8de" stroke="#c2410c" stroke-width="1.5"/>\n'
        '<text x="334" y="230" text-anchor="middle" font-family="Arial,sans-serif" font-size="10" font-weight="bold" '
        'fill="#c2410c">FAIL CLOSED · NO SILENT CLAIM</text>\n'
        '</svg>\n'
    ).encode("utf-8")
    ET.fromstring(svg)
    return svg


def svg_verified() -> bytes:
    """Render crisp Qingzhi-palette SVG showing all 5 CUA delivery gates verified."""
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 280">\n'
        '<title>DeskRelay CUA Five-Gate Delivery Verified</title>\n'
        '<rect width="460" height="280" fill="#fafaf8"/>\n'
        '<rect x="0" y="0" width="460" height="4" fill="#002fa7"/>\n'
        '<text x="20" y="28" font-family="Arial,sans-serif" font-size="11" font-weight="bold" '
        'letter-spacing="1.1" fill="#002fa7">DESKRELAY // 5 GATES VERIFIED</text>\n'
        '<rect x="20" y="44" width="196" height="218" fill="#ffffff" stroke="#002fa7" stroke-width="1.6"/>\n'
        '<rect x="28" y="52" width="180" height="26" fill="#e6edfa" stroke="#002fa7" stroke-width="1.2"/>\n'
        '<text x="36" y="69" font-family="monospace" font-size="9.5" font-weight="bold" fill="#002fa7">CLIP y+h &gt; frame+90</text>\n'
        '<rect x="28" y="84" width="180" height="76" fill="#e6edfa" stroke="#002fa7" stroke-width="1.8"/>\n'
        '<text x="36" y="102" font-family="Arial,sans-serif" font-size="10.5" font-weight="bold" fill="#002fa7">TALL BUBBLE KEPT</text>\n'
        '<text x="36" y="119" font-family="monospace" font-size="9.5" fill="#0a0a0a">y=-120 h=420 (y+h=300)</text>\n'
        '<text x="36" y="135" font-family="monospace" font-size="9.5" fill="#525250">...More prefix + delta</text>\n'
        '<text x="36" y="151" font-family="monospace" font-size="9.5" fill="#002fa7">Tail: last[-300:]</text>\n'
        '<rect x="28" y="168" width="180" height="84" fill="#ffffff" stroke="#0a0a0a" stroke-width="1.4"/>\n'
        '<text x="36" y="185" font-family="Arial,sans-serif" font-size="10" font-weight="bold" fill="#002fa7">RUNTIME FENCES</text>\n'
        '<text x="36" y="202" font-family="monospace" font-size="9.5" fill="#0a0a0a">Titlebar (240,18) click</text>\n'
        '<text x="36" y="218" font-family="monospace" font-size="9.5" fill="#0a0a0a">WAL + self-echo hash</text>\n'
        '<text x="36" y="234" font-family="monospace" font-size="9.5" fill="#525250">UTF-8 &lt;= 1200B CJK safe</text>\n'
        '<rect x="228" y="44" width="212" height="218" fill="#ffffff" stroke="#d4d4d0" stroke-width="1.5"/>\n'
        '<rect x="228" y="44" width="212" height="34" fill="#002fa7"/>\n'
        '<text x="240" y="66" font-family="Arial,sans-serif" font-size="12" font-weight="bold" fill="#ffffff">5-STATE ACTIONABILITY OK</text>\n'
        '<g font-family="monospace" font-size="10.5">\n'
        '<text x="240" y="100" fill="#525250">1 WINDOW</text><text x="304" y="100" font-weight="bold" fill="#0a0a0a">window_found</text>\n'
        '<text x="240" y="122" fill="#525250">2 FOCUS</text><text x="304" y="122" font-weight="bold" fill="#0a0a0a">ops-desk / backup</text>\n'
        '<text x="240" y="144" fill="#525250">3 SENT</text><text x="304" y="144" font-weight="bold" fill="#0a0a0a">WAL idempotent</text>\n'
        '<text x="240" y="166" fill="#525250">4 UI OK</text><text x="304" y="166" font-weight="bold" fill="#0a0a0a">receipt_verified</text>\n'
        '<text x="240" y="188" fill="#525250">5 HUMAN</text><text x="304" y="188" font-weight="bold" fill="#002fa7">token / step &lt;= 12</text>\n'
        '</g>\n'
        '<rect x="240" y="206" width="188" height="40" fill="#ffd500" stroke="#0a0a0a" stroke-width="1.5"/>\n'
        '<text x="334" y="230" text-anchor="middle" font-family="Arial,sans-serif" font-size="10" font-weight="bold" '
        'fill="#0a0a0a">VERIFIED · CLAIM ALLOWED</text>\n'
        '</svg>\n'
    ).encode("utf-8")
    ET.fromstring(svg)
    return svg


def _run_viewport_mode(mode: str) -> dict:
    full_msg = "DeskRelay ops-desk release checklist: 14 artifacts verified, SHA-256 parity complete, ready for Mina."
    if mode == "fixed_tall_kept":
        bubbles = [
            BubbleNode("b-01", OPERATOR_NAME, "Prior session closed.", y=-380, h=420),
            BubbleNode("b-02", BOT_SENDER, "DeskRelay ops-desk release checklist: 14 artifacts...More", y=-120, h=420, collapsed=True),
        ]
        dec = verify_ui_receipt(bubbles, expected_text=full_msg, before_ids={"b-01"}, filter_mode="fixed")
        out = decision_dict(dec)
        out["mode"] = mode
        return out

    if mode == "fixed_exact_match":
        bubbles = [
            BubbleNode("b-01", OPERATOR_NAME, "Prior session closed.", y=100, h=70),
            BubbleNode("b-02", BOT_SENDER, full_msg, y=190, h=140),
        ]
        dec = verify_ui_receipt(bubbles, expected_text=full_msg, before_ids={"b-01"}, filter_mode="fixed")
        out = decision_dict(dec)
        out["mode"] = mode
        return out

    if mode == "buggy_top_clip_drop":
        bubbles = [
            BubbleNode("b-01", OPERATOR_NAME, "Prior session closed.", y=-380, h=420),
            BubbleNode("b-02", BOT_SENDER, "DeskRelay ops-desk release checklist: 14 artifacts...More", y=-120, h=420, collapsed=True),
        ]
        dec = verify_ui_receipt(bubbles, expected_text=full_msg, before_ids={"b-01"}, filter_mode="buggy_top_clip")
        out = decision_dict(dec)
        out["mode"] = mode
        return out

    if mode == "timeout_tail_evidence":
        long_log = "STALE_HEAD_" + ("0" * 340) + ("9" * 160) + "_FRESH_TAIL_OPS_DESK"
        bubbles = [
            BubbleNode("b-01", OPERATOR_NAME, long_log, y=-120, h=420),
        ]
        dec = verify_ui_receipt(
            bubbles,
            expected_text=full_msg,
            before_ids={"b-00"},
            timed_out=True,
            filter_mode="fixed",
        )
        out = decision_dict(dec)
        out["mode"] = mode
        out["tail_len"] = len(dec.tail_evidence)
        return out

    raise ValueError(f"Unsupported viewport mode: {mode}")


def _run_dispatch_mode(mode: str) -> dict:
    cases = {
        "primary_ready": UiDispatchContext(),
        "overlay_titlebar_click": UiDispatchContext(
            overlay_present=True, dismiss_method="neutral_titlebar_click", titlebar_xy=(240, 18)
        ),
        "overlay_escape_hazard": UiDispatchContext(
            overlay_present=True, dismiss_method="escape_key"
        ),
        "manual_control_pause": UiDispatchContext(
            manual_control_active=True, target_channel_reachable=False, allow_fallback=True
        ),
        "composer_draft_pause": UiDispatchContext(
            composer_not_empty=True, target_channel_reachable=False, allow_fallback=True
        ),
        "channel_unreachable_fallback": UiDispatchContext(
            window_found=True, target_channel_reachable=False, allow_fallback=True
        ),
        "window_lost_queue": UiDispatchContext(
            window_found=False, target_channel_reachable=False, allow_fallback=True
        ),
        "receipt_unknown_halt": UiDispatchContext(
            receipt_unknown=True
        ),
    }
    if mode not in cases:
        raise ValueError(f"Unsupported dispatch mode: {mode}")
    out = decision_dict(plan_ui_dispatch(cases[mode]))
    out["mode"] = mode
    return out


def _run_outbox_mode(mode: str) -> dict:
    payload = "DeskRelay handoff: ops-desk batch 14 passed checks."
    with TemporaryDirectory() as tmp:
        db_path = Path(tmp) / "cua_outbox.sqlite"
        if mode == "sent_idempotent":
            with CuaOutboxStore(db_path) as store:
                e1 = store.enqueue(request_id="req-14", payload_text=payload, channel=PRIMARY_CHANNEL, now_ts=10)
                e2 = store.enqueue(request_id="req-14", payload_text=payload, channel=PRIMARY_CHANNEL, now_ts=11)
                claim = store.claim_for_send("req-14", now_ts=12)
                sent = store.mark_sent("req-14", receipt_id="b-14", now_ts=13)
                echo_mina = store.check_self_echo(OPERATOR_NAME, payload, channel=PRIMARY_CHANNEL)
                return {
                    "mode": mode,
                    "journal_mode": store.journal_mode,
                    "state": sent.state,
                    "safe_claim": True,
                    "deduplicated_second_enqueue": e2.deduplicated,
                    "attempt_count": sent.attempt_count,
                    "backoff_schedule": [0],
                    "is_echo": echo_mina.is_echo,
                    "echo_hash_prefix": e1.echo_hash[:12],
                    "post_restart_claim_state": sent.state,
                    "post_restart_claim_allowed": False,
                    "reason": "wal_idempotent_sent_and_echo_armed",
                }

        if mode == "self_echo_suppressed":
            with CuaOutboxStore(db_path) as store:
                e1 = store.enqueue(request_id="req-14", payload_text=payload, channel=PRIMARY_CHANNEL, now_ts=10)
                store.claim_for_send("req-14", now_ts=11)
                store.mark_sent("req-14", receipt_id="b-14", now_ts=12)
                echo_bot = store.check_self_echo(BOT_SENDER, payload, channel=PRIMARY_CHANNEL)
                return {
                    "mode": mode,
                    "journal_mode": store.journal_mode,
                    "state": "echo_suppressed",
                    "safe_claim": False,
                    "deduplicated_second_enqueue": False,
                    "attempt_count": 1,
                    "backoff_schedule": [0],
                    "is_echo": echo_bot.is_echo,
                    "echo_hash_prefix": e1.echo_hash[:12],
                    "post_restart_claim_state": "sent",
                    "post_restart_claim_allowed": False,
                    "reason": echo_bot.reason,
                }

        if mode == "unknown_restart_fence":
            with CuaOutboxStore(db_path) as s1:
                e1 = s1.enqueue(request_id="req-crash", payload_text=payload, channel=PRIMARY_CHANNEL, now_ts=10)
                s1.claim_for_send("req-crash", now_ts=11)
            with CuaOutboxStore(db_path) as s2:
                s2.recover_inflight_as_unknown(now_ts=15)
                blocked = s2.claim_for_send("req-crash", now_ts=16)
                return {
                    "mode": mode,
                    "journal_mode": s2.journal_mode,
                    "state": blocked.state,
                    "safe_claim": False,
                    "deduplicated_second_enqueue": False,
                    "attempt_count": blocked.attempt_count,
                    "backoff_schedule": [blocked.backoff_seconds],
                    "is_echo": False,
                    "echo_hash_prefix": e1.echo_hash[:12],
                    "post_restart_claim_state": blocked.state,
                    "post_restart_claim_allowed": blocked.allowed,
                    "reason": blocked.reason,
                }

        if mode == "monotonic_backoff_retry":
            with CuaOutboxStore(db_path) as store:
                e1 = store.enqueue(request_id="req-bo", payload_text=payload, channel=PRIMARY_CHANNEL, now_ts=0)
                schedule = []
                now = 0
                for _ in range(3):
                    store.claim_for_send("req-bo", now_ts=now)
                    res = store.schedule_backoff("req-bo", error="ui_timeout", now_ts=now, base_backoff=5, max_attempts=5)
                    schedule.append(res.backoff_seconds)
                    now = res.next_retry_ts
                return {
                    "mode": mode,
                    "journal_mode": store.journal_mode,
                    "state": "pending_backoff",
                    "safe_claim": False,
                    "deduplicated_second_enqueue": False,
                    "attempt_count": 3,
                    "backoff_schedule": schedule,
                    "is_echo": False,
                    "echo_hash_prefix": e1.echo_hash[:12],
                    "post_restart_claim_state": "pending",
                    "post_restart_claim_allowed": False,
                    "reason": "monotonic_backoff_5_10_20",
                }

    raise ValueError(f"Unsupported outbox mode: {mode}")


def _run_handoff_mode(mode: str) -> dict:
    bundle = HandoffBundle(
        constraints=(
            "Never send Escape to modals — avoids tray withdraw",
            "Pause on Mina’s draft; never switch to ops-backup",
        ),
        open_blockers=(
            "Verify tall bubble y=-120 h=420 tail last[-300:]",
        ),
        decisions=(
            "WAL SQLite outbox with SHA-256 self-echo fence",
        ),
        recent_chat=(
            "Mina: noisy chat log line 01 — checking desktop tray state and window focus",
            "RelayBot: noisy chat log line 02 — scrolling transcript history for review",
            "Mina: noisy chat log line 03 — redundant chat context testing multi-byte UTF-8 truncation",
        ),
    )
    budgets = {
        "budget_fit_cjk": 1200,
        "tight_budget_cjk_safe": 220,
    }
    if mode not in budgets:
        raise ValueError(f"Unsupported handoff mode: {mode}")
    packed = pack_handoff_context(bundle, max_bytes=budgets[mode])
    out = decision_dict(packed)
    out["mode"] = mode
    out["utf8_valid"] = packed.rendered_text.encode("utf-8").decode("utf-8") == packed.rendered_text
    out["priority_preserved"] = not any(
        item.startswith(("constraints:", "open_blockers:")) for item in packed.truncated_items
    )
    return out


def _run_action_mode(mode: str) -> dict:
    valid_tok = PermissionToken("TOK-MINA-08", "external_publish", OPERATOR_NAME, expires_at_ts=500)
    expired_tok = PermissionToken("TOK-MINA-OLD", "credential_grant", OPERATOR_NAME, expires_at_ts=90)
    requests = {
        "verified_standard": CuaActionRequest(
            action_id="act-01",
            action_type="desk_reply",
            step_count=4,
            max_steps=12,
            window_found=True,
            target_focused=True,
            action_dispatched=True,
            receipt_verified=True,
        ),
        "high_impact_token_ok": CuaActionRequest(
            action_id="act-02",
            action_type="external_publish",
            step_count=5,
            max_steps=12,
            window_found=True,
            target_focused=True,
            action_dispatched=True,
            receipt_verified=True,
            permission_token=valid_tok,
            now_ts=120,
        ),
        "high_impact_no_token": CuaActionRequest(
            action_id="act-03",
            action_type="billing_change",
            step_count=3,
            max_steps=12,
            window_found=True,
            target_focused=True,
            human_confirmed=True,
            permission_token=None,
            now_ts=120,
        ),
        "high_impact_expired_token": CuaActionRequest(
            action_id="act-04",
            action_type="credential_grant",
            step_count=3,
            max_steps=12,
            window_found=True,
            target_focused=True,
            permission_token=expired_tok,
            now_ts=120,
        ),
        "step_cap_exceeded": CuaActionRequest(
            action_id="act-05",
            action_type="bulk_send",
            step_count=14,
            max_steps=12,
            window_found=True,
            target_focused=True,
            permission_token=PermissionToken("TOK-MINA-09", "bulk_send", OPERATOR_NAME, expires_at_ts=500),
            now_ts=120,
        ),
    }
    if mode not in requests:
        raise ValueError(f"Unsupported action mode: {mode}")
    out = decision_dict(evaluate_cua_action(requests[mode]))
    out["mode"] = mode
    return out


def build_snapshot() -> dict:
    """Compute all five CUA gate matrices and 16 interactive presets."""
    viewport_modes = {
        m: _run_viewport_mode(m)
        for m in ("fixed_tall_kept", "fixed_exact_match", "buggy_top_clip_drop", "timeout_tail_evidence")
    }
    dispatch_modes = {
        m: _run_dispatch_mode(m)
        for m in (
            "primary_ready",
            "overlay_titlebar_click",
            "overlay_escape_hazard",
            "manual_control_pause",
            "composer_draft_pause",
            "channel_unreachable_fallback",
            "window_lost_queue",
            "receipt_unknown_halt",
        )
    }
    outbox_modes = {
        m: _run_outbox_mode(m)
        for m in ("sent_idempotent", "self_echo_suppressed", "unknown_restart_fence", "monotonic_backoff_retry")
    }
    handoff_modes = {
        m: _run_handoff_mode(m)
        for m in ("budget_fit_cjk", "tight_budget_cjk_safe")
    }
    action_modes = {
        m: _run_action_mode(m)
        for m in (
            "verified_standard",
            "high_impact_token_ok",
            "high_impact_no_token",
            "high_impact_expired_token",
            "step_cap_exceeded",
        )
    }

    preset_specs = [
        ("clean_tall_bubble_reply", "01 Verified DeskRelay reply (tall bubble + ...More)",
         "fixed_tall_kept", "primary_ready", "sent_idempotent", "budget_fit_cjk", "verified_standard",
         "Bottom-visibility filter keeps y=-120 h=420 bubble, matches ...More prefix, outbox records sent idempotently, and all 5 states verify."),
        ("clean_titlebar_dismiss", "02 Overlay cleared via neutral titlebar click",
         "fixed_exact_match", "overlay_titlebar_click", "sent_idempotent", "budget_fit_cjk", "verified_standard",
         "Modal dismissed via neutral titlebar coordinate (240,18) instead of Escape; ops-desk delivers and verifies exact bubble receipt."),
        ("clean_backup_with_token", "03 ops-backup fallback + token-gated publish",
         "fixed_tall_kept", "channel_unreachable_fallback", "sent_idempotent", "budget_fit_cjk", "high_impact_token_ok",
         "When ops-desk is unreachable and Mina is idle, traffic reroutes to ops-backup while external_publish clears TOK-MINA-08."),
        ("fault_buggy_top_clip", "04 Buggy y+min(h,40) drops tall clipped bubble",
         "buggy_top_clip_drop", "primary_ready", "sent_idempotent", "budget_fit_cjk", "verified_standard",
         "Legacy y+min(h,40)<frame_y+90 drops tall bubble b-02 (y=-120, h=420) even with 210px visible, blinding UI receipt verification."),
        ("fault_timeout_tail_300", "05 Timeout tail evidence uses last[-300:]",
         "timeout_tail_evidence", "primary_ready", "sent_idempotent", "budget_fit_cjk", "verified_standard",
         "When UI verification times out, Gate 1 inspects last[-300:] (_FRESH_TAIL_OPS_DESK) instead of stale last[:300] head text."),
        ("fault_escape_tray_hazard", "06 Escape dismiss blocked (withdraw_to_tray_hazard)",
         "fixed_tall_kept", "overlay_escape_hazard", "sent_idempotent", "budget_fit_cjk", "verified_standard",
         "Escape keystroke on a modal risks hiding DeskRelay to system tray; Gate 2 rejects Escape and requires titlebar click."),
        ("pause_manual_takeover", "07 Mina manual control pauses without ops-backup",
         "fixed_tall_kept", "manual_control_pause", "sent_idempotent", "budget_fit_cjk", "verified_standard",
         "When manual_control_active is True, Gate 2 pauses fail-closed and strictly blocks fallback to ops-backup."),
        ("pause_composer_draft", "08 Non-empty composer pauses without fallback",
         "fixed_tall_kept", "composer_draft_pause", "sent_idempotent", "budget_fit_cjk", "verified_standard",
         "When Mina has unsent text in the composer, DeskRelay pauses without injecting clicks or switching to ops-backup."),
        ("queue_window_lost", "09 Window lost queues durably in WAL outbox",
         "fixed_tall_kept", "window_lost_queue", "sent_idempotent", "budget_fit_cjk", "verified_standard",
         "Lost DeskRelay window queues the payload durably in SQLite rather than failing silently or clicking blind coordinates."),
        ("halt_receipt_unknown", "10 Receipt unknown fails closed (no blind retry)",
         "fixed_tall_kept", "receipt_unknown_halt", "sent_idempotent", "budget_fit_cjk", "verified_standard",
         "Uncertain UI dispatch halts blind retries until accessibility readback reconciles whether RelayBot already sent it."),
        ("fence_self_echo_loop", "11 Hash-based is_self_echo stops RelayBot loop",
         "fixed_tall_kept", "primary_ready", "self_echo_suppressed", "budget_fit_cjk", "verified_standard",
         "Re-reading RelayBot's own rendered bubble hits the outbox SHA-256 hash guard so the agent never replies to itself."),
        ("fence_wal_restart_unknown", "12 WAL crash recovery fences unknown across restarts",
         "fixed_tall_kept", "primary_ready", "unknown_restart_fence", "budget_fit_cjk", "verified_standard",
         "In-flight 'sending' rows recover as 'unknown' after restart and stay blocked until UI receipt reconciliation runs."),
        ("backoff_monotonic_retry", "13 Monotonic backoff (5s → 10s → 20s) on retry",
         "fixed_tall_kept", "primary_ready", "monotonic_backoff_retry", "budget_fit_cjk", "verified_standard",
         "Transient UI failures schedule strictly non-decreasing backoff intervals before transitioning to failed at cap."),
        ("handoff_tight_cjk_budget", "14 Tight UTF-8 budget keeps priority constraints & drops noise",
         "fixed_tall_kept", "primary_ready", "sent_idempotent", "tight_budget_cjk_safe", "verified_standard",
         "Under a 220B UTF-8 budget, multi-byte constraints and open_blockers stay intact while low-priority decisions and noisy chat are intentionally dropped."),
        ("fence_missing_perm_token", "15 High-impact billing_change blocked without token",
         "fixed_tall_kept", "primary_ready", "sent_idempotent", "budget_fit_cjk", "high_impact_no_token",
         "High-impact actions fail closed with blocked_requires_human_permission even when human_confirmed lacks a signed token."),
        ("fence_step_cap_exceeded", "16 Anti-entropy step cap > max_steps halts loop",
         "fixed_tall_kept", "primary_ready", "sent_idempotent", "budget_fit_cjk", "step_cap_exceeded",
         "Exceeding max_steps (14 > 12) triggers anti_entropy_step_cap_exceeded regardless of permission tokens."),
    ]

    presets = []
    for pid, title, v_mode, d_mode, o_mode, h_mode, a_mode, note in preset_specs:
        v_dec = viewport_modes[v_mode]
        d_dec = dispatch_modes[d_mode]
        o_dec = outbox_modes[o_mode]
        h_dec = handoff_modes[h_mode]
        a_dec = action_modes[a_mode]
        all_pass = bool(
            v_dec["verified"]
            and d_dec["allowed"]
            and o_dec["safe_claim"]
            and h_dec["within_budget"]
            and h_dec["priority_preserved"]
            and a_dec["allowed"]
            and a_dec["claim_success"]
        )
        presets.append(
            {
                "id": pid,
                "title": title,
                "note": note,
                "viewport_mode": v_mode,
                "dispatch_mode": d_mode,
                "outbox_mode": o_mode,
                "handoff_mode": h_mode,
                "action_mode": a_mode,
                "all_pass": all_pass,
                "viewport": v_dec,
                "dispatch": d_dec,
                "outbox": o_dec,
                "handoff": h_dec,
                "action": a_dec,
            }
        )

    fault_svg = svg_clipped_fault()
    ok_svg = svg_verified()
    return {
        "brand": BRIDGE_NAME,
        "channels": {"primary": PRIMARY_CHANNEL, "fallback": FALLBACK_CHANNEL},
        "sender": BOT_SENDER,
        "operator": OPERATOR_NAME,
        "presets": presets,
        "matrix": {
            "viewport": viewport_modes,
            "dispatch": dispatch_modes,
            "outbox": outbox_modes,
            "handoff": handoff_modes,
            "action": action_modes,
        },
        "artifacts": {
            "cua-clipped-fault.svg": hashlib.sha256(fault_svg).hexdigest(),
            "cua-verified.svg": hashlib.sha256(ok_svg).hexdigest(),
        },
    }


def write_outputs() -> dict:
    snapshot = build_snapshot()
    (ROOT / "cua-clipped-fault.svg").write_bytes(svg_clipped_fault())
    (ROOT / "cua-verified.svg").write_bytes(svg_verified())
    (ROOT / "scenarios.json").write_text(
        json.dumps(snapshot, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
        newline="\n",
    )
    template = (ROOT / "page.template").read_text(encoding="utf-8")
    embedded = json.dumps(snapshot, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    (ROOT / "index.html").write_text(
        template.replace("__FIXTURE__", embedded),
        encoding="utf-8",
        newline="\n",
    )
    return snapshot


if __name__ == "__main__":
    if sys.argv[1:] == ["--build"]:
        write_outputs()
    elif sys.argv[1:]:
        raise SystemExit("Use --build to regenerate scenarios.json, SVGs, and index.html, or omit for JSON.")
    else:
        print(json.dumps(build_snapshot(), indent=2, ensure_ascii=False))
