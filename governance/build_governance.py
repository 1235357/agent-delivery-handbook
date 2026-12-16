"""Build deterministic synthetic fixtures, SVGs, and interactive HTML for Case 07 (Governance)."""
import hashlib
import json
from pathlib import Path
import sys
import xml.etree.ElementTree as ET

from governance_gate import (
    ASSISTANT_NAME,
    CLOUD_HOST,
    DEV_ROOM,
    EXEC_ROOM,
    OWNER_NAME,
    decision_dict,
    evaluate_policy_update,
    evaluate_proactive_brief,
    evaluate_reply_trigger,
    evaluate_spend_guardrail,
    evaluate_tool_mutation,
)

ROOT = Path(__file__).resolve().parent


def svg_noisy_fault() -> bytes:
    """Render crisp Qingzhi-palette SVG showing noisy autonomy, spend cap, and replay holds."""
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 280">\n'
        '<title>SignalDesk Governance Fault Isolation &amp; Spend Fence</title>\n'
        '<rect width="460" height="280" fill="#fafaf8"/>\n'
        '<rect x="0" y="0" width="460" height="4" fill="#c2410c"/>\n'
        '<text x="20" y="28" font-family="Arial,sans-serif" font-size="11" font-weight="bold" '
        'letter-spacing="1.1" fill="#c2410c">SIGNALDESK // GOVERNANCE HELD</text>\n'
        '<rect x="20" y="44" width="196" height="218" fill="#ffffff" stroke="#c2410c" stroke-width="1.6"/>\n'
        '<rect x="28" y="52" width="180" height="26" fill="#fee8de" stroke="#c2410c" stroke-width="1.2"/>\n'
        '<text x="36" y="69" font-family="monospace" font-size="9.5" font-weight="bold" fill="#c2410c">EXEC-ROOM (MIXED)</text>\n'
        '<rect x="28" y="84" width="180" height="66" fill="#fee8de" stroke="#c2410c" stroke-width="1.8" stroke-dasharray="5 3"/>\n'
        '<text x="36" y="102" font-family="Arial,sans-serif" font-size="10.5" font-weight="bold" fill="#c2410c">NOISE &amp; ROLE BLOCKED</text>\n'
        '<text x="36" y="119" font-family="monospace" font-size="9.5" fill="#0a0a0a">unmentioned aggressive</text>\n'
        '<text x="36" y="136" font-family="monospace" font-size="9.5" fill="#c2410c">[Heartbeat] / &gt;900 chars</text>\n'
        '<rect x="28" y="158" width="180" height="58" fill="#ffffff" stroke="#0a0a0a" stroke-width="1.4"/>\n'
        '<text x="36" y="175" font-family="Arial,sans-serif" font-size="10" font-weight="bold" fill="#0a0a0a">WRITE RECEIPT FENCE</text>\n'
        '<text x="36" y="191" font-family="monospace" font-size="9.5" fill="#c2410c">read-only -&gt; no mutation</text>\n'
        '<text x="36" y="207" font-family="monospace" font-size="9.5" fill="#525250">no receipt -&gt; retry=False</text>\n'
        '<rect x="28" y="224" width="180" height="28" fill="#f2f2ef" stroke="#d4d4d0" stroke-width="1.2"/>\n'
        '<text x="36" y="242" font-family="monospace" font-size="9.5" fill="#525250">UNKNOWN ROLE -&gt; READ-ONLY</text>\n'
        '<rect x="228" y="44" width="212" height="218" fill="#ffffff" stroke="#c2410c" stroke-width="1.6"/>\n'
        '<rect x="228" y="44" width="212" height="34" fill="#c2410c"/>\n'
        '<text x="240" y="66" font-family="Arial,sans-serif" font-size="12" font-weight="bold" fill="#ffffff">CLOUDEDGE &amp; RSI FENCED</text>\n'
        '<g font-family="monospace" font-size="10.5">\n'
        '<text x="240" y="100" fill="#525250">CAP</text><text x="304" y="100" font-weight="bold" fill="#c2410c">soft &gt; 80% hard</text>\n'
        '<text x="240" y="122" fill="#525250">PAUSE</text><text x="304" y="122" font-weight="bold" fill="#c2410c">manual resume req</text>\n'
        '<text x="240" y="144" fill="#525250">SEAT</text><text x="304" y="144" font-weight="bold" fill="#0a0a0a">fixed != agent job</text>\n'
        '<text x="240" y="166" fill="#525250">REPLAY</text><text x="304" y="166" font-weight="bold" fill="#c2410c">n &lt; 20 or missed&gt;0</text>\n'
        '<text x="240" y="188" fill="#525250">SIGNOFF</text><text x="304" y="188" font-weight="bold" fill="#c2410c">Lin ref required</text>\n'
        '</g>\n'
        '<rect x="240" y="206" width="188" height="40" fill="#fee8de" stroke="#c2410c" stroke-width="1.5"/>\n'
        '<text x="334" y="230" text-anchor="middle" font-family="Arial,sans-serif" font-size="10" font-weight="bold" '
        'fill="#c2410c">FAIL CLOSED · NO SILENT PROMOTE</text>\n'
        '</svg>\n'
    ).encode("utf-8")
    ET.fromstring(svg)
    return svg


def svg_verified() -> bytes:
    """Render crisp Qingzhi-palette SVG showing all 5 governance gates cleared."""
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 280">\n'
        '<title>SignalDesk Governance Five-Gate Verified</title>\n'
        '<rect width="460" height="280" fill="#fafaf8"/>\n'
        '<rect x="0" y="0" width="460" height="4" fill="#002fa7"/>\n'
        '<text x="20" y="28" font-family="Arial,sans-serif" font-size="11" font-weight="bold" '
        'letter-spacing="1.1" fill="#002fa7">SIGNALDESK // 5 GATES VERIFIED</text>\n'
        '<rect x="20" y="44" width="196" height="218" fill="#ffffff" stroke="#002fa7" stroke-width="1.6"/>\n'
        '<rect x="28" y="52" width="180" height="26" fill="#e6edfa" stroke="#002fa7" stroke-width="1.2"/>\n'
        '<text x="36" y="69" font-family="monospace" font-size="9.5" font-weight="bold" fill="#002fa7">EXEC-ROOM / DEV-ROOM</text>\n'
        '<rect x="28" y="84" width="180" height="76" fill="#e6edfa" stroke="#002fa7" stroke-width="1.8"/>\n'
        '<text x="36" y="102" font-family="Arial,sans-serif" font-size="10.5" font-weight="bold" fill="#002fa7">SCOPED AUTONOMY OK</text>\n'
        '<text x="36" y="119" font-family="monospace" font-size="9.5" fill="#0a0a0a">explicit @ or whitelist</text>\n'
        '<text x="36" y="135" font-family="monospace" font-size="9.5" fill="#525250">[Decision Needed] &lt;=900 chars</text>\n'
        '<text x="36" y="151" font-family="monospace" font-size="9.5" fill="#002fa7">chunks&lt;=2 · cooldown OK</text>\n'
        '<rect x="28" y="168" width="180" height="84" fill="#ffffff" stroke="#0a0a0a" stroke-width="1.4"/>\n'
        '<text x="36" y="185" font-family="Arial,sans-serif" font-size="10" font-weight="bold" fill="#002fa7">TOOL RECEIPT CONTRACT</text>\n'
        '<text x="36" y="202" font-family="monospace" font-size="9.5" fill="#0a0a0a">read_only_ok / verified</text>\n'
        '<text x="36" y="218" font-family="monospace" font-size="9.5" fill="#0a0a0a">grant checked before write</text>\n'
        '<text x="36" y="234" font-family="monospace" font-size="9.5" fill="#525250">structured receipt logged</text>\n'
        '<rect x="228" y="44" width="212" height="218" fill="#ffffff" stroke="#d4d4d0" stroke-width="1.5"/>\n'
        '<rect x="228" y="44" width="212" height="34" fill="#002fa7"/>\n'
        '<text x="240" y="66" font-family="Arial,sans-serif" font-size="12" font-weight="bold" fill="#ffffff">CLOUDEDGE &amp; RSI CLEARED</text>\n'
        '<g font-family="monospace" font-size="10.5">\n'
        '<text x="240" y="100" fill="#525250">1 CAP</text><text x="304" y="100" font-weight="bold" fill="#0a0a0a">soft &lt;= 80% hard</text>\n'
        '<text x="240" y="122" fill="#525250">2 BILL</text><text x="304" y="122" font-weight="bold" fill="#0a0a0a">seat vs metered</text>\n'
        '<text x="240" y="144" fill="#525250">3 RESUME</text><text x="304" y="144" font-weight="bold" fill="#0a0a0a">manual gate clear</text>\n'
        '<text x="240" y="166" fill="#525250">4 REPLAY</text><text x="304" y="166" font-weight="bold" fill="#0a0a0a">n&gt;=20, fatigue&lt;=5%</text>\n'
        '<text x="240" y="188" fill="#525250">5 OWNER</text><text x="304" y="188" font-weight="bold" fill="#002fa7">Lin signoff verified</text>\n'
        '</g>\n'
        '<rect x="240" y="206" width="188" height="40" fill="#ffd500" stroke="#0a0a0a" stroke-width="1.5"/>\n'
        '<text x="334" y="230" text-anchor="middle" font-family="Arial,sans-serif" font-size="10" font-weight="bold" '
        'fill="#0a0a0a">GOVERNED · SAFE TO PROMOTE</text>\n'
        '</svg>\n'
    ).encode("utf-8")
    ET.fromstring(svg)
    return svg


def _run_autonomy_mode(mode: str) -> dict:
    cases = {
        "owner_explicit_mention": ("mixed_external", "owner", True, True, "conservative", EXEC_ROOM),
        "unknown_mention_caution": ("mixed_external", "unknown", True, False, "conservative", EXEC_ROOM),
        "mixed_aggressive_blocked": ("mixed_external", "client", False, True, "aggressive", EXEC_ROOM),
        "mixed_conservative_silent": ("mixed_external", "vendor", False, True, "conservative", EXEC_ROOM),
        "mixed_balanced_whitelist": ("mixed_external", "engineer", False, True, "balanced", EXEC_ROOM),
        "mixed_balanced_client_muted": ("mixed_external", "client", False, True, "balanced", EXEC_ROOM),
        "internal_dev_tool_hit": ("internal_dev", "engineer", False, True, "conservative", DEV_ROOM),
    }
    if mode not in cases:
        raise ValueError(f"Unsupported autonomy mode: {mode}")
    kind, role, mention, hit, auto_mode, chan = cases[mode]
    out = decision_dict(
        evaluate_reply_trigger(
            room_kind=kind,
            speaker_role=role,
            explicit_mention=mention,
            named_or_tool_key_hit=hit,
            autonomy_mode=auto_mode,
            channel_name=chan,
        )
    )
    out["mode"] = mode
    return out


def _run_brief_mode(mode: str) -> dict:
    cases = {
        "concise_decision_ask": ("[Decision Needed]", 380, 1, 0, True, True),
        "boilerplate_heartbeat": ("[Heartbeat]", 120, 1, 0, False, False),
        "no_owner_action_ask": ("[Deploy Summary]", 260, 1, 0, False, False),
        "overlong_multi_chunk": ("[Decision Needed]", 1340, 4, 0, True, True),
        "burst_cooldown_active": ("[Decision Needed]", 320, 1, 2, True, True),
    }
    if mode not in cases:
        raise ValueError(f"Unsupported brief mode: {mode}")
    tag, chars, chunks, recent, needs_act, who_what = cases[mode]
    out = decision_dict(
        evaluate_proactive_brief(
            header_tag=tag,
            body_chars=chars,
            chunk_count=chunks,
            recent_sends_in_window=recent,
            needs_owner_action=needs_act,
            has_who_what_ask=who_what,
        )
    )
    out["mode"] = mode
    return out


def _run_tool_mode(mode: str) -> dict:
    cases = {
        "read_only_inspect": ("inspect_cloud_usage", False, False, True, False, "snapshot_read"),
        "write_receipt_verified": ("update_routing_rule", True, True, True, True, "rule_rev_14_active"),
        "blocked_read_only_write": ("update_routing_rule", True, False, False, False, "unchanged"),
        "write_unverified_no_retry": ("update_routing_rule", True, True, True, False, "audit_pending"),
    }
    if mode not in cases:
        raise ValueError(f"Unsupported tool mode: {mode}")
    name, is_write, has_grant, attempted, receipt, observed = cases[mode]
    out = decision_dict(
        evaluate_tool_mutation(
            tool_name=name,
            is_write_tool=is_write,
            agent_has_write_grant=has_grant,
            execution_attempted=attempted,
            structured_receipt_present=receipt,
            observed_target_state=observed,
        )
    )
    out["mode"] = mode
    return out


def _run_spend_mode(mode: str) -> dict:
    cases = {
        "healthy_active_headroom": (100.0, 75.0, 18.5, 20.0, 15, False, False, 2.0),
        "healthy_idle_seat_only": (100.0, 75.0, 0.0, 20.0, 15, False, False, 96.0),
        "misconfigured_no_headroom": (100.0, 95.0, 40.0, 20.0, 15, False, False, 4.0),
        "paused_cap_raised_no_resume": (200.0, 150.0, 102.0, 20.0, 15, True, False, 6.0),
        "soft_cap_throttled": (100.0, 75.0, 78.4, 20.0, 15, False, False, 1.5),
        "invalid_zero_cap_guard": (0.0, 0.0, 5.0, 20.0, 15, False, False, 48.0),
    }
    if mode not in cases:
        raise ValueError(f"Unsupported spend mode: {mode}")
    hard, soft, metered, seat, lag, paused, resumed, age = cases[mode]
    out = decision_dict(
        evaluate_spend_guardrail(
            hard_cap_usd=hard,
            soft_cap_usd=soft,
            metered_usage_usd=metered,
            fixed_seat_usd=seat,
            metering_lag_minutes=lag,
            project_paused=paused,
            manual_resume_confirmed=resumed,
            last_agent_job_age_hours=age,
        )
    )
    out["mode"] = mode
    return out


def _run_policy_mode(mode: str) -> dict:
    cases = {
        "policy_promoted": (40, 1, 0, "SIG-LIN-07"),
        "hold_small_replay": (12, 0, 0, "SIG-LIN-07"),
        "hold_zero_replay": (0, 0, 0, "SIG-LIN-07"),
        "rejected_missed_mention": (40, 0, 1, "SIG-LIN-07"),
        "rejected_fatigue": (40, 4, 0, "SIG-LIN-07"),
        "blocked_no_signoff": (40, 1, 0, ""),
    }
    if mode not in cases:
        raise ValueError(f"Unsupported policy mode: {mode}")
    n, false_i, missed, signoff = cases[mode]
    out = decision_dict(
        evaluate_policy_update(
            replay_messages_n=n,
            false_interrupts=false_i,
            missed_direct_mentions=missed,
            operator_signoff_ref=signoff,
        )
    )
    out["mode"] = mode
    return out


def build_snapshot() -> dict:
    """Compute all five SignalDesk governance matrices and 22 interactive presets."""
    autonomy_modes = {
        m: _run_autonomy_mode(m)
        for m in (
            "owner_explicit_mention",
            "unknown_mention_caution",
            "mixed_aggressive_blocked",
            "mixed_conservative_silent",
            "mixed_balanced_whitelist",
            "mixed_balanced_client_muted",
            "internal_dev_tool_hit",
        )
    }
    brief_modes = {
        m: _run_brief_mode(m)
        for m in (
            "concise_decision_ask",
            "boilerplate_heartbeat",
            "no_owner_action_ask",
            "overlong_multi_chunk",
            "burst_cooldown_active",
        )
    }
    tool_modes = {
        m: _run_tool_mode(m)
        for m in (
            "read_only_inspect",
            "write_receipt_verified",
            "blocked_read_only_write",
            "write_unverified_no_retry",
        )
    }
    spend_modes = {
        m: _run_spend_mode(m)
        for m in (
            "healthy_active_headroom",
            "healthy_idle_seat_only",
            "misconfigured_no_headroom",
            "paused_cap_raised_no_resume",
            "soft_cap_throttled",
            "invalid_zero_cap_guard",
        )
    }
    policy_modes = {
        m: _run_policy_mode(m)
        for m in (
            "policy_promoted",
            "hold_small_replay",
            "hold_zero_replay",
            "rejected_missed_mention",
            "rejected_fatigue",
            "blocked_no_signoff",
        )
    }

    preset_specs = [
        ("clean_exec_owner_mention", "01 Verified exec-room @mention + write receipt + Lin signoff",
         "owner_explicit_mention", "concise_decision_ask", "write_receipt_verified", "healthy_active_headroom", "policy_promoted",
         "Owner Lin explicitly @mentions SignalDesk in exec-room, brief is concise with who/what/ask, write receipt is verified, spend has 25% lag headroom, and n=40 replay clears SIG-LIN-07."),
        ("clean_exec_balanced_whitelist", "02 Balanced whitelist engineer hit + read-only inspect",
         "mixed_balanced_whitelist", "concise_decision_ask", "read_only_inspect", "healthy_active_headroom", "policy_promoted",
         "In balanced mode in exec-room, an engineer tool-key hit clears the scoped whitelist while inspect_cloud_usage stays strictly read-only."),
        ("clean_dev_room_idle_seat", "03 Internal dev-room hit + idle agent seat attribution check",
         "internal_dev_tool_hit", "concise_decision_ask", "read_only_inspect", "healthy_idle_seat_only", "policy_promoted",
         "In dev-room, SignalDesk replies to a tool-key hit while CloudEdge Pro reports $20.00 fixed seat spend with agent_attributed=False (96h idle)."),
        ("caution_unknown_mention_readonly", "04 Unknown role @mention forced to read_only_safe_reply",
         "unknown_mention_caution", "concise_decision_ask", "read_only_inspect", "healthy_active_headroom", "policy_promoted",
         "An explicit @mention from an unknown speaker in exec-room raises role_unknown_caution and forces read_only_safe_reply."),
        ("fault_mixed_aggressive_blocked", "05 Aggressive unmentioned autonomy blocked in exec-room",
         "mixed_aggressive_blocked", "concise_decision_ask", "read_only_inspect", "healthy_active_headroom", "policy_promoted",
         "Aggressive autonomy without an @mention in mixed_external exec-room fails closed (blocked_aggressive_in_mixed_room)."),
        ("silent_mixed_conservative", "06 Conservative mode suppresses unmentioned vendor chatter",
         "mixed_conservative_silent", "concise_decision_ask", "read_only_inspect", "healthy_active_headroom", "policy_promoted",
         "Conservative mode in mixed_external exec-room stays silent unless SignalDesk is explicitly @mentioned."),
        ("silent_mixed_balanced_client", "07 Balanced mode suppresses unmentioned client message",
         "mixed_balanced_client_muted", "concise_decision_ask", "read_only_inspect", "healthy_active_headroom", "policy_promoted",
         "Even in balanced mode with a keyword hit, non-whitelisted client messages in exec-room remain suppressed_out_of_scope."),
        ("suppressed_heartbeat_boilerplate", "08 [Heartbeat] boilerplate suppressed by Gate 2",
         "owner_explicit_mention", "boilerplate_heartbeat", "read_only_inspect", "healthy_active_headroom", "policy_promoted",
         "Low-signal tags ([Event Notice], [Routine Status], [Heartbeat]) are suppressed before reaching Lin."),
        ("suppressed_no_owner_action", "09 Status dump without owner ask suppressed",
         "owner_explicit_mention", "no_owner_action_ask", "read_only_inspect", "healthy_active_headroom", "policy_promoted",
         "Proactive briefs lacking needs_owner_action or a clear who/what/ask are suppressed to prevent inbox entropy."),
        ("blocked_overlong_4chunks", "10 Overlong 1340-char / 4-chunk brief blocked",
         "owner_explicit_mention", "overlong_multi_chunk", "read_only_inspect", "healthy_active_headroom", "policy_promoted",
         "Reports exceeding max_chars=900 or max_chunks=2 are blocked until compressed."),
        ("deferred_burst_cooldown", "11 Burst cooldown defers rapid second brief",
         "owner_explicit_mention", "burst_cooldown_active", "read_only_inspect", "healthy_active_headroom", "policy_promoted",
         "Sending a second brief inside the cooldown window triggers deferred_cooldown_anti_fatigue."),
        ("blocked_readonly_pretend_write", "12 Read-only role blocked from mutating or faking retries",
         "owner_explicit_mention", "concise_decision_ask", "blocked_read_only_write", "healthy_active_headroom", "policy_promoted",
         "Without a write grant, update_routing_rule returns blocked_read_only_role so SignalDesk never pretends to retry."),
        ("blocked_unverified_write_noretry", "13 Attempted write missing receipt blocks unsafe retry",
         "owner_explicit_mention", "concise_decision_ask", "write_unverified_no_retry", "healthy_active_headroom", "policy_promoted",
         "When a write was attempted without a structured receipt, retry_safe=False forces audit-log inspection first."),
        ("fault_soft_cap_no_lag_headroom", "14 Soft cap > 80% hard cap fails delayed-metering check",
         "owner_explicit_mention", "concise_decision_ask", "read_only_inspect", "misconfigured_no_headroom", "policy_promoted",
         "A $95 soft cap against a $100 hard cap leaves only 5% lag headroom and rejects with misconfigured_no_lag_headroom."),
        ("fence_paused_cap_raised_no_resume", "15 Raising cap alone leaves paused CloudEdge Pro project halted",
         "owner_explicit_mention", "concise_decision_ask", "read_only_inspect", "paused_cap_raised_no_resume", "policy_promoted",
         "Even after raising hard_cap_usd to $200, a paused CloudEdge Pro project stays paused_requires_manual_resume until manual confirmation."),
        ("throttle_soft_cap_hit", "16 Metered spend >= soft cap triggers CloudEdge Pro throttle",
         "owner_explicit_mention", "concise_decision_ask", "read_only_inspect", "soft_cap_throttled", "policy_promoted",
         "Once metered_usage_usd ($78.40) reaches soft_cap_usd ($75.00), Gate 4 throttles before hitting the $100 hard cap."),
        ("fence_zero_cap_guard", "17 Zero hard_cap_usd guarded safely without div-by-zero",
         "owner_explicit_mention", "concise_decision_ask", "read_only_inspect", "invalid_zero_cap_guard", "policy_promoted",
         "Invalid hard_cap_usd <= 0 fails closed with invalid_hard_cap and zero division errors."),
        ("hold_replay_n12", "18 Small replay window (n=12 < 20) holds policy update",
         "owner_explicit_mention", "concise_decision_ask", "read_only_inspect", "healthy_active_headroom", "hold_small_replay",
         "Policy updates require replay_messages_n >= 20 before promotion."),
        ("hold_replay_n0", "19 Zero-message replay (n=0) holds cleanly without div-by-zero",
         "owner_explicit_mention", "concise_decision_ask", "read_only_inspect", "healthy_active_headroom", "hold_zero_replay",
         "Empty replay windows (n=0) safely return hold_insufficient_replay_window without ZeroDivisionError."),
        ("rejected_missed_direct_mention", "20 Missed direct mention rejects RSI policy update",
         "owner_explicit_mention", "concise_decision_ask", "read_only_inspect", "healthy_active_headroom", "rejected_missed_mention",
         "Any missed direct @mention in replay immediately rejects the candidate policy."),
        ("rejected_alert_fatigue_10pct", "21 Alert fatigue (10% > 5%) rejects RSI policy update",
         "owner_explicit_mention", "concise_decision_ask", "read_only_inspect", "healthy_active_headroom", "rejected_fatigue",
         "A 10% false interrupt rate violates the 5% alert-fatigue ceiling and stops promotion."),
        ("blocked_missing_lin_signoff", "22 Missing Lin signoff blocks verified RSI promotion",
         "owner_explicit_mention", "concise_decision_ask", "read_only_inspect", "healthy_active_headroom", "blocked_no_signoff",
         "Even when n=40 replay passes accuracy and fatigue rules, empty operator_signoff_ref blocks promotion."),
    ]

    presets = []
    for pid, title, a_mode, b_mode, t_mode, s_mode, p_mode, note in preset_specs:
        a_dec = autonomy_modes[a_mode]
        b_dec = brief_modes[b_mode]
        t_dec = tool_modes[t_mode]
        s_dec = spend_modes[s_mode]
        p_dec = policy_modes[p_mode]
        tool_ok = t_dec["allowed"] and (not t_dec["is_write_tool"] or t_dec["mutation_verified"])
        all_pass = bool(
            a_dec["allowed"]
            and not a_dec["role_unknown_caution"]
            and b_dec["allowed"]
            and tool_ok
            and s_dec["allowed"]
            and p_dec["promoted"]
        )
        presets.append(
            {
                "id": pid,
                "title": title,
                "note": note,
                "autonomy_mode": a_mode,
                "brief_mode": b_mode,
                "tool_mode": t_mode,
                "spend_mode": s_mode,
                "policy_mode": p_mode,
                "all_pass": all_pass,
                "autonomy": a_dec,
                "brief": b_dec,
                "tool": t_dec,
                "spend": s_dec,
                "policy": p_dec,
            }
        )

    fault_svg = svg_noisy_fault()
    ok_svg = svg_verified()
    return {
        "brand": ASSISTANT_NAME,
        "cloud_host": CLOUD_HOST,
        "owner": OWNER_NAME,
        "channels": {"mixed_external": EXEC_ROOM, "internal_dev": DEV_ROOM},
        "presets": presets,
        "matrix": {
            "autonomy": autonomy_modes,
            "brief": brief_modes,
            "tool": tool_modes,
            "spend": spend_modes,
            "policy": policy_modes,
        },
        "artifacts": {
            "governance-noisy-fault.svg": hashlib.sha256(fault_svg).hexdigest(),
            "governance-verified.svg": hashlib.sha256(ok_svg).hexdigest(),
        },
    }


def write_outputs() -> dict:
    snapshot = build_snapshot()
    (ROOT / "governance-noisy-fault.svg").write_bytes(svg_noisy_fault())
    (ROOT / "governance-verified.svg").write_bytes(svg_verified())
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
