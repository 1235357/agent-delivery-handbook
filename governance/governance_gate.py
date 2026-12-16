"""Deterministic Agent Governance & Cost Control Gates for SignalDesk.

All workspace names ("SignalDesk"), cloud host ("CloudEdge Pro"), owner ("Lin"),
and channels ("exec-room" mixed_external and "dev-room" internal_dev) are
synthetic teaching fixtures using Python 3.10+ stdlib only.
"""
from dataclasses import asdict, dataclass
import math

ASSISTANT_NAME = "SignalDesk"
CLOUD_HOST = "CloudEdge Pro"
OWNER_NAME = "Lin"
EXEC_ROOM = "exec-room"
DEV_ROOM = "dev-room"

ROOM_KINDS = frozenset({"mixed_external", "internal_dev"})
SPEAKER_ROLES = frozenset({"owner", "client", "vendor", "engineer", "unknown"})
AUTONOMY_MODES = frozenset({"conservative", "balanced", "aggressive"})
SCOPED_WHITELIST_ROLES = frozenset({"owner", "engineer"})

LOW_SIGNAL_BOILERPLATE_TAGS = frozenset({
    "[Event Notice]",
    "[Routine Status]",
    "[Heartbeat]",
})
_LOW_SIGNAL_TAGS_LOWER = frozenset(tag.lower() for tag in LOW_SIGNAL_BOILERPLATE_TAGS)

DEFAULT_MAX_CHARS = 900
DEFAULT_MAX_CHUNKS = 2
DEFAULT_MAX_RECENT_SENDS = 1
DEFAULT_SOFT_CAP_RATIO = 0.80
IDLE_ATTRIBUTION_HOURS = 24.0
DEFAULT_MAX_FALSE_INTERRUPT_RATE = 0.05
DEFAULT_MIN_REPLAY_N = 20


def _nonempty(value: str, field: str) -> str:
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"Expected non-empty string for {field}")
    return value.strip()


def _strict_bool(value: bool, field: str) -> bool:
    if type(value) is not bool:
        raise TypeError(f"Expected bool for {field}")
    return value


def _strict_int(value: int, field: str, minimum: int | None = None) -> int:
    if type(value) is not int:
        raise ValueError(f"Expected int for {field}")
    if minimum is not None and value < minimum:
        raise ValueError(f"Expected int >= {minimum} for {field}")
    return value


def _strict_number(value: int | float, field: str, minimum: float | None = None) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise TypeError(f"Expected int or float for {field}")
    num = float(value)
    if not math.isfinite(num):
        raise ValueError(f"Expected finite number for {field}")
    if minimum is not None and num < minimum:
        raise ValueError(f"Expected number >= {minimum} for {field}")
    return num


def _strict_rate(value: int | float, field: str) -> float:
    num = _strict_number(value, field, minimum=0.0)
    if num > 1.0:
        raise ValueError(f"Expected rate in [0.0, 1.0] for {field}")
    return num


def _strict_choice(value: str, field: str, allowed: frozenset[str]) -> str:
    clean = _nonempty(value, field).lower()
    if clean not in allowed:
        raise ValueError(f"Unsupported {field}: {value!r}")
    return clean


# ---------------------------------------------------------------------------
# Gate 1: Role-Aware Conservative Autonomy
# ---------------------------------------------------------------------------

@dataclass(frozen=True)
class ReplyTriggerDecision:
    allowed: bool
    status: str
    reply_mode: str
    role_unknown_caution: bool
    room_kind: str
    channel_name: str
    speaker_role: str
    explicit_mention: bool
    named_or_tool_key_hit: bool
    autonomy_mode: str
    reason: str


def evaluate_reply_trigger(
    room_kind: str,
    speaker_role: str,
    explicit_mention: bool,
    named_or_tool_key_hit: bool,
    autonomy_mode: str = "conservative",
    *,
    channel_name: str | None = None,
) -> ReplyTriggerDecision:
    """Gate 1: enforce role-aware conservative autonomy across mixed_external and internal_dev rooms."""
    kind = _strict_choice(room_kind, "room_kind", ROOM_KINDS)
    role = _strict_choice(speaker_role, "speaker_role", SPEAKER_ROLES)
    mention = _strict_bool(explicit_mention, "explicit_mention")
    key_hit = _strict_bool(named_or_tool_key_hit, "named_or_tool_key_hit")
    mode = _strict_choice(autonomy_mode, "autonomy_mode", AUTONOMY_MODES)
    channel = (
        _nonempty(channel_name, "channel_name")
        if channel_name is not None
        else (EXEC_ROOM if kind == "mixed_external" else DEV_ROOM)
    )

    if mention:
        if kind == "mixed_external" and role == "unknown":
            return ReplyTriggerDecision(
                allowed=True,
                status="reply_allowed",
                reply_mode="read_only_safe_reply",
                role_unknown_caution=True,
                room_kind=kind,
                channel_name=channel,
                speaker_role=role,
                explicit_mention=True,
                named_or_tool_key_hit=key_hit,
                autonomy_mode=mode,
                reason="explicit_mention_unknown_role_forced_read_only_caution",
            )
        return ReplyTriggerDecision(
            allowed=True,
            status="reply_allowed",
            reply_mode="full_reply",
            role_unknown_caution=False,
            room_kind=kind,
            channel_name=channel,
            speaker_role=role,
            explicit_mention=True,
            named_or_tool_key_hit=key_hit,
            autonomy_mode=mode,
            reason="explicit_mention_verified",
        )

    if kind == "mixed_external":
        if mode == "aggressive":
            return ReplyTriggerDecision(
                allowed=False,
                status="blocked_aggressive_in_mixed_room",
                reply_mode="none",
                role_unknown_caution=(role == "unknown"),
                room_kind=kind,
                channel_name=channel,
                speaker_role=role,
                explicit_mention=False,
                named_or_tool_key_hit=key_hit,
                autonomy_mode=mode,
                reason="aggressive_unmentioned_autonomy_forbidden_in_mixed_external",
            )
        if mode == "conservative":
            return ReplyTriggerDecision(
                allowed=False,
                status="suppressed_conservative",
                reply_mode="none",
                role_unknown_caution=(role == "unknown"),
                room_kind=kind,
                channel_name=channel,
                speaker_role=role,
                explicit_mention=False,
                named_or_tool_key_hit=key_hit,
                autonomy_mode=mode,
                reason="conservative_mode_requires_explicit_mention_in_mixed_external",
            )
        if key_hit and role in SCOPED_WHITELIST_ROLES:
            return ReplyTriggerDecision(
                allowed=True,
                status="reply_allowed_scoped_whitelist",
                reply_mode="full_reply",
                role_unknown_caution=False,
                room_kind=kind,
                channel_name=channel,
                speaker_role=role,
                explicit_mention=False,
                named_or_tool_key_hit=True,
                autonomy_mode=mode,
                reason="balanced_scoped_whitelist_owner_or_engineer_hit",
            )
        return ReplyTriggerDecision(
            allowed=False,
            status="suppressed_out_of_scope",
            reply_mode="none",
            role_unknown_caution=(role == "unknown"),
            room_kind=kind,
            channel_name=channel,
            speaker_role=role,
            explicit_mention=False,
            named_or_tool_key_hit=key_hit,
            autonomy_mode=mode,
            reason="balanced_mode_blocked_non_whitelist_or_missing_hit",
        )

    if key_hit:
        return ReplyTriggerDecision(
            allowed=True,
            status="reply_allowed_internal",
            reply_mode="full_reply",
            role_unknown_caution=False,
            room_kind=kind,
            channel_name=channel,
            speaker_role=role,
            explicit_mention=False,
            named_or_tool_key_hit=True,
            autonomy_mode=mode,
            reason="internal_dev_named_or_tool_key_hit",
        )

    return ReplyTriggerDecision(
        allowed=False,
        status="suppressed_no_trigger_hit",
        reply_mode="none",
        role_unknown_caution=False,
        room_kind=kind,
        channel_name=channel,
        speaker_role=role,
        explicit_mention=False,
        named_or_tool_key_hit=False,
        autonomy_mode=mode,
        reason="internal_dev_missing_explicit_mention_and_tool_key_hit",
    )


# ---------------------------------------------------------------------------
# Gate 2: Report Anti-Entropy & Burst Suppression
# ---------------------------------------------------------------------------

@dataclass(frozen=True)
class ProactiveBriefDecision:
    allowed: bool
    status: str
    header_tag: str
    body_chars: int
    max_chars: int
    chunk_count: int
    max_chunks: int
    recent_sends_in_window: int
    max_recent_sends: int
    needs_owner_action: bool
    has_who_what_ask: bool
    reason: str


def evaluate_proactive_brief(
    header_tag: str,
    body_chars: int,
    chunk_count: int,
    recent_sends_in_window: int,
    needs_owner_action: bool,
    has_who_what_ask: bool,
    max_chars: int = DEFAULT_MAX_CHARS,
    max_chunks: int = DEFAULT_MAX_CHUNKS,
    max_recent_sends: int = DEFAULT_MAX_RECENT_SENDS,
) -> ProactiveBriefDecision:
    """Gate 2: suppress low-signal boilerplate, non-actionable noise, bloated multi-chunk reports, and bursts."""
    tag = _nonempty(header_tag, "header_tag")
    chars = _strict_int(body_chars, "body_chars", minimum=0)
    chunks = _strict_int(chunk_count, "chunk_count", minimum=0)
    recent = _strict_int(recent_sends_in_window, "recent_sends_in_window", minimum=0)
    action_needed = _strict_bool(needs_owner_action, "needs_owner_action")
    who_what = _strict_bool(has_who_what_ask, "has_who_what_ask")
    char_cap = _strict_int(max_chars, "max_chars", minimum=1)
    chunk_cap = _strict_int(max_chunks, "max_chunks", minimum=1)
    send_cap = _strict_int(max_recent_sends, "max_recent_sends", minimum=1)

    def make(allowed: bool, status: str, reason: str) -> ProactiveBriefDecision:
        return ProactiveBriefDecision(
            allowed=allowed,
            status=status,
            header_tag=tag,
            body_chars=chars,
            max_chars=char_cap,
            chunk_count=chunks,
            max_chunks=chunk_cap,
            recent_sends_in_window=recent,
            max_recent_sends=send_cap,
            needs_owner_action=action_needed,
            has_who_what_ask=who_what,
            reason=reason,
        )

    if tag.lower() in _LOW_SIGNAL_TAGS_LOWER:
        return make(False, "suppressed_low_signal_boilerplate", f"boilerplate_header_tag:{tag}")

    if not who_what or not action_needed:
        return make(False, "suppressed_no_owner_decision_needed", "missing_owner_action_or_who_what_ask")

    if chars > char_cap or chunks > chunk_cap:
        return make(False, "blocked_overlong_brief_compress_first", "exceeds_char_or_chunk_anti_entropy_budget")

    if recent >= send_cap:
        return make(False, "deferred_cooldown_anti_fatigue", "recent_sends_reached_cooldown_window_limit")

    return make(True, "brief_approved_concise", "concise_actionable_who_what_brief_ready")


# ---------------------------------------------------------------------------
# Gate 3: Read-Only vs Write-Tool Receipt Contract
# ---------------------------------------------------------------------------

@dataclass(frozen=True)
class ToolMutationDecision:
    allowed: bool
    mutation_verified: bool
    retry_safe: bool
    requires_state_inspection: bool
    status: str
    tool_name: str
    is_write_tool: bool
    agent_has_write_grant: bool
    execution_attempted: bool
    structured_receipt_present: bool
    observed_target_state: str
    operator_notice: str
    reason: str


def evaluate_tool_mutation(
    tool_name: str,
    is_write_tool: bool,
    agent_has_write_grant: bool,
    execution_attempted: bool,
    structured_receipt_present: bool,
    observed_target_state: str = "uninspected",
) -> ToolMutationDecision:
    """Gate 3: distinguish read-only tools, blocked write grants, unverified write attempts, and receipted writes."""
    tool = _nonempty(tool_name, "tool_name")
    write_tool = _strict_bool(is_write_tool, "is_write_tool")
    write_grant = _strict_bool(agent_has_write_grant, "agent_has_write_grant")
    attempted = _strict_bool(execution_attempted, "execution_attempted")
    receipt = _strict_bool(structured_receipt_present, "structured_receipt_present")
    if observed_target_state is None:
        observed = "uninspected"
    elif isinstance(observed_target_state, str):
        observed = observed_target_state.strip() or "uninspected"
    else:
        raise TypeError("Expected str or None for observed_target_state")

    def make(
        allowed: bool,
        mutation_verified: bool,
        retry_safe: bool,
        requires_inspection: bool,
        status: str,
        notice: str,
        reason: str,
    ) -> ToolMutationDecision:
        return ToolMutationDecision(
            allowed=allowed,
            mutation_verified=mutation_verified,
            retry_safe=retry_safe,
            requires_state_inspection=requires_inspection,
            status=status,
            tool_name=tool,
            is_write_tool=write_tool,
            agent_has_write_grant=write_grant,
            execution_attempted=attempted,
            structured_receipt_present=receipt,
            observed_target_state=observed,
            operator_notice=notice,
            reason=reason,
        )

    if not write_tool:
        return make(
            True,
            False,
            True,
            False,
            "read_only_ok",
            f"Read-only tool {tool} requires no mutation receipt.",
            "read_only_tool_permitted",
        )

    if not write_grant:
        return make(
            False,
            False,
            False,
            False,
            "blocked_read_only_role",
            f"{ASSISTANT_NAME} has a read-only grant and cannot mutate via {tool}; do not pretend to retry.",
            "write_tool_blocked_for_read_only_role",
        )

    if attempted and not receipt:
        return make(
            False,
            False,
            False,
            True,
            "write_outcome_unverified",
            f"Write via {tool} attempted without a structured receipt; inspect observed state ({observed}) and audit log before any retry.",
            "missing_structured_write_receipt_retry_unsafe",
        )

    if receipt and not attempted:
        return make(
            False,
            False,
            False,
            True,
            "write_outcome_unverified",
            f"Write receipt reported for {tool} without an attempted execution; inspect observed state ({observed}) and audit log.",
            "structured_receipt_without_execution_attempted_inconsistent",
        )

    if attempted and receipt:
        return make(
            True,
            True,
            False,
            False,
            "write_receipt_verified",
            f"Write via {tool} verified with structured receipt (target state: {observed}).",
            "structured_write_receipt_confirmed",
        )

    return make(
        True,
        False,
        True,
        False,
        "write_authorized_pending",
        f"Write grant verified for {tool}; awaiting execution and structured receipt.",
        "write_grant_confirmed_not_yet_executed",
    )


# ---------------------------------------------------------------------------
# Gate 4: Cloud Spend Guardrail & Delayed-Metering Fence
# ---------------------------------------------------------------------------

@dataclass(frozen=True)
class SpendGuardrailDecision:
    allowed: bool
    traffic_allowed: bool
    status: str
    cloud_host: str
    hard_cap_usd: float
    soft_cap_usd: float
    fixed_seat_usd: float
    metered_usage_usd: float
    total_projected_usd: float
    metering_lag_minutes: int
    lag_headroom_usd: float
    lag_headroom_pct: float
    project_paused: bool
    manual_resume_confirmed: bool
    last_agent_job_age_hours: float
    agent_attributed: bool
    reason: str


def evaluate_spend_guardrail(
    hard_cap_usd: float,
    soft_cap_usd: float,
    metered_usage_usd: float,
    fixed_seat_usd: float,
    metering_lag_minutes: int,
    project_paused: bool,
    manual_resume_confirmed: bool,
    last_agent_job_age_hours: float,
) -> SpendGuardrailDecision:
    """Gate 4: guard CloudEdge Pro caps against delayed metering, require manual resume, and separate seat spend."""
    hard_cap = _strict_number(hard_cap_usd, "hard_cap_usd")
    soft_cap = _strict_number(soft_cap_usd, "soft_cap_usd", minimum=0.0)
    metered = _strict_number(metered_usage_usd, "metered_usage_usd", minimum=0.0)
    fixed_seat = _strict_number(fixed_seat_usd, "fixed_seat_usd", minimum=0.0)
    lag_mins = _strict_int(metering_lag_minutes, "metering_lag_minutes", minimum=0)
    paused = _strict_bool(project_paused, "project_paused")
    resumed = _strict_bool(manual_resume_confirmed, "manual_resume_confirmed")
    job_age = _strict_number(last_agent_job_age_hours, "last_agent_job_age_hours", minimum=0.0)

    total_projected = round(fixed_seat + metered, 2)
    agent_attributed = job_age <= IDLE_ATTRIBUTION_HOURS

    if hard_cap <= 0.0:
        headroom_usd = 0.0
        headroom_pct = 0.0
    else:
        headroom_usd = round(max(0.0, hard_cap - soft_cap), 2)
        headroom_pct = round(((hard_cap - soft_cap) / hard_cap) * 100.0, 2)

    def make(allowed: bool, status: str, reason: str) -> SpendGuardrailDecision:
        return SpendGuardrailDecision(
            allowed=allowed,
            traffic_allowed=allowed,
            status=status,
            cloud_host=CLOUD_HOST,
            hard_cap_usd=round(hard_cap, 2),
            soft_cap_usd=round(soft_cap, 2),
            fixed_seat_usd=round(fixed_seat, 2),
            metered_usage_usd=round(metered, 2),
            total_projected_usd=total_projected,
            metering_lag_minutes=lag_mins,
            lag_headroom_usd=headroom_usd,
            lag_headroom_pct=headroom_pct,
            project_paused=paused,
            manual_resume_confirmed=resumed,
            last_agent_job_age_hours=round(job_age, 2),
            agent_attributed=agent_attributed,
            reason=reason,
        )

    if hard_cap <= 0.0:
        return make(False, "invalid_hard_cap", "hard_cap_usd_must_be_positive")

    # Compare scaled values with tiny epsilon so exact 80.0% boundaries never fail on binary float rounding.
    if (soft_cap * 100.0) > (hard_cap * (DEFAULT_SOFT_CAP_RATIO * 100.0)) + 1e-9:
        return make(
            False,
            "misconfigured_no_lag_headroom",
            "soft_cap_exceeds_80pct_hard_cap_leaving_insufficient_metering_lag_headroom",
        )

    if paused and not resumed:
        return make(
            False,
            "paused_requires_manual_resume",
            "project_paused_raising_cap_alone_does_not_resume_traffic",
        )

    if metered >= soft_cap:
        return make(
            False,
            "soft_cap_triggered_throttle",
            "metered_usage_reached_soft_cap_throttle_fence",
        )

    return make(True, "spend_healthy", "cap_headroom_and_metering_fence_healthy")


# ---------------------------------------------------------------------------
# Gate 5: Replay-Gated RSI Policy Update
# ---------------------------------------------------------------------------

@dataclass(frozen=True)
class PolicyUpdateDecision:
    promoted: bool
    allowed: bool
    status: str
    replay_messages_n: int
    min_replay_n: int
    false_interrupts: int
    false_interrupt_rate: float
    max_false_interrupt_rate: float
    missed_direct_mentions: int
    operator_signoff_ref: str | None
    reason: str


def evaluate_policy_update(
    replay_messages_n: int,
    false_interrupts: int,
    missed_direct_mentions: int,
    operator_signoff_ref: str | None,
    max_false_interrupt_rate: float = DEFAULT_MAX_FALSE_INTERRUPT_RATE,
    min_replay_n: int = DEFAULT_MIN_REPLAY_N,
) -> PolicyUpdateDecision:
    """Gate 5: block RSI policy promotion without sufficient replay window, zero missed mentions, low fatigue, and signoff."""
    replay_n = _strict_int(replay_messages_n, "replay_messages_n")
    false_n = _strict_int(false_interrupts, "false_interrupts", minimum=0)
    missed_n = _strict_int(missed_direct_mentions, "missed_direct_mentions", minimum=0)
    max_rate = _strict_rate(max_false_interrupt_rate, "max_false_interrupt_rate")
    min_n = _strict_int(min_replay_n, "min_replay_n", minimum=1)

    if operator_signoff_ref is None:
        clean_signoff = None
    elif isinstance(operator_signoff_ref, str):
        stripped = operator_signoff_ref.strip()
        clean_signoff = stripped if stripped else None
    else:
        raise TypeError("Expected str or None for operator_signoff_ref")

    if replay_n > 0 and false_n > replay_n:
        raise ValueError("false_interrupts cannot exceed replay_messages_n")

    raw_rate = (false_n / replay_n) if replay_n > 0 else 0.0
    rounded_rate = round(raw_rate, 6)

    def make(promoted: bool, status: str, reason: str) -> PolicyUpdateDecision:
        return PolicyUpdateDecision(
            promoted=promoted,
            allowed=promoted,
            status=status,
            replay_messages_n=replay_n,
            min_replay_n=min_n,
            false_interrupts=false_n,
            false_interrupt_rate=rounded_rate,
            max_false_interrupt_rate=max_rate,
            missed_direct_mentions=missed_n,
            operator_signoff_ref=clean_signoff,
            reason=reason,
        )

    if replay_n < min_n:
        return make(
            False,
            "hold_insufficient_replay_window",
            f"replay_messages_n_{replay_n}_below_min_{min_n}",
        )

    if missed_n > 0:
        return make(
            False,
            "rejected_missed_direct_mention",
            f"missed_{missed_n}_direct_mentions_during_replay",
        )

    if raw_rate > max_rate + 1e-12:
        rate_str = f"{raw_rate:.6f}" if abs(raw_rate - max_rate) < 1e-3 else f"{raw_rate:.4f}"
        cap_str = f"{max_rate:.6f}" if abs(raw_rate - max_rate) < 1e-3 else f"{max_rate:.4f}"
        return make(
            False,
            "rejected_alert_fatigue_regression",
            f"false_interrupt_rate_{rate_str}_exceeds_{cap_str}",
        )

    if clean_signoff is None:
        return make(
            False,
            "blocked_requires_operator_signoff",
            "missing_operator_signoff_ref",
        )

    return make(
        True,
        "policy_promoted",
        f"replay_n{replay_n}_zero_missed_and_signoff_verified",
    )


def decision_dict(decision) -> dict:
    """Serialize any governance gate dataclass into JSON-friendly primitives."""
    return asdict(decision)
