"""Offline unit tests for Case 05: Northbay Valve Works B2B outreach & RSI gates."""
import base64
from concurrent.futures import ThreadPoolExecutor
from dataclasses import replace
import hashlib
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Barrier
import unittest
import xml.etree.ElementTree as ET

from outreach_gate import (
    BRAND_NAME,
    DEFAULT_MX_RECORDS,
    SPEC_CONFIDENCE_THRESHOLD,
    CohortStopRules,
    InboundEmail,
    OutboundDraft,
    OutreachSendGate,
    RsiCohortSnapshot,
    SmtpOutcome,
    classify_smtp_outcome,
    evaluate_outbound_signoff,
    evaluate_rsi_cohort,
    triage_inbound_reply,
    validate_prospect_address,
)

WINDOW = "2026-12-14T08"
VALID_COHORT = RsiCohortSnapshot(
    cohort_id="coh-nb-2026w50",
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
)


class TestProspectAndMxHygiene(unittest.TestCase):
    def test_accepts_synthetic_oem_buyer_domains_with_mx(self):
        for email in (
            "procurement@andina-plumbing.example",
            "Sourcing@Pacific-Fixtures.Example",
            "oem@nordic-sanitary.example",
        ):
            with self.subTest(email=email):
                res = validate_prospect_address(email)
                self.assertTrue(res.allowed)
                self.assertEqual(res.status, "verified_recipient")
                self.assertFalse(res.is_static_asset)
                self.assertTrue(res.mx_present)
                self.assertGreaterEqual(len(res.mx_hosts), 1)

    def test_rejects_static_asset_js_package_version_email(self):
        res = validate_prospect_address("asset@16.14.0.js")
        self.assertFalse(res.allowed)
        self.assertEqual(res.status, "rejected_static_asset")
        self.assertTrue(res.is_static_asset)
        self.assertFalse(res.mx_present)
        self.assertIn(".js", res.reason)

    def test_rejects_css_svg_png_and_numeric_ip_traps(self):
        for bad in (
            "bundle@vendor.min.css",
            "logo@header.svg",
            "badge@icon.png",
            "probe@192.0.2.10",
        ):
            with self.subTest(bad=bad):
                res = validate_prospect_address(bad)
                self.assertFalse(res.allowed)
                self.assertEqual(res.status, "rejected_static_asset")
                self.assertTrue(res.is_static_asset)

    def test_rejects_missing_mx_and_invalid_syntax(self):
        no_mx = validate_prospect_address("buyer@no-mx-prospect.example")
        self.assertFalse(no_mx.allowed)
        self.assertEqual(no_mx.status, "rejected_no_mx")
        self.assertFalse(no_mx.is_static_asset)
        self.assertFalse(no_mx.mx_present)

        for bad_syntax in ("", "no-at-sign.example", "two@@andina-plumbing.example", "bad space@andina-plumbing.example"):
            with self.subTest(bad_syntax=bad_syntax):
                syn = validate_prospect_address(bad_syntax)
                self.assertFalse(syn.allowed)
                self.assertEqual(syn.status, "rejected_syntax")

    def test_rejected_scraper_artifact_consumes_zero_hourly_quota(self):
        with TemporaryDirectory() as tmp:
            db = Path(tmp) / "outreach.sqlite"
            with OutreachSendGate(db, max_sends_per_hour=2) as gate:
                bad = gate.reserve_send(
                    send_id="snd-bad-1",
                    prospect_email="asset@16.14.0.js",
                    campaign_id="cmp-1",
                    window_hour=WINDOW,
                )
                self.assertFalse(bad.allowed)
                self.assertFalse(bad.slot_reserved)
                self.assertEqual(bad.used_in_window, 0)
                ok = gate.reserve_send(
                    send_id="snd-ok-1",
                    prospect_email="procurement@andina-plumbing.example",
                    campaign_id="cmp-1",
                    window_hour=WINDOW,
                )
                self.assertTrue(ok.allowed)
                self.assertEqual(ok.used_in_window, 1)


class TestSmtpEgressAndPacingFence(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.db_path = Path(tmp.name) / "outreach.sqlite"
        self.gate = OutreachSendGate(self.db_path, max_sends_per_hour=4)
        self.addCleanup(lambda: self.gate.close())

    def restart(self, max_sends_per_hour=4):
        self.gate.close()
        self.gate = OutreachSendGate(self.db_path, max_sends_per_hour=max_sends_per_hour)

    def test_450_socks_timeout_never_suppresses_recipient_and_allows_retry(self):
        recipient = "procurement@andina-plumbing.example"
        diag = "450 4.0.0 relay error: socks-server(/192.0.2.10:1080) connection timed out"
        r1 = self.gate.reserve_send(send_id="snd-450", prospect_email=recipient, campaign_id="cmp-a", window_hour=WINDOW)
        self.assertTrue(r1.allowed)
        out = self.gate.record_smtp_outcome(
            send_id="snd-450",
            outcome=SmtpOutcome(recipient, 450, diag, proxy_hop="192.0.2.10:1080"),
        )
        self.assertEqual(out.disposition, "transient_egress_defer")
        self.assertFalse(out.suppressed)
        self.assertTrue(out.resend_safe)
        self.assertEqual(out.used_in_window, 0)
        self.assertFalse(self.gate.is_suppressed(recipient))
        self.assertEqual(self.gate.suppressed_list(), [])

        self.restart()
        r2 = self.gate.reserve_send(
            send_id="snd-450", prospect_email=recipient, campaign_id="cmp-a", window_hour=WINDOW, now_ts=10
        )
        self.assertTrue(r2.allowed)
        self.assertTrue(r2.slot_reserved)

    def test_550_permanent_bounce_suppresses_recipient_across_restart(self):
        recipient = "sourcing@pacific-fixtures.example"
        self.assertTrue(
            self.gate.reserve_send(send_id="snd-550", prospect_email=recipient, campaign_id="cmp-a", window_hour=WINDOW).allowed
        )
        out = self.gate.record_smtp_outcome(
            send_id="snd-550",
            outcome=SmtpOutcome(recipient, 550, "550 5.1.1 No Such User"),
        )
        self.assertEqual(out.disposition, "permanent_suppress")
        self.assertTrue(out.suppressed)
        self.assertFalse(out.resend_safe)

        self.restart()
        self.assertTrue(self.gate.is_suppressed(recipient))
        blocked = self.gate.reserve_send(
            send_id="snd-550-new", prospect_email=recipient, campaign_id="cmp-b", window_hour=WINDOW, now_ts=20
        )
        self.assertFalse(blocked.allowed)
        self.assertEqual(blocked.status, "blocked_suppressed")

    def test_451_mi_sfq_is_pre_acceptance_throttle_not_suppression(self):
        recipient = "oem@nordic-sanitary.example"
        self.assertTrue(
            self.gate.reserve_send(send_id="snd-451", prospect_email=recipient, campaign_id="cmp-a", window_hour=WINDOW).allowed
        )
        out = self.gate.record_smtp_outcome(
            send_id="snd-451",
            outcome=SmtpOutcome(recipient, 451, "451 MI:SFQ pre-acceptance rate throttle"),
        )
        self.assertEqual(out.disposition, "pre_acceptance_throttle")
        self.assertFalse(out.suppressed)
        self.assertTrue(out.resend_safe)
        self.assertFalse(out.requires_reconciliation)
        self.assertEqual(out.used_in_window, 0)
        self.assertFalse(self.gate.is_suppressed(recipient))

        retry = self.gate.reserve_send(
            send_id="snd-451", prospect_email=recipient, campaign_id="cmp-a", window_hour=WINDOW, now_ts=30
        )
        self.assertTrue(retry.allowed)

    def test_uncertain_result_arms_non_resendable_fence_for_same_and_new_send_ids(self):
        recipient = "procurement@andina-plumbing.example"
        self.assertTrue(
            self.gate.reserve_send(send_id="snd-unk-1", prospect_email=recipient, campaign_id="cmp-cw", window_hour=WINDOW).allowed
        )
        out = self.gate.record_smtp_outcome(
            send_id="snd-unk-1",
            outcome=SmtpOutcome(recipient, None, "UNCERTAIN_RESULT: socket EOF after DATA", post_data_eof=True),
        )
        self.assertEqual(out.disposition, "send_unknown")
        self.assertFalse(out.suppressed)
        self.assertFalse(out.resend_safe)
        self.assertTrue(out.requires_reconciliation)
        self.assertEqual(out.used_in_window, 1)

        self.restart()
        same_id = self.gate.reserve_send(
            send_id="snd-unk-1", prospect_email=recipient, campaign_id="cmp-cw", window_hour=WINDOW, now_ts=15
        )
        self.assertFalse(same_id.allowed)
        self.assertEqual(same_id.status, "blocked_send_unknown")

        fresh_id = self.gate.reserve_send(
            send_id="snd-unk-2", prospect_email=recipient, campaign_id="cmp-cw", window_hour=WINDOW, now_ts=16
        )
        self.assertFalse(fresh_id.allowed)
        self.assertEqual(fresh_id.status, "blocked_send_unknown")

    def test_reconcile_send_unknown_false_lifts_fence_with_evidence(self):
        recipient = "procurement@andina-plumbing.example"
        self.gate.reserve_send(send_id="snd-rec-1", prospect_email=recipient, campaign_id="cmp-cw", window_hour=WINDOW)
        self.gate.record_smtp_outcome(
            send_id="snd-rec-1",
            outcome=SmtpOutcome(recipient, None, "UNCERTAIN_RESULT: post-DATA timeout", post_data_eof=True),
        )
        reconciled = self.gate.reconcile_send_unknown(
            send_id="snd-rec-1",
            provider_confirmed=False,
            evidence_ref="mx-journal-absent-01",
        )
        self.assertEqual(reconciled["status"], "reconciled_not_sent")
        resumed = self.gate.reserve_send(
            send_id="snd-rec-1", prospect_email=recipient, campaign_id="cmp-cw", window_hour=WINDOW, now_ts=25
        )
        self.assertTrue(resumed.allowed)

    def test_reconcile_send_unknown_true_prevents_duplicate_send(self):
        recipient = "procurement@andina-plumbing.example"
        self.gate.reserve_send(send_id="snd-rec-2", prospect_email=recipient, campaign_id="cmp-cw", window_hour=WINDOW)
        self.gate.record_smtp_outcome(
            send_id="snd-rec-2",
            outcome=SmtpOutcome(recipient, None, "UNCERTAIN_RESULT: EOF", post_data_eof=True),
        )
        reconciled = self.gate.reconcile_send_unknown(
            send_id="snd-rec-2",
            provider_confirmed=True,
            evidence_ref="mx-receipt-250-confirmed",
        )
        self.assertEqual(reconciled["status"], "sent_confirmed")
        dup = self.gate.reserve_send(
            send_id="snd-rec-2", prospect_email=recipient, campaign_id="cmp-cw", window_hour=WINDOW, now_ts=30
        )
        self.assertFalse(dup.allowed)
        self.assertEqual(dup.status, "blocked_duplicate")

    def test_pre_reserve_hourly_pacing_ceiling_under_concurrency(self):
        barrier = Barrier(8)
        domains = ("andina-plumbing.example", "pacific-fixtures.example", "nordic-sanitary.example", "northbay-valves.example")

        def worker(idx: int):
            email = f"buyer{idx}@{domains[idx % len(domains)]}"
            with OutreachSendGate(self.db_path, max_sends_per_hour=4) as w:
                barrier.wait(timeout=5)
                return w.reserve_send(
                    send_id=f"snd-race-{idx}",
                    prospect_email=email,
                    campaign_id="cmp-race",
                    window_hour=WINDOW,
                )

        with ThreadPoolExecutor(max_workers=8) as pool:
            decisions = list(pool.map(worker, range(8)))

        self.assertEqual(sum(d.allowed for d in decisions), 4)
        self.assertEqual(sum(d.status == "blocked_pacing" for d in decisions), 4)

    def test_new_hour_window_allows_reservations_after_prior_window_full(self):
        for i in range(4):
            self.assertTrue(
                self.gate.reserve_send(
                    send_id=f"snd-h1-{i}",
                    prospect_email=f"b{i}@andina-plumbing.example",
                    campaign_id="cmp-h",
                    window_hour="2026-12-14T08",
                ).allowed
            )
        capped = self.gate.reserve_send(
            send_id="snd-h1-4",
            prospect_email="b4@andina-plumbing.example",
            campaign_id="cmp-h",
            window_hour="2026-12-14T08",
        )
        self.assertFalse(capped.allowed)
        self.assertEqual(capped.status, "blocked_pacing")

        next_hour = self.gate.reserve_send(
            send_id="snd-h2-0",
            prospect_email="b4@andina-plumbing.example",
            campaign_id="cmp-h",
            window_hour="2026-12-14T09",
        )
        self.assertTrue(next_hour.allowed)

    def test_classifier_direct_mapping_for_250_and_4xx_and_5xx(self):
        ok = classify_smtp_outcome(SmtpOutcome("oem@nordic-sanitary.example", 250, "250 2.0.0 OK"))
        self.assertEqual(ok.disposition, "sent_confirmed")
        self.assertFalse(ok.suppress_recipient)
        temp = classify_smtp_outcome(SmtpOutcome("oem@nordic-sanitary.example", 421, "421 Try again later"))
        self.assertEqual(temp.disposition, "transient_defer")
        self.assertFalse(temp.suppress_recipient)
        self.assertTrue(temp.resend_safe)
        perm = classify_smtp_outcome(SmtpOutcome("oem@nordic-sanitary.example", 554, "554 5.4.14 Hop count exceeded"))
        self.assertEqual(perm.disposition, "permanent_suppress")
        self.assertTrue(perm.suppress_recipient)


class TestHybridReplyTriage(unittest.TestCase):
    def test_postmaster_554_ndr_beats_quoted_spec_tokens(self):
        msg = InboundEmail(
            message_id="m-ndr-1",
            sender="postmaster@relay.andina-plumbing.example",
            subject="Undeliverable: CW511L <0.25% Pb OEM quote",
            body=(
                "Delivery has failed to these recipients.\n"
                "554 5.4.14 Hop count exceeded - possible mail loop\n\n"
                "-----Original Message-----\n"
                "Please review our CW511L <0.25% Pb low-lead brass OEM spec datasheet and quote."
            ),
            content_type="multipart/report; report-type=delivery-status",
        )
        dec = triage_inbound_reply(msg)
        self.assertEqual(dec.category, "bounce")
        self.assertEqual(dec.intent, "ndr_bounce")
        self.assertFalse(dec.route_to_review)
        self.assertTrue(dec.skip_review_queue)
        self.assertTrue(dec.suppress_recipient)

    def test_transient_ndr_delay_does_not_suppress_recipient(self):
        msg = InboundEmail(
            message_id="m-ndr-450",
            sender="mailer-daemon@relay.pacific-fixtures.example",
            subject="Delivery delayed: Northbay Valve Works",
            body="450 4.4.1 Connection timed out while relaying; will keep retrying.",
            content_type="multipart/report; report-type=delivery-status",
        )
        dec = triage_inbound_reply(msg)
        self.assertEqual(dec.category, "bounce_transient")
        self.assertFalse(dec.suppress_recipient)
        self.assertTrue(dec.skip_review_queue)

    def test_noreply_helpdesk_ticket_4012_and_csat_skip_review_queue(self):
        ticket = InboundEmail(
            message_id="m-auto-1",
            sender="no-reply@nordic-sanitary.example",
            subject="Support ticket #4012 received",
            body="Your message generated ticket #4012. CSAT survey: How did we do? Rate your experience.",
            auto_submitted="auto-replied",
        )
        dec = triage_inbound_reply(ticket)
        self.assertEqual(dec.category, "automated")
        self.assertEqual(dec.intent, "auto_ack_or_csat")
        self.assertFalse(dec.route_to_review)
        self.assertTrue(dec.skip_review_queue)
        self.assertFalse(dec.suppress_recipient)

    def test_legitimate_cw511l_low_lead_brass_oem_inquiry_exceeds_0_80(self):
        inquiry = InboundEmail(
            message_id="m-buyer-1",
            sender="procurement@andina-plumbing.example",
            subject="Re: CW511L brass valve components",
            body=(
                "Hello Northbay team,\n"
                "Could you share the datasheet and tolerances for your CW511L <0.25% Pb "
                "low-lead brass OEM valve manifold?\n\n"
                "On Mon, Dec 14, 2026 wrote:\n"
                "> Northbay Valve Works introduction"
            ),
        )
        dec = triage_inbound_reply(inquiry)
        self.assertEqual(dec.category, "human_reply")
        self.assertEqual(dec.intent, "request_specs")
        self.assertGreaterEqual(dec.confidence, SPEC_CONFIDENCE_THRESHOLD)
        self.assertTrue(dec.route_to_review)
        self.assertFalse(dec.skip_review_queue)
        self.assertFalse(dec.suppress_recipient)
        self.assertTrue(dec.quoted_text_stripped)

    def test_opt_out_ignores_quoted_spec_words_and_suppresses(self):
        opt = InboundEmail(
            message_id="m-opt-1",
            sender="sourcing@pacific-fixtures.example",
            subject="Re: Brass manifold catalog",
            body=(
                "Please unsubscribe us from this mailing list.\n\n"
                "On Mon wrote:\n"
                "> CW511L <0.25% Pb OEM brass valve specifications"
            ),
        )
        dec = triage_inbound_reply(opt)
        self.assertEqual(dec.category, "opt_out")
        self.assertEqual(dec.intent, "unsubscribe")
        self.assertTrue(dec.suppress_recipient)
        self.assertFalse(dec.route_to_review)

    def test_generic_human_ack_stays_below_spec_confidence_threshold(self):
        ack = InboundEmail(
            message_id="m-gen-1",
            sender="oem@nordic-sanitary.example",
            subject="Re: Intro",
            body="Thanks, received your note.\n\nOn Mon wrote:\n> CW511L <0.25% Pb OEM specs",
        )
        dec = triage_inbound_reply(ack)
        self.assertEqual(dec.category, "human_reply")
        self.assertEqual(dec.intent, "general_reply")
        self.assertLess(dec.confidence, SPEC_CONFIDENCE_THRESHOLD)

    def test_human_buyer_quoting_bounce_markers_routes_to_review_without_suppression(self):
        quoted_cases = (
            (
                "m-q-angle",
                "New request",
                "Please send the CW511L valve datasheet.\n> Delivery has failed: 550 5.1.1",
                "request_specs",
            ),
            (
                "m-q-on-wrote",
                "Re",
                "Can you quote 12 units?\nOn Monday Chris wrote:\nDelivery has failed",
                "commercial_inquiry",
            ),
            (
                "m-q-orig-msg",
                "Re",
                "Can I get a sample?\n-----Original Message-----\n550 5.1.1",
                "commercial_inquiry",
            ),
        )
        for msg_id, subject, body, expected_intent in quoted_cases:
            with self.subTest(msg_id=msg_id):
                dec = triage_inbound_reply(
                    InboundEmail(
                        message_id=msg_id,
                        sender="buyer@factory.example",
                        subject=subject,
                        body=body,
                    )
                )
                self.assertEqual(dec.category, "human_reply")
                self.assertEqual(dec.intent, expected_intent)
                self.assertTrue(dec.route_to_review)
                self.assertFalse(dec.skip_review_queue)
                self.assertFalse(dec.suppress_recipient)
                self.assertTrue(dec.quoted_text_stripped)

    def test_opt_out_quoting_550_stays_opt_out_not_bounce(self):
        dec = triage_inbound_reply(
            InboundEmail(
                message_id="m-opt-q550",
                sender="buyer@factory.example",
                subject="Re",
                body="Please stop emailing us.\n> 550 5.1.1",
            )
        )
        self.assertEqual(dec.category, "opt_out")
        self.assertEqual(dec.intent, "unsubscribe")
        self.assertFalse(dec.route_to_review)
        self.assertTrue(dec.skip_review_queue)
        self.assertTrue(dec.suppress_recipient)

    def test_helpdesk_auto_ack_quoting_550_stays_automated_without_suppression(self):
        dec = triage_inbound_reply(
            InboundEmail(
                message_id="m-auto-q550",
                sender="desk@factory.example",
                subject="Re",
                body="Ticket #44\n> 550 5.1.1",
                auto_submitted="auto-replied",
            )
        )
        self.assertEqual(dec.category, "automated")
        self.assertEqual(dec.intent, "auto_ack_or_csat")
        self.assertFalse(dec.route_to_review)
        self.assertTrue(dec.skip_review_queue)
        self.assertFalse(dec.suppress_recipient)

    def test_human_buyer_mentioning_550_error_for_quote_routes_to_review(self):
        dec = triage_inbound_reply(
            InboundEmail(
                message_id="m-fresh-550",
                sender="buyer@factory.example",
                subject="Re",
                body="I got this error: 550 5.1.1. Please send a quote.",
            )
        )
        self.assertEqual(dec.category, "human_reply")
        self.assertEqual(dec.intent, "commercial_inquiry")
        self.assertTrue(dec.route_to_review)
        self.assertFalse(dec.skip_review_queue)
        self.assertFalse(dec.suppress_recipient)

    def test_human_buyer_quoting_unsubscribe_routes_to_review(self):
        dec = triage_inbound_reply(
            InboundEmail(
                message_id="m-q-unsub",
                sender="buyer@factory.example",
                subject="Re",
                body="We fixed the issue. Can we get a sample?\n> Unsubscribe",
            )
        )
        self.assertEqual(dec.category, "human_reply")
        self.assertEqual(dec.intent, "commercial_inquiry")
        self.assertTrue(dec.route_to_review)
        self.assertFalse(dec.skip_review_queue)
        self.assertFalse(dec.suppress_recipient)

    def test_inline_ndr_requires_fresh_dsn_header_or_subject_and_yields_to_auto_or_opt_out(self):
        dsn_perm = triage_inbound_reply(
            InboundEmail(
                message_id="m-inline-perm",
                sender="relay-notice@factory.example",
                subject="Mail notice",
                body="Action: failed\nDiagnostic-Code: smtp; 550 5.1.1",
            )
        )
        self.assertEqual(dsn_perm.category, "bounce")
        self.assertTrue(dsn_perm.suppress_recipient)

        dsn_temp = triage_inbound_reply(
            InboundEmail(
                message_id="m-inline-temp",
                sender="relay-notice@factory.example",
                subject="Mail notice",
                body="Action: failed\nDiagnostic-Code: smtp; 450 4.4.1 temporary error",
            )
        )
        self.assertEqual(dsn_temp.category, "bounce_transient")
        self.assertFalse(dsn_temp.suppress_recipient)

        subj_ndr = triage_inbound_reply(
            InboundEmail(
                message_id="m-inline-subj",
                sender="relay-notice@factory.example",
                subject="Undeliverable: Valve catalog",
                body="550 5.1.1 recipient rejected",
            )
        )
        self.assertEqual(subj_ndr.category, "bounce")
        self.assertTrue(subj_ndr.suppress_recipient)

        auto_wins = triage_inbound_reply(
            InboundEmail(
                message_id="m-inline-auto",
                sender="desk@factory.example",
                subject="Delivery has failed",
                body="Ticket #55 received.",
                auto_submitted="auto-replied",
            )
        )
        self.assertEqual(auto_wins.category, "automated")
        self.assertFalse(auto_wins.suppress_recipient)

        opt_out_wins = triage_inbound_reply(
            InboundEmail(
                message_id="m-inline-opt",
                sender="buyer@factory.example",
                subject="Delivery has failed",
                body="Please stop emailing us.",
            )
        )
        self.assertEqual(opt_out_wins.category, "opt_out")
        self.assertTrue(opt_out_wins.suppress_recipient)

    def test_reply_or_fwd_ndr_subject_with_buyer_cw511l_request_routes_to_human_review(self):
        for idx, subj in enumerate(
            (
                "Re: Delivery has failed",
                "  re: Undeliverable: Alloy inquiry",
                "Fwd: Delivery Status Notification",
                "FW: Delivery has failed",
            ),
            1,
        ):
            with self.subTest(subject=subj):
                dec = triage_inbound_reply(
                    InboundEmail(
                        message_id=f"m-re-ndr-human-{idx}",
                        sender="procurement@andina-plumbing.example",
                        subject=subj,
                        body=(
                            "We fixed our mail gateway — please send the CW511L PN25 manifold "
                            "datasheet and MOQ quote.\n\n"
                            "On Mon, Dec 14, 2026 wrote:\n"
                            "> Delivery has failed\n"
                            "> Diagnostic-Code: smtp; 550 5.1.1"
                        ),
                    )
                )
                self.assertEqual(dec.category, "human_reply")
                self.assertEqual(dec.intent, "request_specs")
                self.assertGreaterEqual(dec.confidence, SPEC_CONFIDENCE_THRESHOLD)
                self.assertTrue(dec.route_to_review)
                self.assertFalse(dec.skip_review_queue)
                self.assertFalse(dec.suppress_recipient)
                self.assertTrue(dec.requires_human_signoff)
                self.assertTrue(dec.quoted_text_stripped)

    def test_reply_or_fwd_ndr_subject_with_fresh_dsn_header_or_code_classifies_as_bounce(self):
        with_diag = triage_inbound_reply(
            InboundEmail(
                message_id="m-re-ndr-diag-550",
                sender="relay-notice@factory.example",
                subject="Re: Delivery has failed",
                body="Diagnostic-Code: smtp; 550 5.1.1 No such user",
            )
        )
        self.assertEqual(with_diag.category, "bounce")
        self.assertEqual(with_diag.intent, "ndr_bounce")
        self.assertFalse(with_diag.route_to_review)
        self.assertTrue(with_diag.skip_review_queue)
        self.assertTrue(with_diag.suppress_recipient)

        with_code = triage_inbound_reply(
            InboundEmail(
                message_id="m-fwd-ndr-code-550",
                sender="relay-notice@factory.example",
                subject="  Fwd: Undeliverable: Alloy inquiry",
                body="550 5.1.1 Recipient mailbox unavailable",
            )
        )
        self.assertEqual(with_code.category, "bounce")
        self.assertTrue(with_code.suppress_recipient)

        with_temp_code = triage_inbound_reply(
            InboundEmail(
                message_id="m-re-ndr-code-450",
                sender="relay-notice@factory.example",
                subject="Re: Delivery has failed",
                body="450 4.4.1 Temporary relay congestion; retrying",
            )
        )
        self.assertEqual(with_temp_code.category, "bounce_transient")
        self.assertFalse(with_temp_code.suppress_recipient)


class TestRsiCohortAndHumanSignoff(unittest.TestCase):
    def test_promotes_72h_frozen_cohort_with_n_at_least_30(self):
        dec = evaluate_rsi_cohort(VALID_COHORT)
        self.assertTrue(dec.allow_promotion)
        self.assertFalse(dec.campaign_halted)
        self.assertEqual(dec.status, "cohort_promoted")
        self.assertEqual(dec.delivered_n, 42)
        self.assertEqual(dec.breached_rules, ())

        boundary = replace(VALID_COHORT, attempted_total=36, delivered_n=30, permanent_bounces=1, verified_spec_replies=2)
        b_dec = evaluate_rsi_cohort(boundary)
        self.assertTrue(b_dec.allow_promotion)

    def test_holds_open_or_sub_72h_snapshot(self):
        unfrozen = evaluate_rsi_cohort(replace(VALID_COHORT, snapshot_frozen=False))
        self.assertFalse(unfrozen.allow_promotion)
        self.assertEqual(unfrozen.status, "hold_snapshot_open")

        short_win = evaluate_rsi_cohort(replace(VALID_COHORT, window_hours=71))
        self.assertFalse(short_win.allow_promotion)
        self.assertEqual(short_win.status, "hold_snapshot_open")

    def test_holds_cohort_when_delivered_n_below_30(self):
        small = evaluate_rsi_cohort(replace(VALID_COHORT, attempted_total=35, delivered_n=29))
        self.assertFalse(small.allow_promotion)
        self.assertFalse(small.campaign_halted)
        self.assertEqual(small.status, "hold_insufficient_n")
        self.assertEqual(small.delivered_n, 29)

    def test_halts_campaign_when_stop_rules_breached(self):
        high_bounce = evaluate_rsi_cohort(replace(VALID_COHORT, permanent_bounces=3))
        self.assertFalse(high_bounce.allow_promotion)
        self.assertTrue(high_bounce.campaign_halted)
        self.assertEqual(high_bounce.status, "stopped_rule_breach")
        self.assertTrue(any(r.startswith("permanent_bounce_rate:") for r in high_bounce.breached_rules))

        high_optout = evaluate_rsi_cohort(replace(VALID_COHORT, opt_out_complaints=2))
        self.assertTrue(high_optout.campaign_halted)
        self.assertTrue(any(r.startswith("opt_out_rate:") for r in high_optout.breached_rules))

        high_uncertain = evaluate_rsi_cohort(replace(VALID_COHORT, attempted_total=52, uncertain_unknown=3))
        self.assertTrue(high_uncertain.campaign_halted)
        self.assertTrue(any(r.startswith("uncertain_rate:") for r in high_uncertain.breached_rules))

    def test_holds_low_signal_and_rejects_invalid_cohort_invariants(self):
        low_sig = evaluate_rsi_cohort(replace(VALID_COHORT, verified_spec_replies=1), CohortStopRules(min_spec_reply_rate=0.05))
        self.assertFalse(low_sig.allow_promotion)
        self.assertEqual(low_sig.status, "hold_low_signal")

        with self.assertRaises(TypeError):
            evaluate_rsi_cohort(replace(VALID_COHORT, snapshot_frozen="yes"))  # type: ignore[arg-type]
        with self.assertRaises(ValueError):
            evaluate_rsi_cohort(replace(VALID_COHORT, window_hours=True))  # type: ignore[arg-type]
        with self.assertRaises(ValueError):
            evaluate_rsi_cohort(replace(VALID_COHORT, permanent_bounces=50))

    def test_blocks_quote_cert_or_spec_promise_without_human_signoff(self):
        for body, expected_commit in (
            ("Unit price USD 14.20 FOB, MOQ 500.", "quote"),
            ("Includes ISO 9001 and EN 12165 material certificate.", "cert"),
            ("Machined from CW511L <0.25% Pb lead-free brass.", "spec_promise"),
        ):
            with self.subTest(expected_commit=expected_commit):
                draft = OutboundDraft("dr-block", "procurement@andina-plumbing.example", body)
                dec = evaluate_outbound_signoff(draft)
                self.assertFalse(dec.allowed)
                self.assertEqual(dec.status, "blocked_requires_human_signoff")
                self.assertTrue(dec.requires_human_signoff)
                self.assertIn(expected_commit, dec.detected_commitments)
                self.assertIsNone(dec.signoff_id)

    def test_allows_signed_promise_and_harmless_followup_without_false_positive_reach(self):
        harmless = OutboundDraft(
            draft_id="dr-safe",
            prospect_email="sourcing@pacific-fixtures.example",
            body="Wanted to reach out and share the Northbay Valve Works catalog overview.",
        )
        h_dec = evaluate_outbound_signoff(harmless)
        self.assertTrue(h_dec.allowed)
        self.assertEqual(h_dec.status, "approved_no_commitment")
        self.assertFalse(h_dec.requires_human_signoff)
        self.assertEqual(h_dec.detected_commitments, ())

        signed = OutboundDraft(
            draft_id="dr-signed",
            prospect_email="procurement@andina-plumbing.example",
            body="Quote USD 14.20 FOB for CW511L <0.25% Pb manifolds with ISO 9001 certificate.",
            human_signoff_id="SIG-NB-204",
            human_reviewer="Commercial & QA Lead",
        )
        s_dec = evaluate_outbound_signoff(signed)
        self.assertTrue(s_dec.allowed)
        self.assertEqual(s_dec.status, "approved_with_signoff")
        self.assertEqual(s_dec.signoff_id, "SIG-NB-204")


class TestOutreachSnapshotBuilder(unittest.TestCase):
    def test_snapshot_presets_and_matrices_match_invariants(self):
        from build_outreach import build_snapshot

        snap = build_snapshot()
        self.assertEqual(snap["brand"], BRAND_NAME)
        self.assertEqual(len(snap["presets"]), 17)
        self.assertEqual(sum(p["all_pass"] for p in snap["presets"]), 3)
        self.assertEqual(snap["matrix"]["prospect"]["asset_js"]["status"], "rejected_static_asset")
        self.assertFalse(snap["matrix"]["smtp"]["socks_450"]["suppressed_recipient"])
        self.assertTrue(snap["matrix"]["smtp"]["bounce_550"]["suppressed_recipient"])
        self.assertEqual(snap["matrix"]["smtp"]["send_unknown"]["retry_blocked_status"], "blocked_send_unknown")
        self.assertEqual(snap["matrix"]["reply"]["ndr_554"]["category"], "bounce")
        self.assertEqual(snap["matrix"]["reply"]["helpdesk_csat"]["category"], "automated")
        self.assertGreaterEqual(snap["matrix"]["reply"]["buyer_spec"]["confidence"], 0.80)
        self.assertEqual(snap["matrix"]["cohort"]["cohort_small_n18"]["status"], "hold_insufficient_n")
        self.assertEqual(snap["matrix"]["signoff"]["unsigned_quote_spec"]["status"], "blocked_requires_human_signoff")

    def test_snapshot_svgs_are_valid_xml_with_matching_sha256(self):
        from build_outreach import build_snapshot, svg_blocked, svg_safe

        snap = build_snapshot()
        safe = svg_safe()
        blocked = svg_blocked()
        ET.fromstring(safe)
        ET.fromstring(blocked)
        self.assertEqual(snap["artifacts"]["outreach-safe.svg"], hashlib.sha256(safe).hexdigest())
        self.assertEqual(snap["artifacts"]["outreach-blocked.svg"], hashlib.sha256(blocked).hexdigest())

    def test_snapshot_contains_no_real_company_or_ip_tokens(self):
        from build_outreach import build_snapshot

        blob = json.dumps(build_snapshot(), ensure_ascii=False).lower()
        self.assertIn("northbay valve works", blob)
        self.assertIn("192.0.2.10", blob)
        self.assertTrue(all(domain.endswith(".example") for domain in DEFAULT_MX_RECORDS))
        for encoded in (b"MTkyLjE2OC4=", b"bmItamh3eQ==", b"amh3eQ==", b"amluaG9uZw==", b"amluaG9tZQ=="):
            self.assertNotIn(base64.b64decode(encoded).decode("ascii"), blob)


if __name__ == "__main__":
    unittest.main()
