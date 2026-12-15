"""Deterministic Computer-Use Agent (CUA) delivery gates for DeskRelay.

All workspace names, channels ("ops-desk" primary and "ops-backup" fallback),
sender ("RelayBot"), operator ("Mina"), and UI geometry fixtures are synthetic
teaching data using Python 3.10+ stdlib and sqlite3 only.
"""
from contextlib import contextmanager
from dataclasses import asdict, dataclass
import hashlib
from pathlib import Path
import sqlite3
from typing import Sequence

BRIDGE_NAME = "DeskRelay"
PRIMARY_CHANNEL = "ops-desk"
FALLBACK_CHANNEL = "ops-backup"
BOT_SENDER = "RelayBot"
OPERATOR_NAME = "Mina"

DEFAULT_FRAME_Y = 0
HEADER_CLIP_OFFSET = 90
BUGGY_CLIP_MIN_HEIGHT = 40
DEFAULT_INPUT_Y = 640
TAIL_EVIDENCE_CHARS = 300
DEFAULT_HANDOFF_MAX_BYTES = 1200
DEFAULT_MAX_STEPS = 12

HIGH_IMPACT_ACTIONS = frozenset({
    "external_publish",
    "billing_change",
    "credential_grant",
    "bulk_send",
})

OUTBOX_STATES = frozenset({
    "pending",
    "sending",
    "sent",
    "unknown",
    "paused",
    "failed",
})


def _nonempty(value: str, field: str) -> str:
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"Expected non-empty string for {field}")
    return value.strip()


def _strict_int(value: int, field: str, minimum: int | None = None) -> int:
    if type(value) is not int:
        raise ValueError(f"Expected int for {field}")
    if minimum is not None and value < minimum:
        raise ValueError(f"Expected int >= {minimum} for {field}")
    return value


def _strict_bool(value: bool, field: str) -> bool:
    if type(value) is not bool:
        raise TypeError(f"Expected bool for {field}")
    return value


def _normalize_text(text: str) -> str:
    if not isinstance(text, str):
        raise TypeError("Expected str for text")
    return " ".join(text.split())


def compute_message_hash(text: str, *, sender: str = BOT_SENDER, channel: str = PRIMARY_CHANNEL) -> str:
    """Compute a stable SHA-256 hash for self-echo loop detection."""
    clean_sender = _nonempty(sender, "sender").lower()
    clean_channel = _nonempty(channel, "channel").lower()
    normalized = _normalize_text(text)
    payload = f"{clean_channel}\n{clean_sender}\n{normalized}".encode("utf-8")
    return hashlib.sha256(payload).hexdigest()


# ---------------------------------------------------------------------------
# Gate 1: Accessibility Viewport & Tail-Evidence Parser
# ---------------------------------------------------------------------------

@dataclass(frozen=True)
class BubbleNode:
    bubble_id: str
    sender: str
    text: str
    y: int
    h: int
    collapsed: bool = False

    def __post_init__(self) -> None:
        _nonempty(self.bubble_id, "bubble_id")
        _nonempty(self.sender, "sender")
        if not isinstance(self.text, str):
            raise TypeError("Expected str for text")
        _strict_int(self.y, "y")
        _strict_int(self.h, "h", minimum=0)
        _strict_bool(self.collapsed, "collapsed")


@dataclass(frozen=True)
class ParsedViewport:
    filter_mode: str
    frame_y: int
    top_clip_y: int
    input_y: int
    visible_bubbles: tuple[BubbleNode, ...]
    delta_bubbles: tuple[BubbleNode, ...]
    dropped_top_clipped_ids: tuple[str, ...]
    visible_count: int
    delta_count: int
    last_text: str


def _is_visible_fixed(bubble: BubbleNode, top_clip_y: int, input_y: int) -> bool:
    if bubble.h <= 0:
        return False
    if bubble.y + bubble.h <= top_clip_y:
        return False
    if bubble.y > input_y - 2:
        return False
    return True


def _is_visible_buggy_top_clip(bubble: BubbleNode, top_clip_y: int, input_y: int) -> bool:
    if bubble.h <= 0:
        return False
    if bubble.y + min(bubble.h, BUGGY_CLIP_MIN_HEIGHT) < top_clip_y:
        return False
    if bubble.y > input_y - 2:
        return False
    return True


def parse_visible_bubbles(
    bubbles: Sequence[BubbleNode],
    *,
    frame_y: int = DEFAULT_FRAME_Y,
    input_y: int = DEFAULT_INPUT_Y,
    before_ids: Sequence[str] | set[str] | None = None,
    filter_mode: str = "fixed",
) -> ParsedViewport:
    """Gate 1a: filter accessibility bubbles by viewport geometry and before_ids delta."""
    fy = _strict_int(frame_y, "frame_y")
    iy = _strict_int(input_y, "input_y")
    top_clip_y = fy + HEADER_CLIP_OFFSET
    if iy - 2 <= top_clip_y:
        raise ValueError("input_y - 2 must exceed frame_y + 90")
    if filter_mode not in ("fixed", "buggy_top_clip"):
        raise ValueError(f"Unsupported filter_mode: {filter_mode!r}")

    seen_before = frozenset(before_ids) if before_ids is not None else frozenset()
    visible: list[BubbleNode] = []
    dropped_buggy: list[str] = []

    for node in bubbles:
        if type(node) is not BubbleNode:
            raise TypeError("Expected BubbleNode elements")
        fixed_ok = _is_visible_fixed(node, top_clip_y, iy)
        if filter_mode == "fixed":
            if fixed_ok:
                visible.append(node)
        else:
            buggy_ok = _is_visible_buggy_top_clip(node, top_clip_y, iy)
            if buggy_ok:
                visible.append(node)
            elif fixed_ok:
                dropped_buggy.append(node.bubble_id)

    delta = [b for b in visible if b.bubble_id not in seen_before]
    last_text = visible[-1].text if visible else ""
    return ParsedViewport(
        filter_mode=filter_mode,
        frame_y=fy,
        top_clip_y=top_clip_y,
        input_y=iy,
        visible_bubbles=tuple(visible),
        delta_bubbles=tuple(delta),
        dropped_top_clipped_ids=tuple(dropped_buggy),
        visible_count=len(visible),
        delta_count=len(delta),
        last_text=last_text,
    )


@dataclass(frozen=True)
class UiReceiptDecision:
    verified: bool
    status: str
    filter_mode: str
    matched_bubble_id: str | None
    match_kind: str
    visible_ids: tuple[str, ...]
    delta_ids: tuple[str, ...]
    dropped_top_clipped_ids: tuple[str, ...]
    tail_evidence: str
    reason: str


def _match_bubble_text(bubble: BubbleNode, expected_text: str) -> str | None:
    expected = expected_text.strip()
    observed = bubble.text.strip()
    if observed == expected:
        return "exact"

    has_more_marker = observed.endswith("...More") or observed.endswith("…More")
    if bubble.collapsed or has_more_marker:
        prefix = observed
        for suffix in ("...More", "…More"):
            if prefix.endswith(suffix):
                prefix = prefix[: -len(suffix)]
                break
        if bubble.collapsed and prefix.endswith("..."):
            prefix = prefix[:-3]
        prefix = prefix.rstrip()
        min_prefix = min(12, len(expected))
        if len(prefix) >= min_prefix and expected.startswith(prefix):
            return "collapsed_prefix"
    return None


def verify_ui_receipt(
    bubbles: Sequence[BubbleNode],
    *,
    expected_text: str,
    expected_sender: str | None = BOT_SENDER,
    before_ids: Sequence[str] | set[str] | None = None,
    frame_y: int = DEFAULT_FRAME_Y,
    input_y: int = DEFAULT_INPUT_Y,
    timed_out: bool = False,
    filter_mode: str = "fixed",
) -> UiReceiptDecision:
    """Gate 1b: verify UI delivery receipt using fixed visibility, delta IDs, ...More prefix, and last[-300:] tail."""
    exp_text = _nonempty(expected_text, "expected_text")
    _strict_bool(timed_out, "timed_out")
    if expected_sender is not None:
        exp_sender = _nonempty(expected_sender, "expected_sender").lower()
    else:
        exp_sender = None

    parsed = parse_visible_bubbles(
        bubbles,
        frame_y=frame_y,
        input_y=input_y,
        before_ids=before_ids,
        filter_mode=filter_mode,
    )
    tail_evidence = parsed.last_text[-TAIL_EVIDENCE_CHARS:] if parsed.last_text else ""

    for node in reversed(parsed.delta_bubbles):
        if exp_sender is not None and node.sender.strip().lower() != exp_sender:
            continue
        match_kind = _match_bubble_text(node, exp_text)
        if match_kind is not None:
            status = "verified_exact" if match_kind == "exact" else "verified_collapsed_prefix"
            return UiReceiptDecision(
                verified=True,
                status=status,
                filter_mode=filter_mode,
                matched_bubble_id=node.bubble_id,
                match_kind=match_kind,
                visible_ids=tuple(b.bubble_id for b in parsed.visible_bubbles),
                delta_ids=tuple(b.bubble_id for b in parsed.delta_bubbles),
                dropped_top_clipped_ids=parsed.dropped_top_clipped_ids,
                tail_evidence=tail_evidence,
                reason=f"receipt_matched_{match_kind}",
            )

    if filter_mode == "buggy_top_clip" and parsed.dropped_top_clipped_ids:
        status = "dropped_by_top_clip_bug"
        reason = "tall_top_clipped_bubble_dropped_by_y_plus_min_h_40"
    elif timed_out:
        status = "timeout_receipt_unverified"
        reason = "timeout_returning_tail_evidence_last_300"
    else:
        status = "not_found_visible"
        reason = "no_matching_delta_bubble_visible"

    return UiReceiptDecision(
        verified=False,
        status=status,
        filter_mode=filter_mode,
        matched_bubble_id=None,
        match_kind="none",
        visible_ids=tuple(b.bubble_id for b in parsed.visible_bubbles),
        delta_ids=tuple(b.bubble_id for b in parsed.delta_bubbles),
        dropped_top_clipped_ids=parsed.dropped_top_clipped_ids,
        tail_evidence=tail_evidence,
        reason=reason,
    )


# ---------------------------------------------------------------------------
# Gate 2: Window/Modal Guard & Dispatch Policy
# ---------------------------------------------------------------------------

@dataclass(frozen=True)
class UiDispatchContext:
    target_channel: str = PRIMARY_CHANNEL
    fallback_channel: str = FALLBACK_CHANNEL
    window_found: bool = True
    target_channel_reachable: bool = True
    overlay_present: bool = False
    dismiss_method: str = "neutral_titlebar_click"
    titlebar_xy: tuple[int, int] = (240, 18)
    manual_control_active: bool = False
    composer_not_empty: bool = False
    receipt_unknown: bool = False
    allow_fallback: bool = True

    def __post_init__(self) -> None:
        _nonempty(self.target_channel, "target_channel")
        _nonempty(self.fallback_channel, "fallback_channel")
        _strict_bool(self.window_found, "window_found")
        _strict_bool(self.target_channel_reachable, "target_channel_reachable")
        _strict_bool(self.overlay_present, "overlay_present")
        _nonempty(self.dismiss_method, "dismiss_method")
        if (
            type(self.titlebar_xy) is not tuple
            or len(self.titlebar_xy) != 2
            or type(self.titlebar_xy[0]) is not int
            or type(self.titlebar_xy[1]) is not int
            or self.titlebar_xy[0] < 0
            or self.titlebar_xy[1] < 0
        ):
            raise ValueError("titlebar_xy must be a (x>=0, y>=0) int tuple")
        _strict_bool(self.manual_control_active, "manual_control_active")
        _strict_bool(self.composer_not_empty, "composer_not_empty")
        _strict_bool(self.receipt_unknown, "receipt_unknown")
        _strict_bool(self.allow_fallback, "allow_fallback")


@dataclass(frozen=True)
class UiDispatchDecision:
    allowed: bool
    status: str
    action: str
    effective_channel: str | None
    dismiss_action: str
    fallback_used: bool
    queue_durable: bool
    paused_for_operator: bool
    hazard: str | None
    reason: str


def plan_ui_dispatch(ctx: UiDispatchContext) -> UiDispatchDecision:
    """Gate 2: guard DeskRelay modal dismissal, operator takeover, fallback, and unknown receipts."""
    if type(ctx) is not UiDispatchContext:
        raise TypeError("Expected a UiDispatchContext")

    if ctx.receipt_unknown:
        return UiDispatchDecision(
            allowed=False,
            status="blocked_receipt_unknown",
            action="halt_reconcile_receipt",
            effective_channel=None,
            dismiss_action="none",
            fallback_used=False,
            queue_durable=False,
            paused_for_operator=False,
            hazard="duplicate_send_hazard",
            reason="receipt_unknown_fails_closed_without_blind_retry",
        )

    if ctx.manual_control_active or ctx.composer_not_empty:
        status = "paused_manual_control" if ctx.manual_control_active else "paused_composer_not_empty"
        reason = (
            "manual_control_and_composer_draft_pause_no_fallback"
            if (ctx.manual_control_active and ctx.composer_not_empty)
            else (
                "manual_control_active_pause_no_fallback"
                if ctx.manual_control_active
                else "composer_not_empty_pause_no_fallback"
            )
        )
        return UiDispatchDecision(
            allowed=False,
            status=status,
            action="pause_manual_session",
            effective_channel=None,
            dismiss_action="none",
            fallback_used=False,
            queue_durable=True,
            paused_for_operator=True,
            hazard="operator_session_collision",
            reason=reason,
        )

    dismiss_action = "none"
    if ctx.overlay_present:
        method = ctx.dismiss_method.strip().lower()
        if method in ("escape", "escape_key", "esc"):
            return UiDispatchDecision(
                allowed=False,
                status="blocked_escape_hazard",
                action="reject_escape_dismiss",
                effective_channel=None,
                dismiss_action="rejected_escape_key",
                fallback_used=False,
                queue_durable=False,
                paused_for_operator=False,
                hazard="withdraw_to_tray_hazard",
                reason="escape_keystroke_rejected_use_neutral_titlebar_click",
            )
        if method != "neutral_titlebar_click":
            return UiDispatchDecision(
                allowed=False,
                status="blocked_overlay_unhandled",
                action="require_titlebar_click",
                effective_channel=None,
                dismiss_action="none",
                fallback_used=False,
                queue_durable=False,
                paused_for_operator=False,
                hazard="overlay_blocking_target",
                reason="overlay_requires_neutral_titlebar_click",
            )
        dismiss_action = f"neutral_titlebar_click({ctx.titlebar_xy[0]},{ctx.titlebar_xy[1]})"

    if not ctx.window_found:
        return UiDispatchDecision(
            allowed=False,
            status="queued_window_lost",
            action="queue_durable",
            effective_channel=None,
            dismiss_action="none",
            fallback_used=False,
            queue_durable=True,
            paused_for_operator=False,
            hazard="window_lost",
            reason="deskrelay_window_lost_queued_durably",
        )

    if not ctx.target_channel_reachable:
        if ctx.allow_fallback:
            return UiDispatchDecision(
                allowed=True,
                status="fallback_ops_backup",
                action="dispatch_fallback",
                effective_channel=ctx.fallback_channel,
                dismiss_action=dismiss_action,
                fallback_used=True,
                queue_durable=False,
                paused_for_operator=False,
                hazard="primary_channel_unreachable",
                reason="ops_desk_unreachable_fallback_to_ops_backup",
            )
        return UiDispatchDecision(
            allowed=False,
            status="queued_channel_unreachable",
            action="queue_durable",
            effective_channel=None,
            dismiss_action=dismiss_action,
            fallback_used=False,
            queue_durable=True,
            paused_for_operator=False,
            hazard="primary_channel_unreachable",
            reason="ops_desk_unreachable_queued_durably",
        )

    return UiDispatchDecision(
        allowed=True,
        status="ready_overlay_dismissed" if ctx.overlay_present else "ready_primary_dispatch",
        action="dismiss_and_dispatch" if ctx.overlay_present else "dispatch_primary",
        effective_channel=ctx.target_channel,
        dismiss_action=dismiss_action,
        fallback_used=False,
        queue_durable=False,
        paused_for_operator=False,
        hazard=None,
        reason="titlebar_overlay_cleared_primary_dispatch" if ctx.overlay_present else "primary_ops_desk_ready",
    )


# ---------------------------------------------------------------------------
# Gate 3: SQLite Outbox & Self-Echo Loop Prevention
# ---------------------------------------------------------------------------

@dataclass(frozen=True)
class SelfEchoDecision:
    is_echo: bool
    observed_hash: str
    matched_hash: str | None
    reason: str


def evaluate_self_echo(
    observed_sender: str,
    observed_text: str,
    *,
    known_hashes: Sequence[str] | set[str] | frozenset[str] = (),
    known_normalized_texts: Sequence[str] = (),
    bot_sender: str = BOT_SENDER,
    channel: str = PRIMARY_CHANNEL,
) -> SelfEchoDecision:
    """Evaluate whether an observed bubble is DeskRelay's own rendered echo."""
    sender_clean = _nonempty(observed_sender, "observed_sender")
    bot_clean = _nonempty(bot_sender, "bot_sender")
    obs_hash = compute_message_hash(observed_text, sender=sender_clean, channel=channel)

    if sender_clean.lower() != bot_clean.lower():
        return SelfEchoDecision(
            is_echo=False,
            observed_hash=obs_hash,
            matched_hash=None,
            reason="sender_is_not_relaybot",
        )

    hash_set = frozenset(known_hashes)
    if obs_hash in hash_set:
        return SelfEchoDecision(
            is_echo=True,
            observed_hash=obs_hash,
            matched_hash=obs_hash,
            reason="matched_self_echo_sha256",
        )

    obs_stripped = observed_text.strip()
    if obs_stripped.endswith("...More") or obs_stripped.endswith("…More"):
        prefix = obs_stripped.removesuffix("...More").removesuffix("…More").rstrip()
        norm_prefix = _normalize_text(prefix)
        if len(norm_prefix) >= 12:
            for full_norm in known_normalized_texts:
                if full_norm.startswith(norm_prefix):
                    matched = compute_message_hash(full_norm, sender=bot_clean, channel=channel)
                    return SelfEchoDecision(
                        is_echo=True,
                        observed_hash=obs_hash,
                        matched_hash=matched,
                        reason="matched_collapsed_self_echo_prefix",
                    )

    return SelfEchoDecision(
        is_echo=False,
        observed_hash=obs_hash,
        matched_hash=None,
        reason="no_known_outbox_hash_match",
    )


def is_self_echo(
    observed_sender: str,
    observed_text: str,
    *,
    known_hashes: Sequence[str] | set[str] | frozenset[str] = (),
    known_normalized_texts: Sequence[str] = (),
    bot_sender: str = BOT_SENDER,
    channel: str = PRIMARY_CHANNEL,
) -> bool:
    """Boolean hash-based self-echo guard preventing infinite RelayBot re-read loops."""
    return evaluate_self_echo(
        observed_sender,
        observed_text,
        known_hashes=known_hashes,
        known_normalized_texts=known_normalized_texts,
        bot_sender=bot_sender,
        channel=channel,
    ).is_echo


@dataclass(frozen=True)
class OutboxEnqueueResult:
    request_id: str
    created: bool
    deduplicated: bool
    state: str
    channel: str
    echo_hash: str
    reason: str


@dataclass(frozen=True)
class OutboxTransitionResult:
    request_id: str
    allowed: bool
    state: str
    attempt_count: int
    backoff_seconds: int
    next_retry_ts: int
    echo_hash: str
    reason: str


class CuaOutboxStore:
    """Gate 3: WAL SQLite transactional outbox with idempotency, backoff, unknown recovery, and echo hashes."""

    def __init__(self, db_path: str | Path = ":memory:") -> None:
        self.db_path = str(db_path)
        self.db = sqlite3.connect(self.db_path, isolation_level=None, timeout=10)
        self.db.row_factory = sqlite3.Row
        self.journal_mode = self._init_schema()

    def _init_schema(self) -> str:
        row = self.db.execute("PRAGMA journal_mode=WAL").fetchone()
        mode = str(row[0]).lower() if row is not None else "unknown"
        self.db.executescript(
            """
            PRAGMA foreign_keys=ON;
            PRAGMA synchronous=NORMAL;
            CREATE TABLE IF NOT EXISTS cua_outbox(
                request_id TEXT PRIMARY KEY,
                channel TEXT NOT NULL,
                sender TEXT NOT NULL,
                payload_text TEXT NOT NULL,
                normalized_text TEXT NOT NULL,
                echo_hash TEXT NOT NULL,
                state TEXT NOT NULL,
                attempt_count INTEGER NOT NULL DEFAULT 0,
                backoff_seconds INTEGER NOT NULL DEFAULT 0,
                next_retry_ts INTEGER NOT NULL DEFAULT 0,
                last_error TEXT NOT NULL DEFAULT '',
                receipt_id TEXT,
                created_ts INTEGER NOT NULL,
                updated_ts INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS cua_outbox_events(
                event_id INTEGER PRIMARY KEY AUTOINCREMENT,
                request_id TEXT NOT NULL,
                from_state TEXT,
                to_state TEXT NOT NULL,
                detail TEXT NOT NULL,
                ts INTEGER NOT NULL,
                FOREIGN KEY(request_id) REFERENCES cua_outbox(request_id)
            );
            """
        )
        return mode

    def close(self) -> None:
        self.db.close()

    def __enter__(self) -> "CuaOutboxStore":
        return self

    def __exit__(self, *_exc) -> None:
        self.close()

    @contextmanager
    def _write(self):
        self.db.execute("BEGIN IMMEDIATE")
        try:
            yield
            self.db.commit()
        except BaseException:
            self.db.rollback()
            raise

    def get_record(self, request_id: str) -> dict | None:
        row = self.db.execute("SELECT * FROM cua_outbox WHERE request_id=?", (request_id,)).fetchone()
        return dict(row) if row is not None else None

    def known_echo_hashes(self, *, channel: str | None = None) -> frozenset[str]:
        if channel is None:
            rows = self.db.execute("SELECT echo_hash FROM cua_outbox").fetchall()
        else:
            clean_channel = _nonempty(channel, "channel").lower()
            rows = self.db.execute("SELECT echo_hash FROM cua_outbox WHERE LOWER(channel)=?", (clean_channel,)).fetchall()
        return frozenset(row[0] for row in rows)

    def check_self_echo(
        self,
        observed_sender: str,
        observed_text: str,
        *,
        channel: str = PRIMARY_CHANNEL,
        bot_sender: str = BOT_SENDER,
    ) -> SelfEchoDecision:
        clean_channel = _nonempty(channel, "channel").lower()
        rows = self.db.execute(
            "SELECT echo_hash, normalized_text FROM cua_outbox WHERE LOWER(channel)=?",
            (clean_channel,),
        ).fetchall()
        return evaluate_self_echo(
            observed_sender,
            observed_text,
            known_hashes=[r[0] for r in rows],
            known_normalized_texts=[r[1] for r in rows],
            bot_sender=bot_sender,
            channel=clean_channel,
        )

    def enqueue(
        self,
        *,
        request_id: str,
        payload_text: str,
        channel: str = PRIMARY_CHANNEL,
        sender: str = BOT_SENDER,
        now_ts: int = 0,
    ) -> OutboxEnqueueResult:
        req_id = _nonempty(request_id, "request_id")
        clean_payload = _nonempty(payload_text, "payload_text")
        clean_channel = _nonempty(channel, "channel").lower()
        clean_sender = _nonempty(sender, "sender")
        ts = _strict_int(now_ts, "now_ts", minimum=0)
        norm = _normalize_text(clean_payload)
        echo_hash = compute_message_hash(clean_payload, sender=clean_sender, channel=clean_channel)

        with self._write():
            existing = self.db.execute("SELECT * FROM cua_outbox WHERE request_id=?", (req_id,)).fetchone()
            if existing is not None:
                if existing["echo_hash"] != echo_hash or existing["channel"] != clean_channel:
                    raise ValueError(f"Idempotency payload conflict for request_id={req_id!r}")
                return OutboxEnqueueResult(
                    request_id=req_id,
                    created=False,
                    deduplicated=True,
                    state=existing["state"],
                    channel=existing["channel"],
                    echo_hash=existing["echo_hash"],
                    reason=f"idempotent_duplicate_in_state_{existing['state']}",
                )

            self.db.execute(
                "INSERT INTO cua_outbox("
                "request_id, channel, sender, payload_text, normalized_text, echo_hash, state, "
                "attempt_count, backoff_seconds, next_retry_ts, last_error, receipt_id, created_ts, updated_ts"
                ") VALUES (?, ?, ?, ?, ?, ?, 'pending', 0, 0, ?, '', NULL, ?, ?)",
                (req_id, clean_channel, clean_sender, clean_payload, norm, echo_hash, ts, ts, ts),
            )
            self.db.execute(
                "INSERT INTO cua_outbox_events(request_id, from_state, to_state, detail, ts) VALUES (?, NULL, 'pending', ?, ?)",
                (req_id, "enqueued", ts),
            )

        return OutboxEnqueueResult(
            request_id=req_id,
            created=True,
            deduplicated=False,
            state="pending",
            channel=clean_channel,
            echo_hash=echo_hash,
            reason="enqueued_pending",
        )

    def claim_for_send(self, request_id: str, *, now_ts: int = 0) -> OutboxTransitionResult:
        req_id = _nonempty(request_id, "request_id")
        ts = _strict_int(now_ts, "now_ts", minimum=0)

        with self._write():
            row = self.db.execute("SELECT * FROM cua_outbox WHERE request_id=?", (req_id,)).fetchone()
            if row is None:
                raise KeyError(f"Unknown request_id: {req_id}")
            st = row["state"]
            if st == "unknown":
                return OutboxTransitionResult(
                    req_id, False, st, row["attempt_count"], row["backoff_seconds"],
                    row["next_retry_ts"], row["echo_hash"], "blocked_unknown_recovery_required",
                )
            if st == "sent":
                return OutboxTransitionResult(
                    req_id, False, st, row["attempt_count"], row["backoff_seconds"],
                    row["next_retry_ts"], row["echo_hash"], "already_sent_idempotent",
                )
            if st in ("sending", "paused", "failed"):
                return OutboxTransitionResult(
                    req_id, False, st, row["attempt_count"], row["backoff_seconds"],
                    row["next_retry_ts"], row["echo_hash"], f"blocked_state_{st}",
                )
            if ts < row["next_retry_ts"]:
                return OutboxTransitionResult(
                    req_id, False, st, row["attempt_count"], row["backoff_seconds"],
                    row["next_retry_ts"], row["echo_hash"], "backoff_window_active",
                )

            next_attempt = int(row["attempt_count"]) + 1
            self.db.execute(
                "UPDATE cua_outbox SET state='sending', attempt_count=?, updated_ts=? WHERE request_id=?",
                (next_attempt, ts, req_id),
            )
            self.db.execute(
                "INSERT INTO cua_outbox_events(request_id, from_state, to_state, detail, ts) VALUES (?, 'pending', 'sending', ?, ?)",
                (req_id, f"attempt_{next_attempt}", ts),
            )

        return OutboxTransitionResult(
            req_id, True, "sending", next_attempt, row["backoff_seconds"],
            row["next_retry_ts"], row["echo_hash"], "claimed_for_send",
        )

    def mark_sent(self, request_id: str, *, receipt_id: str, now_ts: int = 1) -> OutboxTransitionResult:
        req_id = _nonempty(request_id, "request_id")
        clean_receipt = _nonempty(receipt_id, "receipt_id")
        ts = _strict_int(now_ts, "now_ts", minimum=0)

        with self._write():
            row = self.db.execute("SELECT * FROM cua_outbox WHERE request_id=?", (req_id,)).fetchone()
            if row is None:
                raise KeyError(f"Unknown request_id: {req_id}")
            if row["state"] != "sending":
                raise ValueError(f"Cannot mark_sent from state {row['state']!r}")
            self.db.execute(
                "UPDATE cua_outbox SET state='sent', receipt_id=?, last_error='', updated_ts=? WHERE request_id=?",
                (clean_receipt, ts, req_id),
            )
            self.db.execute(
                "INSERT INTO cua_outbox_events(request_id, from_state, to_state, detail, ts) VALUES (?, 'sending', 'sent', ?, ?)",
                (req_id, clean_receipt, ts),
            )
            return OutboxTransitionResult(
                req_id, True, "sent", row["attempt_count"], row["backoff_seconds"],
                row["next_retry_ts"], row["echo_hash"], "sent_verified",
            )

    def mark_unknown(self, request_id: str, *, reason: str = "receipt_unknown", now_ts: int = 1) -> OutboxTransitionResult:
        req_id = _nonempty(request_id, "request_id")
        clean_reason = _nonempty(reason, "reason")
        ts = _strict_int(now_ts, "now_ts", minimum=0)

        with self._write():
            row = self.db.execute("SELECT * FROM cua_outbox WHERE request_id=?", (req_id,)).fetchone()
            if row is None:
                raise KeyError(f"Unknown request_id: {req_id}")
            if row["state"] != "sending":
                raise ValueError(f"Cannot mark_unknown from state {row['state']!r}")
            self.db.execute(
                "UPDATE cua_outbox SET state='unknown', last_error=?, updated_ts=? WHERE request_id=?",
                (clean_reason, ts, req_id),
            )
            self.db.execute(
                "INSERT INTO cua_outbox_events(request_id, from_state, to_state, detail, ts) VALUES (?, 'sending', 'unknown', ?, ?)",
                (req_id, clean_reason, ts),
            )
            return OutboxTransitionResult(
                req_id, False, "unknown", row["attempt_count"], row["backoff_seconds"],
                row["next_retry_ts"], row["echo_hash"], "marked_unknown_fail_closed",
            )

    def mark_paused(self, request_id: str, *, reason: str = "manual_control_active", now_ts: int = 1) -> OutboxTransitionResult:
        req_id = _nonempty(request_id, "request_id")
        clean_reason = _nonempty(reason, "reason")
        ts = _strict_int(now_ts, "now_ts", minimum=0)

        with self._write():
            row = self.db.execute("SELECT * FROM cua_outbox WHERE request_id=?", (req_id,)).fetchone()
            if row is None:
                raise KeyError(f"Unknown request_id: {req_id}")
            st = row["state"]
            if st not in ("pending", "sending"):
                raise ValueError(f"Cannot mark_paused from state {st!r}")
            self.db.execute(
                "UPDATE cua_outbox SET state='paused', last_error=?, updated_ts=? WHERE request_id=?",
                (clean_reason, ts, req_id),
            )
            self.db.execute(
                "INSERT INTO cua_outbox_events(request_id, from_state, to_state, detail, ts) VALUES (?, ?, 'paused', ?, ?)",
                (req_id, st, clean_reason, ts),
            )
            return OutboxTransitionResult(
                req_id, False, "paused", row["attempt_count"], row["backoff_seconds"],
                row["next_retry_ts"], row["echo_hash"], clean_reason,
            )

    def resume_paused(self, request_id: str, *, now_ts: int = 2) -> OutboxTransitionResult:
        req_id = _nonempty(request_id, "request_id")
        ts = _strict_int(now_ts, "now_ts", minimum=0)

        with self._write():
            row = self.db.execute("SELECT * FROM cua_outbox WHERE request_id=?", (req_id,)).fetchone()
            if row is None:
                raise KeyError(f"Unknown request_id: {req_id}")
            if row["state"] != "paused":
                raise ValueError(f"Cannot resume_paused from state {row['state']!r}")
            self.db.execute(
                "UPDATE cua_outbox SET state='pending', next_retry_ts=?, updated_ts=? WHERE request_id=?",
                (ts, ts, req_id),
            )
            self.db.execute(
                "INSERT INTO cua_outbox_events(request_id, from_state, to_state, detail, ts) VALUES (?, 'paused', 'pending', 'operator_resumed', ?)",
                (req_id, ts),
            )
            return OutboxTransitionResult(
                req_id, True, "pending", row["attempt_count"], row["backoff_seconds"],
                ts, row["echo_hash"], "resumed_to_pending",
            )

    def _apply_backoff_in_tx(
        self,
        row: sqlite3.Row,
        req_id: str,
        *,
        error: str,
        ts: int,
        base_backoff: int,
        max_backoff: int,
        max_attempts: int,
    ) -> OutboxTransitionResult:
        st = row["state"]
        attempts = max(1, int(row["attempt_count"]))
        if attempts >= max_attempts:
            self.db.execute(
                "UPDATE cua_outbox SET state='failed', last_error=?, updated_ts=? WHERE request_id=?",
                (error, ts, req_id),
            )
            self.db.execute(
                "INSERT INTO cua_outbox_events(request_id, from_state, to_state, detail, ts) VALUES (?, ?, 'failed', ?, ?)",
                (req_id, st, f"max_attempts_reached:{error}", ts),
            )
            return OutboxTransitionResult(
                req_id, False, "failed", attempts, int(row["backoff_seconds"]),
                int(row["next_retry_ts"]), row["echo_hash"], "max_attempts_exhausted_failed",
            )

        raw_delay = min(max_backoff, base_backoff * (2 ** (attempts - 1)))
        delay = max(int(row["backoff_seconds"]), raw_delay)
        next_ts = ts + delay
        self.db.execute(
            "UPDATE cua_outbox SET state='pending', backoff_seconds=?, next_retry_ts=?, last_error=?, updated_ts=? "
            "WHERE request_id=?",
            (delay, next_ts, error, ts, req_id),
        )
        self.db.execute(
            "INSERT INTO cua_outbox_events(request_id, from_state, to_state, detail, ts) VALUES (?, ?, 'pending', ?, ?)",
            (req_id, st, f"backoff_{delay}s:{error}", ts),
        )
        return OutboxTransitionResult(
            req_id, True, "pending", attempts, delay, next_ts, row["echo_hash"], f"scheduled_backoff_{delay}s",
        )

    def schedule_backoff(
        self,
        request_id: str,
        *,
        error: str,
        now_ts: int = 1,
        base_backoff: int = 5,
        max_backoff: int = 300,
        max_attempts: int = 5,
    ) -> OutboxTransitionResult:
        """Apply monotonic exponential backoff or transition to terminal failed after max_attempts."""
        req_id = _nonempty(request_id, "request_id")
        clean_err = _nonempty(error, "error")
        ts = _strict_int(now_ts, "now_ts", minimum=0)
        base_b = _strict_int(base_backoff, "base_backoff", minimum=1)
        max_b = _strict_int(max_backoff, "max_backoff", minimum=base_b)
        cap = _strict_int(max_attempts, "max_attempts", minimum=1)

        with self._write():
            row = self.db.execute("SELECT * FROM cua_outbox WHERE request_id=?", (req_id,)).fetchone()
            if row is None:
                raise KeyError(f"Unknown request_id: {req_id}")
            if row["state"] not in ("sending", "unknown"):
                raise ValueError(f"Cannot schedule_backoff from state {row['state']!r}")
            return self._apply_backoff_in_tx(
                row, req_id, error=clean_err, ts=ts,
                base_backoff=base_b, max_backoff=max_b, max_attempts=cap,
            )

    def mark_failed(self, request_id: str, *, error: str, now_ts: int = 1) -> OutboxTransitionResult:
        req_id = _nonempty(request_id, "request_id")
        clean_err = _nonempty(error, "error")
        ts = _strict_int(now_ts, "now_ts", minimum=0)

        with self._write():
            row = self.db.execute("SELECT * FROM cua_outbox WHERE request_id=?", (req_id,)).fetchone()
            if row is None:
                raise KeyError(f"Unknown request_id: {req_id}")
            st = row["state"]
            if st == "sent":
                raise ValueError("Cannot mark_failed on already sent request")
            self.db.execute(
                "UPDATE cua_outbox SET state='failed', last_error=?, updated_ts=? WHERE request_id=?",
                (clean_err, ts, req_id),
            )
            self.db.execute(
                "INSERT INTO cua_outbox_events(request_id, from_state, to_state, detail, ts) VALUES (?, ?, 'failed', ?, ?)",
                (req_id, st, clean_err, ts),
            )
            return OutboxTransitionResult(
                req_id, False, "failed", row["attempt_count"], row["backoff_seconds"],
                row["next_retry_ts"], row["echo_hash"], clean_err,
            )

    def recover_inflight_as_unknown(self, *, now_ts: int = 1) -> tuple[str, ...]:
        """On worker restart, transition any unfinished 'sending' rows to fail-closed 'unknown'."""
        ts = _strict_int(now_ts, "now_ts", minimum=0)
        recovered: list[str] = []
        with self._write():
            rows = self.db.execute(
                "SELECT request_id FROM cua_outbox WHERE state='sending' ORDER BY created_ts, request_id"
            ).fetchall()
            for row in rows:
                req_id = row["request_id"]
                self.db.execute(
                    "UPDATE cua_outbox SET state='unknown', last_error='worker_restart_inflight_unknown', updated_ts=? "
                    "WHERE request_id=?",
                    (ts, req_id),
                )
                self.db.execute(
                    "INSERT INTO cua_outbox_events(request_id, from_state, to_state, detail, ts) "
                    "VALUES (?, 'sending', 'unknown', 'restart_recovery_fail_closed', ?)",
                    (req_id, ts),
                )
                recovered.append(req_id)
        return tuple(recovered)

    def reconcile_unknown(
        self,
        request_id: str,
        *,
        observed_sent: bool,
        evidence_ref: str,
        now_ts: int = 2,
        base_backoff: int = 5,
        max_backoff: int = 300,
        max_attempts: int = 5,
    ) -> OutboxTransitionResult:
        """Resolve an 'unknown' row atomically: mark sent if seen, or apply backoff if confirmed absent."""
        req_id = _nonempty(request_id, "request_id")
        _strict_bool(observed_sent, "observed_sent")
        clean_ref = _nonempty(evidence_ref, "evidence_ref")
        ts = _strict_int(now_ts, "now_ts", minimum=0)
        base_b = _strict_int(base_backoff, "base_backoff", minimum=1)
        max_b = _strict_int(max_backoff, "max_backoff", minimum=base_b)
        cap = _strict_int(max_attempts, "max_attempts", minimum=1)

        with self._write():
            row = self.db.execute("SELECT * FROM cua_outbox WHERE request_id=?", (req_id,)).fetchone()
            if row is None:
                raise KeyError(f"Unknown request_id: {req_id}")
            if row["state"] != "unknown":
                raise ValueError(f"Expected state='unknown' for reconciliation, got {row['state']!r}")
            if observed_sent:
                self.db.execute(
                    "UPDATE cua_outbox SET state='sent', receipt_id=?, last_error='', updated_ts=? WHERE request_id=?",
                    (clean_ref, ts, req_id),
                )
                self.db.execute(
                    "INSERT INTO cua_outbox_events(request_id, from_state, to_state, detail, ts) VALUES (?, 'unknown', 'sent', ?, ?)",
                    (req_id, clean_ref, ts),
                )
                return OutboxTransitionResult(
                    req_id, True, "sent", row["attempt_count"], row["backoff_seconds"],
                    row["next_retry_ts"], row["echo_hash"], f"reconciled_sent:{clean_ref}",
                )
            return self._apply_backoff_in_tx(
                row, req_id, error=f"reconciled_absent:{clean_ref}", ts=ts,
                base_backoff=base_b, max_backoff=max_b, max_attempts=cap,
            )


# ---------------------------------------------------------------------------
# Gate 4: Byte-Budgeted Cross-Agent Context Handoff
# ---------------------------------------------------------------------------

def truncate_utf8_safe(text: str, max_bytes: int, suffix: str = "...") -> str:
    """Slice a string strictly within max_bytes UTF-8 without splitting multi-byte characters."""
    if not isinstance(text, str):
        raise TypeError("Expected str for text")
    limit = _strict_int(max_bytes, "max_bytes", minimum=0)
    raw = text.encode("utf-8")
    if len(raw) <= limit:
        return text
    if limit == 0:
        return ""

    suffix_bytes = suffix.encode("utf-8")
    if limit <= len(suffix_bytes):
        return _decode_valid_utf8_prefix(raw, limit)

    content_limit = limit - len(suffix_bytes)
    prefix = _decode_valid_utf8_prefix(raw, content_limit)
    return prefix + suffix if prefix else _decode_valid_utf8_prefix(raw, limit)


def _decode_valid_utf8_prefix(raw: bytes, limit: int) -> str:
    if limit <= 0:
        return ""
    if len(raw) <= limit:
        return raw.decode("utf-8")
    for end in range(limit, max(-1, limit - 4), -1):
        try:
            return raw[:end].decode("utf-8")
        except UnicodeDecodeError:
            continue
    return ""


@dataclass(frozen=True)
class HandoffBundle:
    decisions: tuple[str, ...] = ()
    constraints: tuple[str, ...] = ()
    open_blockers: tuple[str, ...] = ()
    recent_chat: tuple[str, ...] = ()

    def __post_init__(self) -> None:
        for attr in ("decisions", "constraints", "open_blockers", "recent_chat"):
            seq = getattr(self, attr)
            if isinstance(seq, (str, bytes)) or not isinstance(seq, Sequence):
                raise TypeError(f"{attr} must be a sequence of strings")
            cleaned = tuple(_nonempty(item, f"{attr}[]") for item in seq)
            object.__setattr__(self, attr, cleaned)


@dataclass(frozen=True)
class PackedHandoff:
    max_bytes: int
    used_bytes: int
    within_budget: bool
    constraints: tuple[str, ...]
    open_blockers: tuple[str, ...]
    decisions: tuple[str, ...]
    recent_chat: tuple[str, ...]
    truncated_items: tuple[str, ...]
    rendered_text: str


def _render_handoff_sections(sections: list[tuple[str, list[str]]]) -> str:
    blocks: list[str] = []
    for title, items in sections:
        if not items:
            continue
        lines = [f"[{title}]"] + [f"- {item}" for item in items]
        blocks.append("\n".join(lines))
    return "\n\n".join(blocks)


def pack_handoff_context(
    bundle: HandoffBundle,
    *,
    max_bytes: int = DEFAULT_HANDOFF_MAX_BYTES,
) -> PackedHandoff:
    """Gate 4: pack handoff context under strict UTF-8 max_bytes preserving high-priority rules first."""
    if type(bundle) is not HandoffBundle:
        raise TypeError("Expected a HandoffBundle")
    budget = _strict_int(max_bytes, "max_bytes", minimum=0)

    packed: dict[str, list[str]] = {
        "constraints": [],
        "open_blockers": [],
        "decisions": [],
        "recent_chat": [],
    }
    truncated: list[str] = []

    ordered_sections = (
        ("CONSTRAINTS", "constraints", bundle.constraints, True),
        ("OPEN_BLOCKERS", "open_blockers", bundle.open_blockers, True),
        ("DECISIONS", "decisions", bundle.decisions, False),
        ("RECENT_CHAT", "recent_chat", bundle.recent_chat, False),
    )

    def current_sections() -> list[tuple[str, list[str]]]:
        return [
            ("CONSTRAINTS", packed["constraints"]),
            ("OPEN_BLOCKERS", packed["open_blockers"]),
            ("DECISIONS", packed["decisions"]),
            ("RECENT_CHAT", packed["recent_chat"]),
        ]

    for header, key, items, allow_partial in ordered_sections:
        for item in items:
            candidate_list = packed[key] + [item]
            test_sections = [
                (h, candidate_list if k == key else packed[k])
                for h, k, _, _ in ordered_sections
            ]
            rendered = _render_handoff_sections(test_sections)
            if len(rendered.encode("utf-8")) <= budget:
                packed[key].append(item)
                continue

            if allow_partial:
                # Try fitting a CJK-safe truncated prefix of this high-priority item.
                empty_item_sections = [
                    (h, packed[k] + [""] if k == key else packed[k])
                    for h, k, _, _ in ordered_sections
                ]
                overhead = len(_render_handoff_sections(empty_item_sections).encode("utf-8"))
                remaining = budget - overhead
                if remaining >= 8:
                    sliced = truncate_utf8_safe(item, remaining)
                    if sliced:
                        packed[key].append(sliced)
                        truncated.append(f"{key}:{item}")
                        continue

            truncated.append(f"{key}:{item}")

    final_text = _render_handoff_sections(current_sections())
    used = len(final_text.encode("utf-8"))
    return PackedHandoff(
        max_bytes=budget,
        used_bytes=used,
        within_budget=used <= budget,
        constraints=tuple(packed["constraints"]),
        open_blockers=tuple(packed["open_blockers"]),
        decisions=tuple(packed["decisions"]),
        recent_chat=tuple(packed["recent_chat"]),
        truncated_items=tuple(truncated),
        rendered_text=final_text,
    )


# ---------------------------------------------------------------------------
# Gate 5: Computer-Use Actionability & Human Permission Fence
# ---------------------------------------------------------------------------

@dataclass(frozen=True)
class PermissionToken:
    token_id: str
    action_type: str
    approved_by: str
    expires_at_ts: int
    revoked: bool = False

    def __post_init__(self) -> None:
        _nonempty(self.token_id, "token_id")
        _nonempty(self.action_type, "action_type")
        _nonempty(self.approved_by, "approved_by")
        _strict_int(self.expires_at_ts, "expires_at_ts", minimum=0)
        _strict_bool(self.revoked, "revoked")


@dataclass(frozen=True)
class CuaActionRequest:
    action_id: str
    action_type: str
    step_count: int
    max_steps: int = DEFAULT_MAX_STEPS
    window_found: bool = True
    target_focused: bool = True
    action_dispatched: bool = False
    receipt_verified: bool = False
    human_confirmed: bool = False
    permission_token: PermissionToken | None = None
    now_ts: int = 100

    def __post_init__(self) -> None:
        _nonempty(self.action_id, "action_id")
        _nonempty(self.action_type, "action_type")
        _strict_int(self.step_count, "step_count", minimum=0)
        _strict_int(self.max_steps, "max_steps", minimum=1)
        _strict_bool(self.window_found, "window_found")
        _strict_bool(self.target_focused, "target_focused")
        _strict_bool(self.action_dispatched, "action_dispatched")
        _strict_bool(self.receipt_verified, "receipt_verified")
        _strict_bool(self.human_confirmed, "human_confirmed")
        _strict_int(self.now_ts, "now_ts", minimum=0)
        if self.permission_token is not None and type(self.permission_token) is not PermissionToken:
            raise TypeError("permission_token must be PermissionToken or None")


@dataclass(frozen=True)
class CuaActionDecision:
    allowed: bool
    claim_success: bool
    status: str
    action_id: str
    action_type: str
    high_impact: bool
    step_count: int
    max_steps: int
    window_found: bool
    target_focused: bool
    action_dispatched: bool
    receipt_verified: bool
    human_confirmed: bool
    permission_token_id: str | None
    reason: str


def evaluate_cua_action(req: CuaActionRequest) -> CuaActionDecision:
    """Gate 5: separate 5 actionability states, enforce step cap, and gate high-impact actions."""
    if type(req) is not CuaActionRequest:
        raise TypeError("Expected a CuaActionRequest")

    action_type = req.action_type.strip().lower()
    high_impact = action_type in HIGH_IMPACT_ACTIONS

    if req.step_count > req.max_steps:
        return CuaActionDecision(
            allowed=False,
            claim_success=False,
            status="anti_entropy_step_cap_exceeded",
            action_id=req.action_id,
            action_type=action_type,
            high_impact=high_impact,
            step_count=req.step_count,
            max_steps=req.max_steps,
            window_found=req.window_found,
            target_focused=req.target_focused,
            action_dispatched=req.action_dispatched,
            receipt_verified=req.receipt_verified,
            human_confirmed=False,
            permission_token_id=None,
            reason=f"step_count_{req.step_count}_exceeds_max_steps_{req.max_steps}",
        )

    token = req.permission_token
    token_id: str | None = None
    effective_human_confirmed = req.human_confirmed

    if high_impact:
        if token is None:
            return CuaActionDecision(
                allowed=False,
                claim_success=False,
                status="blocked_requires_human_permission",
                action_id=req.action_id,
                action_type=action_type,
                high_impact=True,
                step_count=req.step_count,
                max_steps=req.max_steps,
                window_found=req.window_found,
                target_focused=req.target_focused,
                action_dispatched=req.action_dispatched,
                receipt_verified=req.receipt_verified,
                human_confirmed=False,
                permission_token_id=None,
                reason=f"{action_type}_missing_permission_token",
            )
        if token.revoked:
            return CuaActionDecision(
                allowed=False,
                claim_success=False,
                status="blocked_requires_human_permission",
                action_id=req.action_id,
                action_type=action_type,
                high_impact=True,
                step_count=req.step_count,
                max_steps=req.max_steps,
                window_found=req.window_found,
                target_focused=req.target_focused,
                action_dispatched=req.action_dispatched,
                receipt_verified=req.receipt_verified,
                human_confirmed=False,
                permission_token_id=None,
                reason="permission_token_revoked",
            )
        if token.action_type.strip().lower() != action_type:
            return CuaActionDecision(
                allowed=False,
                claim_success=False,
                status="blocked_requires_human_permission",
                action_id=req.action_id,
                action_type=action_type,
                high_impact=True,
                step_count=req.step_count,
                max_steps=req.max_steps,
                window_found=req.window_found,
                target_focused=req.target_focused,
                action_dispatched=req.action_dispatched,
                receipt_verified=req.receipt_verified,
                human_confirmed=False,
                permission_token_id=None,
                reason="permission_token_action_mismatch",
            )
        if token.expires_at_ts <= req.now_ts:
            return CuaActionDecision(
                allowed=False,
                claim_success=False,
                status="blocked_requires_human_permission",
                action_id=req.action_id,
                action_type=action_type,
                high_impact=True,
                step_count=req.step_count,
                max_steps=req.max_steps,
                window_found=req.window_found,
                target_focused=req.target_focused,
                action_dispatched=req.action_dispatched,
                receipt_verified=req.receipt_verified,
                human_confirmed=False,
                permission_token_id=None,
                reason="permission_token_expired",
            )
        token_id = token.token_id
        effective_human_confirmed = True

    if not req.window_found:
        return CuaActionDecision(
            allowed=False,
            claim_success=False,
            status="blocked_window_not_found",
            action_id=req.action_id,
            action_type=action_type,
            high_impact=high_impact,
            step_count=req.step_count,
            max_steps=req.max_steps,
            window_found=False,
            target_focused=False,
            action_dispatched=False,
            receipt_verified=False,
            human_confirmed=effective_human_confirmed,
            permission_token_id=token_id,
            reason="deskrelay_window_not_found",
        )

    if not req.target_focused:
        return CuaActionDecision(
            allowed=False,
            claim_success=False,
            status="blocked_target_not_focused",
            action_id=req.action_id,
            action_type=action_type,
            high_impact=high_impact,
            step_count=req.step_count,
            max_steps=req.max_steps,
            window_found=True,
            target_focused=False,
            action_dispatched=False,
            receipt_verified=False,
            human_confirmed=effective_human_confirmed,
            permission_token_id=token_id,
            reason="target_channel_not_focused",
        )

    if req.action_dispatched and req.receipt_verified:
        return CuaActionDecision(
            allowed=True,
            claim_success=True,
            status="receipt_verified",
            action_id=req.action_id,
            action_type=action_type,
            high_impact=high_impact,
            step_count=req.step_count,
            max_steps=req.max_steps,
            window_found=True,
            target_focused=True,
            action_dispatched=True,
            receipt_verified=True,
            human_confirmed=effective_human_confirmed,
            permission_token_id=token_id,
            reason="all_required_cua_states_verified",
        )

    if req.action_dispatched:
        return CuaActionDecision(
            allowed=True,
            claim_success=False,
            status="dispatched_receipt_pending",
            action_id=req.action_id,
            action_type=action_type,
            high_impact=high_impact,
            step_count=req.step_count,
            max_steps=req.max_steps,
            window_found=True,
            target_focused=True,
            action_dispatched=True,
            receipt_verified=False,
            human_confirmed=effective_human_confirmed,
            permission_token_id=token_id,
            reason="action_dispatched_but_ui_receipt_not_yet_verified",
        )

    return CuaActionDecision(
        allowed=True,
        claim_success=False,
        status="authorized_ready_to_dispatch",
        action_id=req.action_id,
        action_type=action_type,
        high_impact=high_impact,
        step_count=req.step_count,
        max_steps=req.max_steps,
        window_found=True,
        target_focused=True,
        action_dispatched=False,
        receipt_verified=False,
        human_confirmed=effective_human_confirmed,
        permission_token_id=token_id,
        reason="window_focused_and_permissions_cleared",
    )


def decision_dict(decision) -> dict:
    """Serialize any CUA gate dataclass into JSON-friendly primitives."""
    return asdict(decision)
