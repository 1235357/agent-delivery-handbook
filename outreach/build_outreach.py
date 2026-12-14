"""Build deterministic synthetic fixtures, SVGs, and interactive HTML for Case 05."""
from dataclasses import asdict
import hashlib
import json
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import xml.etree.ElementTree as ET

from outreach_gate import (
    BRAND_NAME,
    InboundEmail,
    OutboundDraft,
    OutreachSendGate,
    RsiCohortSnapshot,
    SmtpOutcome,
    decision_dict,
    evaluate_outbound_signoff,
    evaluate_rsi_cohort,
    triage_inbound_reply,
    validate_prospect_address,
)

ROOT = Path(__file__).resolve().parent
WINDOW_HOUR = "2026-12-14T08"


def svg_safe() -> bytes:
    """Render crisp Qingzhi-palette SVG for a cleared B2B outreach & RSI gate pipeline."""
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 280">\n'
        '<title>Northbay Valve Works B2B Outreach Gate Cleared</title>\n'
        '<rect width="460" height="280" fill="#fafaf8"/>\n'
        '<rect x="0" y="0" width="460" height="4" fill="#002fa7"/>\n'
        '<text x="20" y="28" font-family="Arial,sans-serif" font-size="11" font-weight="bold" '
        'letter-spacing="1.2" fill="#002fa7">NORTHBAY VALVE WORKS // 5 GATES CLEARED</text>\n'
        '<rect x="20" y="44" width="170" height="46" fill="#ffffff" stroke="#002fa7" stroke-width="1.8"/>\n'
        '<text x="32" y="64" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#002fa7">1. HYGIENE + MX OK</text>\n'
        '<text x="32" y="80" font-family="monospace" font-size="10" fill="#525250">andina-plumbing.example</text>\n'
        '<rect x="20" y="102" width="170" height="46" fill="#ffffff" stroke="#002fa7" stroke-width="1.8"/>\n'
        '<text x="32" y="122" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#002fa7">2. PRE-RESERVE &lt;= 20/HR</text>\n'
        '<text x="32" y="138" font-family="monospace" font-size="10" fill="#525250">250 OK · 0 suppressed</text>\n'
        '<rect x="20" y="160" width="170" height="46" fill="#ffffff" stroke="#002fa7" stroke-width="1.8"/>\n'
        '<text x="32" y="180" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#002fa7">3. HYBRID TRIAGE</text>\n'
        '<text x="32" y="196" font-family="monospace" font-size="10" fill="#525250">CW511L &lt;0.25% Pb (0.97)</text>\n'
        '<rect x="20" y="218" width="170" height="44" fill="#e6edfa" stroke="#002fa7" stroke-width="1.8"/>\n'
        '<text x="105" y="244" text-anchor="middle" font-family="Arial,sans-serif" font-size="11" font-weight="bold" '
        'fill="#002fa7">NDR &amp; CSAT ISOLATED</text>\n'
        '<rect x="210" y="44" width="230" height="218" fill="#ffffff" stroke="#d4d4d0" stroke-width="1.5"/>\n'
        '<rect x="210" y="44" width="230" height="34" fill="#002fa7"/>\n'
        '<text x="224" y="66" font-family="Arial,sans-serif" font-size="12.5" font-weight="bold" '
        'fill="#ffffff">COHORT &amp; SIGNOFF VERIFIED</text>\n'
        '<g font-family="monospace" font-size="11">\n'
        '<text x="224" y="100" fill="#525250">WINDOW</text><text x="304" y="100" font-weight="bold" fill="#0a0a0a">72h frozen</text>\n'
        '<text x="224" y="122" fill="#525250">COHORT N</text><text x="304" y="122" font-weight="bold" fill="#0a0a0a">42 (&gt;= 30 min)</text>\n'
        '<text x="224" y="144" fill="#525250">BOUNCE</text><text x="304" y="144" font-weight="bold" fill="#0a0a0a">2.4% (&lt;= 5.0%)</text>\n'
        '<text x="224" y="166" fill="#525250">SPEC LEAD</text><text x="304" y="166" font-weight="bold" fill="#0a0a0a">9.5% (&gt;= 4.0%)</text>\n'
        '<text x="224" y="188" fill="#525250">SIGNOFF</text><text x="304" y="188" font-weight="bold" fill="#0a0a0a">SIG-NB-204 OK</text>\n'
        '</g>\n'
        '<rect x="224" y="206" width="202" height="40" fill="#ffd500" stroke="#0a0a0a" stroke-width="1.5"/>\n'
        '<text x="325" y="230" text-anchor="middle" font-family="Arial,sans-serif" font-size="10.5" font-weight="bold" '
        'fill="#0a0a0a">SAFE VARIANT · RELEASE ALLOWED</text>\n'
        '</svg>\n'
    ).encode("utf-8")
    ET.fromstring(svg)
    return svg


def svg_blocked() -> bytes:
    """Render crisp Qingzhi-palette SVG for an isolated or blocked B2B outreach fault."""
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 280">\n'
        '<title>Northbay Valve Works Outreach Gate Isolated Fault</title>\n'
        '<rect width="460" height="280" fill="#fafaf8"/>\n'
        '<rect x="0" y="0" width="460" height="4" fill="#c2410c"/>\n'
        '<text x="20" y="28" font-family="Arial,sans-serif" font-size="11" font-weight="bold" '
        'letter-spacing="1.2" fill="#c2410c">NORTHBAY VALVE WORKS // FAULT ISOLATED</text>\n'
        '<rect x="20" y="44" width="170" height="98" fill="#fee8de" stroke="#c2410c" stroke-width="2" stroke-dasharray="6 4"/>\n'
        '<text x="32" y="68" font-family="Arial,sans-serif" font-size="11.5" font-weight="bold" fill="#c2410c">BOUNDARY FENCE HIT</text>\n'
        '<text x="32" y="90" font-family="monospace" font-size="10.5" fill="#0a0a0a">450 socks(192.0.2.10)</text>\n'
        '<text x="32" y="108" font-family="monospace" font-size="10.5" fill="#0a0a0a">asset@16.14.0.js / 451</text>\n'
        '<text x="32" y="126" font-family="monospace" font-size="10.5" fill="#c2410c">send_unknown / n &lt; 30</text>\n'
        '<rect x="20" y="156" width="170" height="106" fill="#ffffff" stroke="#0a0a0a" stroke-width="1.8"/>\n'
        '<text x="32" y="178" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#0a0a0a">NON-CONTAGIOUS</text>\n'
        '<text x="32" y="200" font-family="monospace" font-size="10" fill="#525250">Egress timeout != 550</text>\n'
        '<text x="32" y="218" font-family="monospace" font-size="10" fill="#525250">554 NDR != spec lead</text>\n'
        '<text x="32" y="236" font-family="monospace" font-size="10" fill="#525250">CSAT != review queue</text>\n'
        '<text x="32" y="252" font-family="monospace" font-size="10" fill="#002fa7">Recipient protected</text>\n'
        '<rect x="210" y="44" width="230" height="218" fill="#ffffff" stroke="#c2410c" stroke-width="1.5"/>\n'
        '<rect x="210" y="44" width="230" height="34" fill="#c2410c"/>\n'
        '<text x="224" y="66" font-family="Arial,sans-serif" font-size="12.5" font-weight="bold" '
        'fill="#ffffff">PROMOTION / SEND HELD</text>\n'
        '<g font-family="monospace" font-size="11">\n'
        '<text x="224" y="100" fill="#525250">450 EGRESS</text><text x="312" y="100" font-weight="bold" fill="#002fa7">Not suppressed</text>\n'
        '<text x="224" y="122" fill="#525250">UNKNOWN</text><text x="312" y="122" font-weight="bold" fill="#c2410c">Resend fenced</text>\n'
        '<text x="224" y="144" fill="#525250">RSI GATE</text><text x="312" y="144" font-weight="bold" fill="#0a0a0a">72h &amp; n&gt;=30</text>\n'
        '<text x="224" y="166" fill="#525250">QUOTE/SPEC</text><text x="312" y="166" font-weight="bold" fill="#c2410c">Signoff needed</text>\n'
        '<text x="224" y="188" fill="#525250">ACTION</text><text x="312" y="188" font-weight="bold" fill="#0a0a0a">Fail closed</text>\n'
        '</g>\n'
        '<rect x="224" y="206" width="202" height="40" fill="#fee8de" stroke="#c2410c" stroke-width="1.5"/>\n'
        '<text x="325" y="230" text-anchor="middle" font-family="Arial,sans-serif" font-size="10.5" font-weight="bold" '
        'fill="#c2410c">ISOLATED · ZERO SILENT DRIFT</text>\n'
        '</svg>\n'
    ).encode("utf-8")
    ET.fromstring(svg)
    return svg


def _run_prospect_mode(mode: str) -> dict:
    samples = {
        "valid_andina": "procurement@andina-plumbing.example",
        "asset_js": "asset@16.14.0.js",
        "asset_svg": "logo@header.svg",
        "no_mx": "buyer@no-mx-prospect.example",
    }
    if mode not in samples:
        raise ValueError(f"Unsupported prospect mode: {mode}")
    return decision_dict(validate_prospect_address(samples[mode]))


def _run_smtp_mode(mode: str) -> dict:
    recipient = "procurement@andina-plumbing.example"
    with TemporaryDirectory() as tmp:
        db_path = Path(tmp) / "outreach.sqlite"
        if mode == "smtp_250":
            with OutreachSendGate(db_path, max_sends_per_hour=20) as gate:
                res = gate.reserve_send(
                    send_id="snd-nb-001",
                    prospect_email=recipient,
                    campaign_id="cmp-cw511l",
                    window_hour=WINDOW_HOUR,
                )
                out = gate.record_smtp_outcome(
                    send_id="snd-nb-001",
                    outcome=SmtpOutcome(recipient, 250, "250 2.0.0 OK queued as nb-2501"),
                )
                return {
                    "mode": mode,
                    "allowed": True,
                    "disposition": out.disposition,
                    "fault_layer": "none",
                    "suppressed_recipient": gate.is_suppressed(recipient),
                    "resend_safe": out.resend_safe,
                    "retry_blocked_status": None,
                    "used_in_window": out.used_in_window,
                    "ceiling": res.ceiling,
                    "reason": out.reason,
                    "diagnostic": "250 2.0.0 OK queued as nb-2501",
                }

        if mode == "socks_450":
            diag = "450 4.0.0 relay error: socks-server(/192.0.2.10:1080) connection timed out"
            with OutreachSendGate(db_path, max_sends_per_hour=20) as gate:
                gate.reserve_send(
                    send_id="snd-nb-002",
                    prospect_email=recipient,
                    campaign_id="cmp-cw511l",
                    window_hour=WINDOW_HOUR,
                )
                out = gate.record_smtp_outcome(
                    send_id="snd-nb-002",
                    outcome=SmtpOutcome(recipient, 450, diag, proxy_hop="192.0.2.10:1080"),
                )
                retry_res = gate.reserve_send(
                    send_id="snd-nb-002",
                    prospect_email=recipient,
                    campaign_id="cmp-cw511l",
                    window_hour=WINDOW_HOUR,
                    now_ts=10,
                )
                return {
                    "mode": mode,
                    "allowed": False,
                    "disposition": out.disposition,
                    "fault_layer": "egress_proxy",
                    "suppressed_recipient": gate.is_suppressed(recipient),
                    "resend_safe": out.resend_safe and retry_res.allowed,
                    "retry_blocked_status": retry_res.status,
                    "used_in_window": out.used_in_window,
                    "ceiling": retry_res.ceiling,
                    "reason": out.reason,
                    "diagnostic": diag,
                }

        if mode == "bounce_550":
            diag = "550 5.1.1 No Such User Here"
            with OutreachSendGate(db_path, max_sends_per_hour=20) as gate:
                gate.reserve_send(
                    send_id="snd-nb-003",
                    prospect_email=recipient,
                    campaign_id="cmp-cw511l",
                    window_hour=WINDOW_HOUR,
                )
                out = gate.record_smtp_outcome(
                    send_id="snd-nb-003",
                    outcome=SmtpOutcome(recipient, 550, diag),
                )
                retry_res = gate.reserve_send(
                    send_id="snd-nb-003b",
                    prospect_email=recipient,
                    campaign_id="cmp-cw511l",
                    window_hour=WINDOW_HOUR,
                    now_ts=10,
                )
                return {
                    "mode": mode,
                    "allowed": False,
                    "disposition": out.disposition,
                    "fault_layer": "recipient_mailbox",
                    "suppressed_recipient": gate.is_suppressed(recipient),
                    "resend_safe": out.resend_safe,
                    "retry_blocked_status": retry_res.status,
                    "used_in_window": out.used_in_window,
                    "ceiling": retry_res.ceiling,
                    "reason": out.reason,
                    "diagnostic": diag,
                }

        if mode == "throttle_451":
            diag = "451 MI:SFQ pre-acceptance rate throttle, try again later"
            with OutreachSendGate(db_path, max_sends_per_hour=20) as gate:
                res = gate.reserve_send(
                    send_id="snd-nb-004",
                    prospect_email=recipient,
                    campaign_id="cmp-cw511l",
                    window_hour=WINDOW_HOUR,
                )
                out = gate.record_smtp_outcome(
                    send_id="snd-nb-004",
                    outcome=SmtpOutcome(recipient, 451, diag),
                )
                return {
                    "mode": mode,
                    "allowed": False,
                    "disposition": out.disposition,
                    "fault_layer": "provider_throttle",
                    "suppressed_recipient": gate.is_suppressed(recipient),
                    "resend_safe": out.resend_safe,
                    "retry_blocked_status": None,
                    "used_in_window": out.used_in_window,
                    "ceiling": res.ceiling,
                    "reason": out.reason,
                    "diagnostic": diag,
                }

        if mode == "pacing_cap":
            with OutreachSendGate(db_path, max_sends_per_hour=3) as gate:
                for idx, addr in enumerate((
                    "sourcing@pacific-fixtures.example",
                    "oem@nordic-sanitary.example",
                    "sales@northbay-valves.example",
                ), 1):
                    gate.reserve_send(
                        send_id=f"snd-cap-{idx}",
                        prospect_email=addr,
                        campaign_id="cmp-cw511l",
                        window_hour=WINDOW_HOUR,
                    )
                blocked = gate.reserve_send(
                    send_id="snd-cap-4",
                    prospect_email=recipient,
                    campaign_id="cmp-cw511l",
                    window_hour=WINDOW_HOUR,
                )
                return {
                    "mode": mode,
                    "allowed": False,
                    "disposition": blocked.status,
                    "fault_layer": "hourly_pacing_ceiling",
                    "suppressed_recipient": gate.is_suppressed(recipient),
                    "resend_safe": True,
                    "retry_blocked_status": blocked.status,
                    "used_in_window": blocked.used_in_window,
                    "ceiling": blocked.ceiling,
                    "reason": blocked.reason,
                    "diagnostic": f"Pre-reserve ceiling {blocked.used_in_window}/{blocked.ceiling} reached before SMTP connect",
                }

        if mode == "send_unknown":
            diag = "UNCERTAIN_RESULT: socket EOF after DATA before 250 reply"
            with OutreachSendGate(db_path, max_sends_per_hour=20) as gate:
                res = gate.reserve_send(
                    send_id="snd-nb-006",
                    prospect_email=recipient,
                    campaign_id="cmp-cw511l",
                    window_hour=WINDOW_HOUR,
                )
                out = gate.record_smtp_outcome(
                    send_id="snd-nb-006",
                    outcome=SmtpOutcome(recipient, None, diag, post_data_eof=True),
                )
                blocked = gate.reserve_send(
                    send_id="snd-nb-006",
                    prospect_email=recipient,
                    campaign_id="cmp-cw511l",
                    window_hour=WINDOW_HOUR,
                    now_ts=10,
                )
                return {
                    "mode": mode,
                    "allowed": False,
                    "disposition": out.disposition,
                    "fault_layer": "post_data_boundary",
                    "suppressed_recipient": gate.is_suppressed(recipient),
                    "resend_safe": out.resend_safe,
                    "retry_blocked_status": blocked.status,
                    "used_in_window": out.used_in_window,
                    "ceiling": res.ceiling,
                    "reason": blocked.reason,
                    "diagnostic": diag,
                }

    raise ValueError(f"Unsupported smtp mode: {mode}")


def _run_reply_mode(mode: str) -> dict:
    messages = {
        "buyer_spec": InboundEmail(
            message_id="inb-01",
            sender="procurement@andina-plumbing.example",
            subject="Re: Northbay Valve Works CW511L manifold inquiry",
            body=(
                "Hi Northbay Valve Works team,\n"
                "Please share the OEM datasheet and machining tolerances for your CW511L <0.25% Pb "
                "low-lead brass valve manifold.\n\n"
                "On Mon, Dec 14, 2026 wrote:\n"
                "> Northbay Valve Works supplies CW511L OEM manifolds."
            ),
        ),
        "ndr_554": InboundEmail(
            message_id="inb-02",
            sender="postmaster@relay.andina-plumbing.example",
            subject="Undeliverable: Northbay Valve Works CW511L brass OEM spec",
            body=(
                "554 5.4.14 Hop count exceeded - possible mail loop.\n"
                "Diagnostic-Code: smtp; 554 5.4.14 Hop count exceeded\n\n"
                "-----Original Message-----\n"
                "Subject: CW511L <0.25% Pb low-lead brass OEM spec & quote"
            ),
            content_type="multipart/report; report-type=delivery-status",
        ),
        "helpdesk_csat": InboundEmail(
            message_id="inb-03",
            sender="no-reply@nordic-sanitary.example",
            subject="Ticket #4012 received - How did we do?",
            body=(
                "Your support request is logged under ticket #4012. "
                "CSAT survey: How did we do today? Do not reply to this automated notice.\n\n"
                "> Original message: CW511L brass valve catalog"
            ),
            auto_submitted="auto-replied",
        ),
        "opt_out": InboundEmail(
            message_id="inb-04",
            sender="sourcing@pacific-fixtures.example",
            subject="Re: Northbay Valve Works intro",
            body=(
                "Please unsubscribe and remove us from your outreach list.\n\n"
                "On Mon wrote:\n"
                "> CW511L <0.25% Pb brass OEM spec"
            ),
        ),
    }
    if mode not in messages:
        raise ValueError(f"Unsupported reply mode: {mode}")
    return decision_dict(triage_inbound_reply(messages[mode]))


def _run_cohort_mode(mode: str) -> dict:
    snapshots = {
        "cohort_pass": RsiCohortSnapshot(
            cohort_id="coh-2026w50",
            variant_id="var-b2-cw511l",
            window_hours=72,
            snapshot_frozen=True,
            attempted_total=48,
            scraper_rejected=2,
            egress_deferred=3,
            throttled_451=1,
            uncertain_unknown=0,
            delivered_n=42,
            permanent_bounces=1,
            opt_out_complaints=0,
            verified_spec_replies=4,
        ),
        "cohort_open_36h": RsiCohortSnapshot(
            cohort_id="coh-2026w50",
            variant_id="var-b2-cw511l",
            window_hours=36,
            snapshot_frozen=False,
            attempted_total=40,
            scraper_rejected=2,
            egress_deferred=2,
            throttled_451=1,
            uncertain_unknown=0,
            delivered_n=35,
            permanent_bounces=1,
            opt_out_complaints=0,
            verified_spec_replies=3,
        ),
        "cohort_small_n18": RsiCohortSnapshot(
            cohort_id="coh-2026w50",
            variant_id="var-b2-cw511l",
            window_hours=72,
            snapshot_frozen=True,
            attempted_total=28,
            scraper_rejected=6,
            egress_deferred=3,
            throttled_451=1,
            uncertain_unknown=0,
            delivered_n=18,
            permanent_bounces=0,
            opt_out_complaints=0,
            verified_spec_replies=3,
        ),
        "cohort_stop_bounce": RsiCohortSnapshot(
            cohort_id="coh-2026w50",
            variant_id="var-b2-cw511l",
            window_hours=72,
            snapshot_frozen=True,
            attempted_total=38,
            scraper_rejected=2,
            egress_deferred=2,
            throttled_451=2,
            uncertain_unknown=0,
            delivered_n=32,
            permanent_bounces=3,
            opt_out_complaints=0,
            verified_spec_replies=2,
        ),
    }
    if mode not in snapshots:
        raise ValueError(f"Unsupported cohort mode: {mode}")
    return decision_dict(evaluate_rsi_cohort(snapshots[mode]))


def _run_signoff_mode(mode: str) -> dict:
    quote_body = (
        "Northbay Valve Works can supply CW511L <0.25% Pb OEM brass manifolds with ISO 9001 "
        "material certificate at USD 14.20 FOB (MOQ 500 units)."
    )
    drafts = {
        "safe_followup": OutboundDraft(
            draft_id="dr-nb-01",
            prospect_email="sourcing@pacific-fixtures.example",
            body="Hello Pacific Fixtures team, wanted to check whether you received our Northbay Valve Works overview.",
        ),
        "unsigned_quote_spec": OutboundDraft(
            draft_id="dr-nb-02",
            prospect_email="procurement@andina-plumbing.example",
            body=quote_body,
        ),
        "signed_quote_spec": OutboundDraft(
            draft_id="dr-nb-03",
            prospect_email="procurement@andina-plumbing.example",
            body=quote_body,
            human_signoff_id="SIG-NB-204",
            human_reviewer="Commercial & QA Lead",
        ),
    }
    if mode not in drafts:
        raise ValueError(f"Unsupported signoff mode: {mode}")
    return decision_dict(evaluate_outbound_signoff(drafts[mode]))


def build_snapshot() -> dict:
    """Compute all five B2B outreach gate matrices and 15 interactive presets."""
    prospect_modes = {
        m: _run_prospect_mode(m)
        for m in ("valid_andina", "asset_js", "asset_svg", "no_mx")
    }
    smtp_modes = {
        m: _run_smtp_mode(m)
        for m in ("smtp_250", "socks_450", "bounce_550", "throttle_451", "pacing_cap", "send_unknown")
    }
    reply_modes = {
        m: _run_reply_mode(m)
        for m in ("buyer_spec", "ndr_554", "helpdesk_csat", "opt_out")
    }
    cohort_modes = {
        m: _run_cohort_mode(m)
        for m in ("cohort_pass", "cohort_open_36h", "cohort_small_n18", "cohort_stop_bounce")
    }
    signoff_modes = {
        m: _run_signoff_mode(m)
        for m in ("safe_followup", "unsigned_quote_spec", "signed_quote_spec")
    }

    preset_specs = [
        ("clean_signed_release", "01 Verified OEM release with human signoff",
         "valid_andina", "smtp_250", "buyer_spec", "cohort_pass", "signed_quote_spec",
         "MX verified, 250 OK within pacing, buyer CW511L <0.25% Pb inquiry triaged (>=0.80), 72h n=42 cohort passed, and signoff SIG-NB-204 verified."),
        ("clean_intro_followup", "02 Safe intro follow-up (no commitment)",
         "valid_andina", "smtp_250", "buyer_spec", "cohort_pass", "safe_followup",
         "A pure overview follow-up with zero quote, cert, or spec promise ships without extra signoff once upstream gates clear."),
        ("helpdesk_csat_skip", "03 Helpdesk ticket #4012 / CSAT auto-ack skipped",
         "valid_andina", "smtp_250", "helpdesk_csat", "cohort_pass", "safe_followup",
         "no-reply@ helpdesk ticket #4012 / CSAT survey is classified automated and skips the human review queue without suppressing the account."),
        ("egress_socks_450", "04 450 socks-server(/192.0.2.10:1080) timeout isolated",
         "valid_andina", "socks_450", "buyer_spec", "cohort_pass", "signed_quote_spec",
         "Transient proxy timeout isolates at egress_proxy: recipient suppression stays FALSE and pre-acceptance retry stays safe."),
        ("permanent_550_bounce", "05 550 5.1.1 No Such User suppresses recipient",
         "valid_andina", "bounce_550", "buyer_spec", "cohort_pass", "signed_quote_spec",
         "Permanent 550 5.1.1 bounce records recipient in suppressed_recipients and blocks future retries."),
        ("scraper_asset_js", "06 Scraper artifact asset@16.14.0.js rejected",
         "asset_js", "smtp_250", "buyer_spec", "cohort_pass", "signed_quote_spec",
         "Static-asset extension (.js) is rejected pre-send before consuming hourly SMTP capacity."),
        ("scraper_asset_svg", "07 Static asset logo@header.svg rejected",
         "asset_svg", "smtp_250", "buyer_spec", "cohort_pass", "signed_quote_spec",
         "Image/stylesheet scraped addresses (.svg/.png/.css) fail Gate 1 deterministically."),
        ("missing_mx_domain", "08 Missing MX record rejected pre-send",
         "no_mx", "smtp_250", "buyer_spec", "cohort_pass", "signed_quote_spec",
         "Domain without MX hosts fails Gate 1 before SMTP dialing."),
        ("ndr_554_misdirection", "09 postmaster@ 554 5.4.14 NDR beats quoted specs",
         "valid_andina", "smtp_250", "ndr_554", "cohort_pass", "signed_quote_spec",
         "Even when quoted outbound text contains CW511L <0.25% Pb spec words, NDR precedence classifies postmaster@ 554 5.4.14 as a bounce."),
        ("opt_out_unsubscribe", "10 Unsubscribe opt-out suppresses account",
         "valid_andina", "smtp_250", "opt_out", "cohort_pass", "signed_quote_spec",
         "Explicit unsubscribe on the fresh reply triggers immediate suppression while stripping quoted thread context."),
        ("pacing_ceiling_hit", "11 Pre-reserve ceiling (SMTP_MAX_SENDS_PER_HOUR)",
         "valid_andina", "pacing_cap", "buyer_spec", "cohort_pass", "signed_quote_spec",
         "SQLite pre-reservation blocks send #4 once 3/3 hourly slots are reserved before network connect."),
        ("throttle_451_mi_sfq", "12 451 MI:SFQ pre-acceptance throttle",
         "valid_andina", "throttle_451", "buyer_spec", "cohort_pass", "signed_quote_spec",
         "Pre-acceptance 451 MI:SFQ releases the quota slot, avoids suppressing the buyer, and signals rate backoff."),
        ("uncertain_send_unknown", "13 UNCERTAIN_RESULT send_unknown fence",
         "valid_andina", "send_unknown", "buyer_spec", "cohort_pass", "signed_quote_spec",
         "Socket EOF after DATA leaves delivery uncertain: Gate 2 enters send_unknown and blocks automatic resends until reconciled."),
        ("rsi_window_open_36h", "14 Open 36h snapshot held before 72h freeze",
         "valid_andina", "smtp_250", "buyer_spec", "cohort_open_36h", "signed_quote_spec",
         "RSI cohort promotion is held until the full 72h observation snapshot is frozen."),
        ("rsi_insufficient_n18", "15 Insufficient denominator (n=18 < 30) held",
         "valid_andina", "smtp_250", "buyer_spec", "cohort_small_n18", "signed_quote_spec",
         "After stripping scraper artifacts and egress defers, delivered_n=18 is below the n>=30 promotion gate."),
    ]
    # Add stop-rule and signoff presets cleanly if desired — let's include both!
    preset_specs.extend([
        ("rsi_stop_rule_breach", "16 Stop rule breached (bounce 9.4% > 5.0%)",
         "valid_andina", "smtp_250", "buyer_spec", "cohort_stop_bounce", "signed_quote_spec",
         "Pre-registered permanent bounce stop rule halts the campaign automatically before variant promotion."),
        ("unsigned_quote_cert_spec", "17 Quote / ISO 9001 cert / CW511L without signoff",
         "valid_andina", "smtp_250", "buyer_spec", "cohort_pass", "unsigned_quote_spec",
         "Any outbound quote, certification, or alloy spec promise without verified human signoff is blocked at Gate 5."),
    ])

    presets = []
    for pid, title, p_mode, s_mode, r_mode, c_mode, g_mode, note in preset_specs:
        p_dec = prospect_modes[p_mode]
        s_dec = smtp_modes[s_mode]
        r_dec = reply_modes[r_mode]
        c_dec = cohort_modes[c_mode]
        g_dec = signoff_modes[g_mode]
        all_pass = bool(
            p_dec["allowed"]
            and s_dec["allowed"]
            and not r_dec["suppress_recipient"]
            and c_dec["allow_promotion"]
            and g_dec["allowed"]
        )
        presets.append(
            {
                "id": pid,
                "title": title,
                "note": note,
                "prospect_mode": p_mode,
                "smtp_mode": s_mode,
                "reply_mode": r_mode,
                "cohort_mode": c_mode,
                "signoff_mode": g_mode,
                "all_pass": all_pass,
                "prospect": p_dec,
                "smtp": s_dec,
                "reply": r_dec,
                "cohort": c_dec,
                "signoff": g_dec,
            }
        )

    safe_svg = svg_safe()
    blocked_svg = svg_blocked()
    return {
        "brand": BRAND_NAME,
        "presets": presets,
        "matrix": {
            "prospect": prospect_modes,
            "smtp": smtp_modes,
            "reply": reply_modes,
            "cohort": cohort_modes,
            "signoff": signoff_modes,
        },
        "artifacts": {
            "outreach-safe.svg": hashlib.sha256(safe_svg).hexdigest(),
            "outreach-blocked.svg": hashlib.sha256(blocked_svg).hexdigest(),
        },
    }


def write_outputs() -> dict:
    snapshot = build_snapshot()
    (ROOT / "outreach-safe.svg").write_bytes(svg_safe())
    (ROOT / "outreach-blocked.svg").write_bytes(svg_blocked())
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
