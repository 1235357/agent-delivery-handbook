"""Deterministic B2B outreach & RSI deliverability gates for Northbay Valve Works.

All company domains, prospect contacts, alloy specs, proxy IP (192.0.2.10),
and cohort metrics are synthetic teaching fixtures with zero external network I/O.
"""
from contextlib import contextmanager
from dataclasses import asdict, dataclass
from pathlib import Path
import re
import sqlite3

BRAND_NAME = "Northbay Valve Works"
DEFAULT_SENDER = "sales@northbay-valves.example"
DEFAULT_MAX_SENDS_PER_HOUR = 20
DEFAULT_WINDOW_HOURS = 72
MIN_COHORT_N = 30
SPEC_CONFIDENCE_THRESHOLD = 0.80

STATIC_ASSET_SUFFIXES = frozenset({
    ".js", ".mjs", ".cjs", ".css", ".svg", ".png", ".jpg", ".jpeg",
    ".gif", ".webp", ".woff", ".woff2", ".ttf", ".ico", ".map", ".json", ".wasm",
})

DEFAULT_MX_RECORDS: dict[str, tuple[str, ...]] = {
    "andina-plumbing.example": ("mx1.andina-plumbing.example", "mx2.andina-plumbing.example"),
    "pacific-fixtures.example": ("mx1.pacific-fixtures.example",),
    "nordic-sanitary.example": ("mx1.nordic-sanitary.example",),
    "northbay-valves.example": ("mx1.northbay-valves.example",),
    "no-mx-prospect.example": (),
}

_LOCAL_PART = re.compile(r"^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$")
_DOMAIN = re.compile(r"^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$")
_NDR_SENDER_PREFIXES = ("postmaster", "mailer-daemon", "mail-delivery", "bounce")
_AUTO_SENDER_PREFIXES = ("no-reply", "noreply", "do-not-reply", "donotreply", "helpdesk", "support-bot")
_QUOTE_HEADER_RE = re.compile(
    r"(?im)^(?:on .+ wrote:|-----original message-----|from:\s+.+|sent:\s+.+|subject:\s+.+)$"
)
_PERMANENT_DSN_CODE_RE = re.compile(r"\b5\d{2}\b|\b5\.\d+\.\d+\b")
_TRANSIENT_DSN_CODE_RE = re.compile(r"\b4\d{2}\b|\b4\.\d+\.\d+\b")


def _nonempty(value: str, field: str) -> str:
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"Expected non-empty string for {field}")
    return value.strip()


def _strict_int(value: int, field: str, minimum: int = 0) -> int:
    if type(value) is not int or value < minimum:
        raise ValueError(f"Expected integer >= {minimum} for {field}")
    return value


def _strict_rate(value: float, field: str) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not (0.0 <= float(value) <= 1.0):
        raise ValueError(f"Expected rate in [0.0, 1.0] for {field}")
    return float(value)


def _strip_quoted_reply(body: str) -> tuple[str, bool]:
    """Return only fresh top-of-thread text by dropping quoted replies and '>' blocks."""
    lines: list[str] = []
    stripped_any = False
    for line in body.splitlines():
        trimmed = line.strip()
        if trimmed.startswith(">") or _QUOTE_HEADER_RE.match(trimmed):
            stripped_any = True
            if _QUOTE_HEADER_RE.match(trimmed):
                break
            continue
        lines.append(line)
    return "\n".join(lines).strip(), stripped_any


@dataclass(frozen=True)
class ProspectDecision:
    allowed: bool
    status: str
    email: str
    domain: str
    is_static_asset: bool
    mx_present: bool
    mx_hosts: tuple[str, ...]
    reason: str


def validate_prospect_address(
    email: str,
    mx_records: dict[str, tuple[str, ...]] | None = None,
) -> ProspectDecision:
    """Gate 1: reject scraper static-asset artifacts and domains lacking MX records."""
    if not isinstance(email, str) or not email.strip():
        return ProspectDecision(False, "rejected_syntax", "", "", False, False, (), "empty_email")
    candidate = email.strip().lower()
    if any(ch.isspace() for ch in candidate) or candidate.count("@") != 1:
        return ProspectDecision(False, "rejected_syntax", candidate, "", False, False, (), "invalid_email_syntax")
    local, domain = candidate.split("@", 1)
    if not local or not _LOCAL_PART.fullmatch(local) or not _DOMAIN.fullmatch(domain):
        return ProspectDecision(False, "rejected_syntax", candidate, domain, False, False, (), "invalid_domain_or_local")

    labels = domain.split(".")
    terminal_suffix = f".{labels[-1]}"
    if terminal_suffix in STATIC_ASSET_SUFFIXES:
        return ProspectDecision(
            allowed=False,
            status="rejected_static_asset",
            email=candidate,
            domain=domain,
            is_static_asset=True,
            mx_present=False,
            mx_hosts=(),
            reason=f"static_asset_domain_suffix:{terminal_suffix}",
        )
    if labels[-1].isdigit():
        return ProspectDecision(
            allowed=False,
            status="rejected_static_asset",
            email=candidate,
            domain=domain,
            is_static_asset=True,
            mx_present=False,
            mx_hosts=(),
            reason="numeric_non_mail_tld",
        )

    mx_map = DEFAULT_MX_RECORDS if mx_records is None else mx_records
    hosts = tuple(mx_map.get(domain, ()))
    if not hosts:
        return ProspectDecision(
            allowed=False,
            status="rejected_no_mx",
            email=candidate,
            domain=domain,
            is_static_asset=False,
            mx_present=False,
            mx_hosts=(),
            reason="missing_mx_record",
        )

    return ProspectDecision(
        allowed=True,
        status="verified_recipient",
        email=candidate,
        domain=domain,
        is_static_asset=False,
        mx_present=True,
        mx_hosts=hosts,
        reason="syntax_and_mx_verified",
    )


@dataclass(frozen=True)
class SmtpOutcome:
    recipient: str
    smtp_code: int | None
    diagnostic: str
    post_data_eof: bool = False
    proxy_hop: str | None = None


@dataclass(frozen=True)
class SmtpDisposition:
    disposition: str
    fault_layer: str
    suppress_recipient: bool
    retryable: bool
    resend_safe: bool
    requires_reconciliation: bool
    smtp_code: int | None
    diagnostic: str
    reason: str


def classify_smtp_outcome(outcome: SmtpOutcome) -> SmtpDisposition:
    """Gate 2: separate transient egress/throttle faults from permanent 5xx bounces and send_unknown."""
    if type(outcome) is not SmtpOutcome:
        raise TypeError("Expected an SmtpOutcome")
    _nonempty(outcome.recipient, "recipient")
    diag = _nonempty(outcome.diagnostic, "diagnostic")
    lower = diag.lower()
    code = outcome.smtp_code

    if outcome.post_data_eof or (
        code is None and any(tok in lower for tok in ("uncertain_result", "eof", "socket drop", "post_data"))
    ):
        return SmtpDisposition(
            disposition="send_unknown",
            fault_layer="post_data_boundary",
            suppress_recipient=False,
            retryable=False,
            resend_safe=False,
            requires_reconciliation=True,
            smtp_code=code,
            diagnostic=diag,
            reason="uncertain_result_non_resendable_fence",
        )

    if code is None or type(code) is not int or code < 200 or code > 599:
        return SmtpDisposition(
            disposition="send_unknown",
            fault_layer="transport_unknown",
            suppress_recipient=False,
            retryable=False,
            resend_safe=False,
            requires_reconciliation=True,
            smtp_code=code,
            diagnostic=diag,
            reason="missing_or_invalid_smtp_code",
        )

    if 200 <= code < 300:
        return SmtpDisposition(
            disposition="sent_confirmed",
            fault_layer="none",
            suppress_recipient=False,
            retryable=False,
            resend_safe=False,
            requires_reconciliation=False,
            smtp_code=code,
            diagnostic=diag,
            reason="smtp_250_accepted",
        )

    if 400 <= code < 500:
        if "mi:sfq" in lower or any(tok in lower for tok in ("rate limit", "too many", "throttl", "sfq")):
            return SmtpDisposition(
                disposition="pre_acceptance_throttle",
                fault_layer="provider_throttle",
                suppress_recipient=False,
                retryable=True,
                resend_safe=True,
                requires_reconciliation=False,
                smtp_code=code,
                diagnostic=diag,
                reason="pre_acceptance_451_throttle",
            )
        if outcome.proxy_hop or any(
            tok in lower
            for tok in ("socks-server", "connection timed out", "connection refused", "network unreachable", "proxy")
        ):
            return SmtpDisposition(
                disposition="transient_egress_defer",
                fault_layer="egress_proxy",
                suppress_recipient=False,
                retryable=True,
                resend_safe=True,
                requires_reconciliation=False,
                smtp_code=code,
                diagnostic=diag,
                reason="transient_egress_timeout_no_suppression",
            )
        return SmtpDisposition(
            disposition="transient_defer",
            fault_layer="remote_mx_temp",
            suppress_recipient=False,
            retryable=True,
            resend_safe=True,
            requires_reconciliation=False,
            smtp_code=code,
            diagnostic=diag,
            reason="transient_4xx_deferral",
        )

    return SmtpDisposition(
        disposition="permanent_suppress",
        fault_layer="recipient_mailbox",
        suppress_recipient=True,
        retryable=False,
        resend_safe=False,
        requires_reconciliation=False,
        smtp_code=code,
        diagnostic=diag,
        reason="permanent_5xx_recipient_bounce",
    )


@dataclass(frozen=True)
class ReservationDecision:
    allowed: bool
    slot_reserved: bool
    status: str
    send_id: str
    prospect_email: str
    campaign_id: str
    window_hour: str
    used_in_window: int
    ceiling: int
    reason: str


@dataclass(frozen=True)
class RecordedOutcome:
    send_id: str
    prospect_email: str
    disposition: str
    suppressed: bool
    resend_safe: bool
    requires_reconciliation: bool
    used_in_window: int
    reason: str


class OutreachSendGate:
    """Gate 3/4: SQLite pre-reserve hourly pacing, suppression list, and send_unknown fence."""

    def __init__(
        self,
        db_path: str | Path,
        *,
        max_sends_per_hour: int = DEFAULT_MAX_SENDS_PER_HOUR,
        mx_records: dict[str, tuple[str, ...]] | None = None,
    ) -> None:
        self.max_sends_per_hour = _strict_int(max_sends_per_hour, "max_sends_per_hour", minimum=1)
        self.mx_records = DEFAULT_MX_RECORDS if mx_records is None else mx_records
        self.db = sqlite3.connect(db_path, isolation_level=None, timeout=10)
        self.db.row_factory = sqlite3.Row
        self.db.executescript(
            """
            PRAGMA foreign_keys=ON;
            CREATE TABLE IF NOT EXISTS send_reservations(
                send_id TEXT PRIMARY KEY,
                prospect_email TEXT NOT NULL,
                campaign_id TEXT NOT NULL,
                window_hour TEXT NOT NULL,
                status TEXT NOT NULL,
                attempts INTEGER NOT NULL DEFAULT 0,
                fault_layer TEXT NOT NULL DEFAULT 'none',
                last_diagnostic TEXT NOT NULL DEFAULT '',
                updated_ts INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS suppressed_recipients(
                email TEXT PRIMARY KEY,
                reason TEXT NOT NULL,
                source_code TEXT NOT NULL,
                suppressed_ts INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS send_attempts(
                attempt_id INTEGER PRIMARY KEY AUTOINCREMENT,
                send_id TEXT NOT NULL,
                window_hour TEXT NOT NULL,
                disposition TEXT NOT NULL,
                smtp_code INTEGER,
                diagnostic TEXT NOT NULL,
                FOREIGN KEY(send_id) REFERENCES send_reservations(send_id)
            );
            """
        )

    def close(self) -> None:
        self.db.close()

    def __enter__(self) -> "OutreachSendGate":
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

    def _window_usage(self, window_hour: str) -> int:
        row = self.db.execute(
            "SELECT COUNT(*) FROM send_reservations "
            "WHERE window_hour=? AND status IN ('reserved', 'sent_confirmed', 'send_unknown')",
            (window_hour,),
        ).fetchone()
        return int(row[0])

    def is_suppressed(self, email: str) -> bool:
        clean = email.strip().lower()
        row = self.db.execute("SELECT 1 FROM suppressed_recipients WHERE email=?", (clean,)).fetchone()
        return row is not None

    def suppressed_list(self) -> list[dict[str, str | int]]:
        rows = self.db.execute(
            "SELECT email, reason, source_code, suppressed_ts FROM suppressed_recipients ORDER BY email"
        ).fetchall()
        return [dict(row) for row in rows]

    def reservation_state(self, send_id: str) -> dict | None:
        row = self.db.execute("SELECT * FROM send_reservations WHERE send_id=?", (send_id,)).fetchone()
        return dict(row) if row is not None else None

    def reserve_send(
        self,
        *,
        send_id: str,
        prospect_email: str,
        campaign_id: str,
        window_hour: str,
        now_ts: int = 0,
    ) -> ReservationDecision:
        clean_id = _nonempty(send_id, "send_id")
        clean_campaign = _nonempty(campaign_id, "campaign_id")
        clean_window = _nonempty(window_hour, "window_hour")
        ts = _strict_int(now_ts, "now_ts", minimum=0)

        prospect = validate_prospect_address(prospect_email, self.mx_records)
        if not prospect.allowed:
            return ReservationDecision(
                allowed=False,
                slot_reserved=False,
                status=prospect.status,
                send_id=clean_id,
                prospect_email=prospect.email,
                campaign_id=clean_campaign,
                window_hour=clean_window,
                used_in_window=self._window_usage(clean_window),
                ceiling=self.max_sends_per_hour,
                reason=prospect.reason,
            )

        with self._write():
            used = self._window_usage(clean_window)
            if self.is_suppressed(prospect.email):
                return ReservationDecision(
                    allowed=False,
                    slot_reserved=False,
                    status="blocked_suppressed",
                    send_id=clean_id,
                    prospect_email=prospect.email,
                    campaign_id=clean_campaign,
                    window_hour=clean_window,
                    used_in_window=used,
                    ceiling=self.max_sends_per_hour,
                    reason="recipient_on_suppression_list",
                )

            existing = self.db.execute(
                "SELECT status, prospect_email, campaign_id FROM send_reservations WHERE send_id=?",
                (clean_id,),
            ).fetchone()
            if existing is not None:
                st = existing["status"]
                if st == "send_unknown":
                    return ReservationDecision(
                        allowed=False,
                        slot_reserved=False,
                        status="blocked_send_unknown",
                        send_id=clean_id,
                        prospect_email=prospect.email,
                        campaign_id=clean_campaign,
                        window_hour=clean_window,
                        used_in_window=used,
                        ceiling=self.max_sends_per_hour,
                        reason="uncertain_result_non_resendable_fence",
                    )
                if st == "sent_confirmed":
                    return ReservationDecision(
                        allowed=False,
                        slot_reserved=False,
                        status="blocked_duplicate",
                        send_id=clean_id,
                        prospect_email=prospect.email,
                        campaign_id=clean_campaign,
                        window_hour=clean_window,
                        used_in_window=used,
                        ceiling=self.max_sends_per_hour,
                        reason="already_sent_confirmed",
                    )
                if st == "reserved":
                    return ReservationDecision(
                        allowed=False,
                        slot_reserved=False,
                        status="blocked_in_flight",
                        send_id=clean_id,
                        prospect_email=prospect.email,
                        campaign_id=clean_campaign,
                        window_hour=clean_window,
                        used_in_window=used,
                        ceiling=self.max_sends_per_hour,
                        reason="send_already_reserved_in_flight",
                    )
                if st == "bounced_permanent":
                    return ReservationDecision(
                        allowed=False,
                        slot_reserved=False,
                        status="blocked_suppressed",
                        send_id=clean_id,
                        prospect_email=prospect.email,
                        campaign_id=clean_campaign,
                        window_hour=clean_window,
                        used_in_window=used,
                        ceiling=self.max_sends_per_hour,
                        reason="send_id_permanently_bounced",
                    )

            peer_fence = self.db.execute(
                "SELECT send_id, status FROM send_reservations "
                "WHERE prospect_email=? AND campaign_id=? AND send_id<>? "
                "AND status IN ('send_unknown', 'sent_confirmed', 'reserved')",
                (prospect.email, clean_campaign, clean_id),
            ).fetchone()
            if peer_fence is not None:
                p_status = peer_fence["status"]
                blocked_status = (
                    "blocked_send_unknown"
                    if p_status == "send_unknown"
                    else ("blocked_duplicate" if p_status == "sent_confirmed" else "blocked_in_flight")
                )
                return ReservationDecision(
                    allowed=False,
                    slot_reserved=False,
                    status=blocked_status,
                    send_id=clean_id,
                    prospect_email=prospect.email,
                    campaign_id=clean_campaign,
                    window_hour=clean_window,
                    used_in_window=used,
                    ceiling=self.max_sends_per_hour,
                    reason=f"campaign_prospect_fence:{peer_fence['send_id']}:{p_status}",
                )

            if used >= self.max_sends_per_hour:
                return ReservationDecision(
                    allowed=False,
                    slot_reserved=False,
                    status="blocked_pacing",
                    send_id=clean_id,
                    prospect_email=prospect.email,
                    campaign_id=clean_campaign,
                    window_hour=clean_window,
                    used_in_window=used,
                    ceiling=self.max_sends_per_hour,
                    reason="hourly_pacing_ceiling_reached",
                )

            if existing is None:
                self.db.execute(
                    "INSERT INTO send_reservations(send_id, prospect_email, campaign_id, window_hour, status, attempts, updated_ts) "
                    "VALUES (?, ?, ?, ?, 'reserved', 1, ?)",
                    (clean_id, prospect.email, clean_campaign, clean_window, ts),
                )
            else:
                self.db.execute(
                    "UPDATE send_reservations SET window_hour=?, status='reserved', attempts=attempts+1, updated_ts=? "
                    "WHERE send_id=?",
                    (clean_window, ts, clean_id),
                )
            new_used = used + 1

        return ReservationDecision(
            allowed=True,
            slot_reserved=True,
            status="reserved",
            send_id=clean_id,
            prospect_email=prospect.email,
            campaign_id=clean_campaign,
            window_hour=clean_window,
            used_in_window=new_used,
            ceiling=self.max_sends_per_hour,
            reason="slot_pre_reserved",
        )

    def record_smtp_outcome(
        self,
        *,
        send_id: str,
        outcome: SmtpOutcome,
        now_ts: int = 1,
    ) -> RecordedOutcome:
        clean_id = _nonempty(send_id, "send_id")
        ts = _strict_int(now_ts, "now_ts", minimum=0)
        disp = classify_smtp_outcome(outcome)
        status_map = {
            "sent_confirmed": "sent_confirmed",
            "transient_egress_defer": "deferred_egress",
            "pre_acceptance_throttle": "throttled_451",
            "transient_defer": "deferred_temp",
            "permanent_suppress": "bounced_permanent",
            "send_unknown": "send_unknown",
        }
        next_status = status_map[disp.disposition]

        with self._write():
            row = self.db.execute(
                "SELECT prospect_email, window_hour, status FROM send_reservations WHERE send_id=?",
                (clean_id,),
            ).fetchone()
            if row is None:
                raise KeyError(f"Unknown send_id: {clean_id}")
            if row["status"] != "reserved":
                raise ValueError(f"Cannot record SMTP outcome when send_id status is {row['status']!r}")
            email = row["prospect_email"]
            if outcome.recipient.strip().lower() != email:
                raise ValueError("SmtpOutcome recipient does not match reserved prospect_email")

            self.db.execute(
                "UPDATE send_reservations SET status=?, fault_layer=?, last_diagnostic=?, updated_ts=? "
                "WHERE send_id=?",
                (next_status, disp.fault_layer, disp.diagnostic, ts, clean_id),
            )
            self.db.execute(
                "INSERT INTO send_attempts(send_id, window_hour, disposition, smtp_code, diagnostic) "
                "VALUES (?, ?, ?, ?, ?)",
                (clean_id, row["window_hour"], disp.disposition, disp.smtp_code, disp.diagnostic),
            )
            if disp.suppress_recipient:
                self.db.execute(
                    "INSERT INTO suppressed_recipients(email, reason, source_code, suppressed_ts) "
                    "VALUES (?, ?, ?, ?) "
                    "ON CONFLICT(email) DO UPDATE SET reason=excluded.reason, source_code=excluded.source_code",
                    (email, disp.reason, str(disp.smtp_code or "5xx"), ts),
                )
            used = self._window_usage(row["window_hour"])

        return RecordedOutcome(
            send_id=clean_id,
            prospect_email=email,
            disposition=disp.disposition,
            suppressed=disp.suppress_recipient,
            resend_safe=disp.resend_safe,
            requires_reconciliation=disp.requires_reconciliation,
            used_in_window=used,
            reason=disp.reason,
        )

    def reconcile_send_unknown(
        self,
        *,
        send_id: str,
        provider_confirmed: bool,
        evidence_ref: str,
        now_ts: int = 2,
    ) -> dict:
        clean_id = _nonempty(send_id, "send_id")
        clean_ref = _nonempty(evidence_ref, "evidence_ref")
        if type(provider_confirmed) is not bool:
            raise TypeError("provider_confirmed must be a bool")
        ts = _strict_int(now_ts, "now_ts", minimum=0)

        with self._write():
            row = self.db.execute("SELECT status FROM send_reservations WHERE send_id=?", (clean_id,)).fetchone()
            if row is None:
                raise KeyError(f"Unknown send_id: {clean_id}")
            if row["status"] != "send_unknown":
                raise ValueError(f"Expected send_unknown status for reconciliation, got {row['status']!r}")
            target = "sent_confirmed" if provider_confirmed else "reconciled_not_sent"
            self.db.execute(
                "UPDATE send_reservations SET status=?, last_diagnostic=?, updated_ts=? WHERE send_id=?",
                (target, f"reconciled:{clean_ref}", ts, clean_id),
            )
        return {"send_id": clean_id, "status": target, "evidence_ref": clean_ref}


@dataclass(frozen=True)
class InboundEmail:
    message_id: str
    sender: str
    subject: str
    body: str
    auto_submitted: str = ""
    content_type: str = ""
    precedence: str = ""


@dataclass(frozen=True)
class TriageDecision:
    message_id: str
    category: str
    intent: str
    confidence: float
    route_to_review: bool
    skip_review_queue: bool
    suppress_recipient: bool
    requires_human_signoff: bool
    quoted_text_stripped: bool
    fresh_body_excerpt: str
    reason: str


def triage_inbound_reply(email: InboundEmail) -> TriageDecision:
    """Gate 3b: hybrid inbound triage isolating NDR bounces and helpdesk auto-acks from real spec leads."""
    if type(email) is not InboundEmail:
        raise TypeError("Expected an InboundEmail")
    msg_id = _nonempty(email.message_id, "message_id")
    sender = _nonempty(email.sender, "sender").lower()
    if "@" not in sender:
        raise ValueError("Inbound sender must contain '@'")
    local_sender = sender.split("@", 1)[0]
    subject_lower = (email.subject or "").lower()
    body_lower = (email.body or "").lower()
    auto_hdr = (email.auto_submitted or "").strip().lower()
    ctype = (email.content_type or "").strip().lower()
    precedence = (email.precedence or "").strip().lower()

    fresh_body, stripped = _strip_quoted_reply(email.body or "")
    fresh_lower = fresh_body.lower()
    excerpt = " ".join(fresh_body.split())[:160]

    # Classify sender/header automation and fresh-text opt-outs before inline NDR fallback.
    is_auto_sender = any(local_sender == p or local_sender.startswith(p + "+") or local_sender.startswith(p + "-")
                         for p in _AUTO_SENDER_PREFIXES)
    is_auto_header = auto_hdr in ("auto-replied", "auto-generated", "auto-notified") or precedence in (
        "bulk", "auto_reply", "junk"
    )
    opt_out_tokens = ("unsubscribe", "remove me", "remove us", "stop emailing", "opt out")
    has_opt_out = any(tok in fresh_lower for tok in opt_out_tokens)

    # Layer 1: Authoritative NDRs scan the full body so bounces beat quoted spec tokens.
    # Non-NDR senders must NEVER scan unstripped body_lower (quoted 550 text is not a bounce).
    is_ndr_sender = any(local_sender == p or local_sender.startswith(p + "+") or local_sender.startswith(p + "-")
                        for p in _NDR_SENDER_PREFIXES)
    is_dsn_report = "multipart/report" in ctype or "delivery-status" in ctype
    is_authoritative_ndr = is_ndr_sender or is_dsn_report
    inline_ndr_headers = ("diagnostic-code:", "action: failed")
    ndr_subject_markers = ("undeliverable", "delivery status notification", "delivery has failed")
    is_reply_or_fwd_subject = subject_lower.lstrip().startswith(("re:", "fw:", "fwd:"))
    has_fresh_ndr_header = any(m in fresh_lower for m in inline_ndr_headers)
    has_fresh_dsn_code = bool(
        _PERMANENT_DSN_CODE_RE.search(fresh_lower) or _TRANSIENT_DSN_CODE_RE.search(fresh_lower)
    )
    has_subject_ndr = any(m in subject_lower for m in ndr_subject_markers)
    is_inline_ndr = (
        not is_auto_sender
        and not is_auto_header
        and not has_opt_out
        and (
            has_fresh_ndr_header
            or (has_subject_ndr and (not is_reply_or_fwd_subject or has_fresh_dsn_code))
        )
    )
    if is_authoritative_ndr or is_inline_ndr:
        dsn_text = body_lower if is_authoritative_ndr else fresh_lower
        subject_for_dsn = "" if (is_reply_or_fwd_subject and not is_authoritative_ndr) else subject_lower
        has_perm_5xx = bool(_PERMANENT_DSN_CODE_RE.search(dsn_text) or _PERMANENT_DSN_CODE_RE.search(subject_for_dsn))
        has_temp_4xx = bool(_TRANSIENT_DSN_CODE_RE.search(dsn_text)) and not has_perm_5xx
        if has_temp_4xx:
            return TriageDecision(
                message_id=msg_id,
                category="bounce_transient",
                intent="ndr_delay_warning",
                confidence=0.97,
                route_to_review=False,
                skip_review_queue=True,
                suppress_recipient=False,
                requires_human_signoff=False,
                quoted_text_stripped=stripped,
                fresh_body_excerpt=excerpt,
                reason="transient_ndr_delay_no_suppression",
            )
        return TriageDecision(
            message_id=msg_id,
            category="bounce",
            intent="ndr_bounce",
            confidence=0.99,
            route_to_review=False,
            skip_review_queue=True,
            suppress_recipient=True,
            requires_human_signoff=False,
            quoted_text_stripped=stripped,
            fresh_body_excerpt=excerpt,
            reason=(
                "ndr_bounce_precedence_over_quoted_body"
                if is_authoritative_ndr
                else "inline_ndr_header_or_subject_bounce"
            ),
        )

    # Layer 2: Helpdesk ticket acks, CSAT surveys, and no-reply autoresponders skip review queue.
    auto_markers = (
        "ticket #",
        "case #",
        "request received",
        "csat",
        "how did we do",
        "rate your support",
        "rate your experience",
        "out of office",
        "automatic reply",
        "do not reply to this automated",
    )
    if is_auto_sender or is_auto_header or any(m in fresh_lower or m in subject_lower for m in auto_markers):
        return TriageDecision(
            message_id=msg_id,
            category="automated",
            intent="auto_ack_or_csat",
            confidence=0.95,
            route_to_review=False,
            skip_review_queue=True,
            suppress_recipient=False,
            requires_human_signoff=False,
            quoted_text_stripped=stripped,
            fresh_body_excerpt=excerpt,
            reason="automated_helpdesk_or_csat_skipped",
        )

    # Layer 3: Explicit opt-out check on fresh reply text only.
    if has_opt_out:
        return TriageDecision(
            message_id=msg_id,
            category="opt_out",
            intent="unsubscribe",
            confidence=0.96,
            route_to_review=False,
            skip_review_queue=True,
            suppress_recipient=True,
            requires_human_signoff=False,
            quoted_text_stripped=stripped,
            fresh_body_excerpt=excerpt,
            reason="explicit_opt_out_suppression",
        )

    # Layer 4: Score ONLY the fresh text + subject for OEM specification inquiries.
    scored_text = f"{subject_lower}\n{fresh_lower}"
    alloy_hits = sum(
        1 for tok in ("cw511l", "<0.25% pb", "0.25% pb", "low-lead", "lead-free", "en 12165", "nsf/ansi", "brass")
        if tok in scored_text
    )
    spec_hits = sum(
        1 for tok in ("oem", "spec", "datasheet", "drawing", "tolerance", "manifold", "valve", "pn16", "pn25", "dn15", "cert")
        if tok in scored_text
    )
    ask_hits = sum(
        1 for tok in ("send", "share", "provide", "confirm", "need", "require", "request", "can you", "please")
        if tok in scored_text
    )

    if alloy_hits >= 1 and spec_hits >= 1:
        confidence = min(0.97, round(0.68 + 0.08 * min(alloy_hits, 2) + 0.06 * min(spec_hits, 2) + 0.04 * min(ask_hits, 2), 2))
        return TriageDecision(
            message_id=msg_id,
            category="human_reply",
            intent="request_specs",
            confidence=max(confidence, 0.84),
            route_to_review=True,
            skip_review_queue=False,
            suppress_recipient=False,
            requires_human_signoff=True,
            quoted_text_stripped=stripped,
            fresh_body_excerpt=excerpt,
            reason="buyer_spec_inquiry_above_threshold",
        )

    if any(tok in scored_text for tok in ("price", "quote", "rfq", "moq", "sample")):
        return TriageDecision(
            message_id=msg_id,
            category="human_reply",
            intent="commercial_inquiry",
            confidence=0.82,
            route_to_review=True,
            skip_review_queue=False,
            suppress_recipient=False,
            requires_human_signoff=True,
            quoted_text_stripped=stripped,
            fresh_body_excerpt=excerpt,
            reason="commercial_rfq_requires_human_signoff",
        )

    return TriageDecision(
        message_id=msg_id,
        category="human_reply",
        intent="general_reply",
        confidence=0.45,
        route_to_review=True,
        skip_review_queue=False,
        suppress_recipient=False,
        requires_human_signoff=False,
        quoted_text_stripped=stripped,
        fresh_body_excerpt=excerpt,
        reason="low_confidence_human_review",
    )


@dataclass(frozen=True)
class CohortStopRules:
    max_permanent_bounce_rate: float = 0.05
    max_opt_out_rate: float = 0.02
    max_uncertain_rate: float = 0.03
    min_spec_reply_rate: float = 0.04

    def __post_init__(self) -> None:
        _strict_rate(self.max_permanent_bounce_rate, "max_permanent_bounce_rate")
        _strict_rate(self.max_opt_out_rate, "max_opt_out_rate")
        _strict_rate(self.max_uncertain_rate, "max_uncertain_rate")
        _strict_rate(self.min_spec_reply_rate, "min_spec_reply_rate")


@dataclass(frozen=True)
class RsiCohortSnapshot:
    cohort_id: str
    variant_id: str
    window_hours: int
    snapshot_frozen: bool
    attempted_total: int
    scraper_rejected: int
    egress_deferred: int
    throttled_451: int
    uncertain_unknown: int
    delivered_n: int
    permanent_bounces: int
    opt_out_complaints: int
    verified_spec_replies: int


@dataclass(frozen=True)
class RsiCohortDecision:
    allow_promotion: bool
    campaign_halted: bool
    status: str
    cohort_id: str
    variant_id: str
    delivered_n: int
    permanent_bounce_rate: float
    opt_out_rate: float
    uncertain_rate: float
    spec_reply_rate: float
    breached_rules: tuple[str, ...]
    reason: str


def evaluate_rsi_cohort(
    snapshot: RsiCohortSnapshot,
    stop_rules: CohortStopRules | None = None,
) -> RsiCohortDecision:
    """Gate 5a: enforce 72h frozen snapshot, n>=30 denominator, and pre-registered stop rules."""
    if type(snapshot) is not RsiCohortSnapshot:
        raise TypeError("Expected an RsiCohortSnapshot")
    cohort_id = _nonempty(snapshot.cohort_id, "cohort_id")
    variant_id = _nonempty(snapshot.variant_id, "variant_id")
    window_hours = _strict_int(snapshot.window_hours, "window_hours", minimum=0)
    if type(snapshot.snapshot_frozen) is not bool:
        raise TypeError("snapshot_frozen must be a bool")

    attempted = _strict_int(snapshot.attempted_total, "attempted_total")
    scraper_rejected = _strict_int(snapshot.scraper_rejected, "scraper_rejected")
    egress_deferred = _strict_int(snapshot.egress_deferred, "egress_deferred")
    throttled_451 = _strict_int(snapshot.throttled_451, "throttled_451")
    uncertain_unknown = _strict_int(snapshot.uncertain_unknown, "uncertain_unknown")
    delivered_n = _strict_int(snapshot.delivered_n, "delivered_n")
    perm_bounces = _strict_int(snapshot.permanent_bounces, "permanent_bounces")
    opt_outs = _strict_int(snapshot.opt_out_complaints, "opt_out_complaints")
    spec_replies = _strict_int(snapshot.verified_spec_replies, "verified_spec_replies")

    if (
        scraper_rejected + egress_deferred + throttled_451 + uncertain_unknown + delivered_n > attempted
        or perm_bounces > delivered_n
        or opt_outs > delivered_n
        or spec_replies > delivered_n
    ):
        raise ValueError("Cohort counts violate denominator invariants")

    rules = CohortStopRules() if stop_rules is None else stop_rules
    denom = max(1, delivered_n)
    bounce_rate = round(perm_bounces / denom, 4)
    opt_out_rate = round(opt_outs / denom, 4)
    uncertain_denom = max(1, delivered_n + uncertain_unknown)
    uncertain_rate = round(uncertain_unknown / uncertain_denom, 4)
    spec_rate = round(spec_replies / denom, 4)

    breaches: list[str] = []
    if delivered_n > 0 and bounce_rate > rules.max_permanent_bounce_rate:
        breaches.append(f"permanent_bounce_rate:{bounce_rate:.4f}>{rules.max_permanent_bounce_rate:.4f}")
    if delivered_n > 0 and opt_out_rate > rules.max_opt_out_rate:
        breaches.append(f"opt_out_rate:{opt_out_rate:.4f}>{rules.max_opt_out_rate:.4f}")
    if (delivered_n + uncertain_unknown) > 0 and uncertain_rate > rules.max_uncertain_rate:
        breaches.append(f"uncertain_rate:{uncertain_rate:.4f}>{rules.max_uncertain_rate:.4f}")

    if breaches:
        return RsiCohortDecision(
            allow_promotion=False,
            campaign_halted=True,
            status="stopped_rule_breach",
            cohort_id=cohort_id,
            variant_id=variant_id,
            delivered_n=delivered_n,
            permanent_bounce_rate=bounce_rate,
            opt_out_rate=opt_out_rate,
            uncertain_rate=uncertain_rate,
            spec_reply_rate=spec_rate,
            breached_rules=tuple(breaches),
            reason="preregistered_stop_rule_breached",
        )

    if window_hours < DEFAULT_WINDOW_HOURS or not snapshot.snapshot_frozen:
        return RsiCohortDecision(
            allow_promotion=False,
            campaign_halted=False,
            status="hold_snapshot_open",
            cohort_id=cohort_id,
            variant_id=variant_id,
            delivered_n=delivered_n,
            permanent_bounce_rate=bounce_rate,
            opt_out_rate=opt_out_rate,
            uncertain_rate=uncertain_rate,
            spec_reply_rate=spec_rate,
            breached_rules=(),
            reason="requires_72h_frozen_snapshot",
        )

    if delivered_n < MIN_COHORT_N:
        return RsiCohortDecision(
            allow_promotion=False,
            campaign_halted=False,
            status="hold_insufficient_n",
            cohort_id=cohort_id,
            variant_id=variant_id,
            delivered_n=delivered_n,
            permanent_bounce_rate=bounce_rate,
            opt_out_rate=opt_out_rate,
            uncertain_rate=uncertain_rate,
            spec_reply_rate=spec_rate,
            breached_rules=(),
            reason=f"denominator_n_{delivered_n}_below_{MIN_COHORT_N}",
        )

    if spec_rate < rules.min_spec_reply_rate:
        return RsiCohortDecision(
            allow_promotion=False,
            campaign_halted=False,
            status="hold_low_signal",
            cohort_id=cohort_id,
            variant_id=variant_id,
            delivered_n=delivered_n,
            permanent_bounce_rate=bounce_rate,
            opt_out_rate=opt_out_rate,
            uncertain_rate=uncertain_rate,
            spec_reply_rate=spec_rate,
            breached_rules=(),
            reason="spec_reply_rate_below_promotion_floor",
        )

    return RsiCohortDecision(
        allow_promotion=True,
        campaign_halted=False,
        status="cohort_promoted",
        cohort_id=cohort_id,
        variant_id=variant_id,
        delivered_n=delivered_n,
        permanent_bounce_rate=bounce_rate,
        opt_out_rate=opt_out_rate,
        uncertain_rate=uncertain_rate,
        spec_reply_rate=spec_rate,
        breached_rules=(),
        reason="72h_frozen_n30_and_stop_rules_passed",
    )


@dataclass(frozen=True)
class OutboundDraft:
    draft_id: str
    prospect_email: str
    body: str
    contains_quote: bool = False
    contains_cert: bool = False
    contains_spec_promise: bool = False
    human_signoff_id: str | None = None
    human_reviewer: str | None = None


@dataclass(frozen=True)
class SignoffDecision:
    allowed: bool
    status: str
    draft_id: str
    requires_human_signoff: bool
    detected_commitments: tuple[str, ...]
    signoff_id: str | None
    reason: str


def evaluate_outbound_signoff(draft: OutboundDraft) -> SignoffDecision:
    """Gate 5b: require explicit human signoff before sending any quote, cert, or spec commitment."""
    if type(draft) is not OutboundDraft:
        raise TypeError("Expected an OutboundDraft")
    draft_id = _nonempty(draft.draft_id, "draft_id")
    _nonempty(draft.prospect_email, "prospect_email")
    body = _nonempty(draft.body, "body")
    lower = body.lower()

    commitments: list[str] = []
    if draft.contains_quote or re.search(
        r"(?:\$\s*\d|\busd\b|\beur\b|\bfob\b|\bcif\b|\bmoq\b|\bunit price\b|\bquotes?\b|\bpricing\b)", lower
    ):
        commitments.append("quote")
    if draft.contains_cert or re.search(
        r"(?:\biso\s*9001\b|\bnsf/ansi(?:\s*\d+)?\b|\bwras\b|\brohs\b|\ben\s*12165\b|"
        r"\breach\s+(?:compliance|declaration|cert\w*)\b|\b(?:material|test|compliance)\s+cert\w*\b|"
        r"\bcertificat(?:e|ion)s?\b)",
        lower,
    ):
        commitments.append("cert")
    if draft.contains_spec_promise or re.search(
        r"(?:\bcw511l\b|0\.25%\s*pb|\blead-free\b|\bpn\s*(?:16|25)\b|\btolerances?\b|\bpressure rating\b)",
        lower,
    ):
        commitments.append("spec_promise")

    if not commitments:
        return SignoffDecision(
            allowed=True,
            status="approved_no_commitment",
            draft_id=draft_id,
            requires_human_signoff=False,
            detected_commitments=(),
            signoff_id=None,
            reason="no_quote_cert_or_spec_promise",
        )

    has_id = isinstance(draft.human_signoff_id, str) and bool(draft.human_signoff_id.strip())
    has_reviewer = isinstance(draft.human_reviewer, str) and bool(draft.human_reviewer.strip())
    if has_id and has_reviewer:
        return SignoffDecision(
            allowed=True,
            status="approved_with_signoff",
            draft_id=draft_id,
            requires_human_signoff=True,
            detected_commitments=tuple(commitments),
            signoff_id=draft.human_signoff_id.strip(),
            reason="human_signoff_verified",
        )

    return SignoffDecision(
        allowed=False,
        status="blocked_requires_human_signoff",
        draft_id=draft_id,
        requires_human_signoff=True,
        detected_commitments=tuple(commitments),
        signoff_id=None,
        reason="quote_cert_spec_requires_human_signoff",
    )


def decision_dict(decision) -> dict:
    """Serialize any outreach gate decision dataclass into plain JSON-friendly primitives."""
    return asdict(decision)
