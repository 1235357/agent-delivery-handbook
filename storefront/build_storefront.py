"""Build deterministic synthetic fixtures, SVGs, and interactive HTML for Case 04."""
from dataclasses import replace
import hashlib
import json
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import xml.etree.ElementTree as ET

from storefront_gate import (
    FulfillmentClaim,
    PrintOrder,
    SupplierProvenance,
    WebhookGate,
    decision_dict,
    evaluate_fulfillment,
    evaluate_print_manifest,
    sign_webhook_payload,
)

ROOT = Path(__file__).resolve().parent
SECRET = b"harbor-synthetic-webhook-secret-2026"
SHOP = "harbor-print-works.example"
ARTWORK_SHA256 = hashlib.sha256(b"harbor-print-works-synthetic-artwork-v4").hexdigest()

US_PROVENANCE = SupplierProvenance(
    sku="HPW-SLATE6PRO-CASE",
    region="US",
    origin="Harbor East Print Hub (US-East)",
    dispatch_window="3-5 business days",
    evidence_ref="prov-hpw-us-04",
    verified=True,
)

SLATE6_PROVENANCE = SupplierProvenance(
    sku="HPW-SLATE6-CASE",
    region="US",
    origin="Harbor East Print Hub (US-East)",
    dispatch_window="3-5 business days",
    evidence_ref="prov-hpw-us-04",
    verified=True,
)

BASE_ORDER = PrintOrder(
    order_id="ord-hpw-401",
    sku="HPW-SLATE6PRO-CASE",
    device_model="Slate-6 Pro",
    design_id="harbor-crest",
    design_revision=4,
    expected_design_revision=4,
    artwork_sha256=ARTWORK_SHA256,
    dpi=300,
    safe_area_ok=True,
)


def svg_valid() -> bytes:
    """Render crisp Qingzhi-palette SVG for a verified Slate-6 Pro print manifest."""
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 280">\n'
        '<title>Harbor Print Works Slate-6 Pro Verified Print Shell</title>\n'
        '<rect width="460" height="280" fill="#fafaf8"/>\n'
        '<rect x="0" y="0" width="460" height="4" fill="#002fa7"/>\n'
        '<text x="20" y="28" font-family="Arial,sans-serif" font-size="11" font-weight="bold" '
        'letter-spacing="1.2" fill="#002fa7">HARBOR PRINT WORKS // GATE C VERIFIED</text>\n'
        '<rect x="24" y="42" width="152" height="218" rx="18" fill="#ffffff" stroke="#0a0a0a" stroke-width="2.5"/>\n'
        '<rect x="38" y="54" width="52" height="28" rx="8" fill="#f2f2ef" stroke="#0a0a0a" stroke-width="1.8"/>\n'
        '<circle cx="52" cy="68" r="5.5" fill="#0a0a0a"/>\n'
        '<circle cx="74" cy="68" r="5.5" fill="#0a0a0a"/>\n'
        '<rect x="36" y="92" width="128" height="154" fill="#e6edfa" stroke="#002fa7" '
        'stroke-width="1.6" stroke-dasharray="5 4"/>\n'
        '<path d="M46 184 Q78 150 100 184 T154 184" fill="none" stroke="#002fa7" stroke-width="6"/>\n'
        '<circle cx="132" cy="130" r="16" fill="#ffd500" stroke="#0a0a0a" stroke-width="2"/>\n'
        '<text x="100" y="232" text-anchor="middle" font-family="Arial,sans-serif" font-size="10" '
        'font-weight="bold" fill="#002fa7">SAFE AREA OK</text>\n'
        '<rect x="196" y="42" width="244" height="218" fill="#ffffff" stroke="#d4d4d0" stroke-width="1.5"/>\n'
        '<rect x="196" y="42" width="244" height="34" fill="#002fa7"/>\n'
        '<text x="210" y="64" font-family="Arial,sans-serif" font-size="13" font-weight="bold" '
        'fill="#ffffff">MANIFEST READY FOR PRINT</text>\n'
        '<g font-family="monospace" font-size="11.5">\n'
        '<text x="210" y="98" fill="#525250">MODEL</text><text x="288" y="98" font-weight="bold" fill="#0a0a0a">Slate-6 Pro</text>\n'
        '<text x="210" y="120" fill="#525250">MESH</text><text x="288" y="120" font-weight="bold" fill="#0a0a0a">mesh-slate6pro-r2</text>\n'
        '<text x="210" y="142" fill="#525250">CANVAS</text><text x="288" y="142" font-weight="bold" fill="#0a0a0a">1950 x 3900 px</text>\n'
        '<text x="210" y="164" fill="#525250">DENSITY</text><text x="288" y="164" font-weight="bold" fill="#0a0a0a">300 DPI (&gt;=300)</text>\n'
        '<text x="210" y="186" fill="#525250">REVISION</text><text x="288" y="186" font-weight="bold" fill="#0a0a0a">r4 == r4 (exact)</text>\n'
        '</g>\n'
        '<rect x="210" y="204" width="216" height="40" fill="#ffd500" stroke="#0a0a0a" stroke-width="1.5"/>\n'
        '<text x="318" y="228" text-anchor="middle" font-family="Arial,sans-serif" font-size="10.5" font-weight="bold" '
        'fill="#0a0a0a">BOUND SHELL · NO SUBSTITUTION</text>\n'
        '</svg>\n'
    ).encode("utf-8")
    ET.fromstring(svg)
    return svg


def svg_unverified() -> bytes:
    """Render crisp Qingzhi-palette SVG for a blocked print manifest / unmodeled shell."""
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 280">\n'
        '<title>Harbor Print Works Gate Blocked Print Manifest</title>\n'
        '<rect width="460" height="280" fill="#fafaf8"/>\n'
        '<rect x="0" y="0" width="460" height="4" fill="#c2410c"/>\n'
        '<text x="20" y="28" font-family="Arial,sans-serif" font-size="11" font-weight="bold" '
        'letter-spacing="1.2" fill="#c2410c">HARBOR PRINT WORKS // GATE BLOCKED</text>\n'
        '<rect x="24" y="42" width="152" height="218" rx="18" fill="#fee8de" stroke="#c2410c" '
        'stroke-width="2.5" stroke-dasharray="7 4"/>\n'
        '<rect x="38" y="54" width="66" height="30" rx="6" fill="#ffffff" stroke="#c2410c" stroke-width="1.8"/>\n'
        '<text x="71" y="73" text-anchor="middle" font-family="monospace" font-size="11" font-weight="bold" '
        'fill="#c2410c">? NO MESH</text>\n'
        '<line x1="38" y1="100" x2="162" y2="236" stroke="#c2410c" stroke-width="3"/>\n'
        '<line x1="162" y1="100" x2="38" y2="236" stroke="#c2410c" stroke-width="3"/>\n'
        '<rect x="34" y="148" width="132" height="34" fill="#0a0a0a"/>\n'
        '<text x="100" y="169" text-anchor="middle" font-family="Arial,sans-serif" font-size="11" '
        'font-weight="bold" fill="#ffd500">SLATE-7 != SLATE-6</text>\n'
        '<rect x="196" y="42" width="244" height="218" fill="#ffffff" stroke="#c2410c" stroke-width="1.5"/>\n'
        '<rect x="196" y="42" width="244" height="34" fill="#c2410c"/>\n'
        '<text x="210" y="64" font-family="Arial,sans-serif" font-size="13" font-weight="bold" '
        'fill="#ffffff">PRINT MANIFEST WITHHELD</text>\n'
        '<g font-family="monospace" font-size="11.5">\n'
        '<text x="210" y="98" fill="#525250">REQUEST</text><text x="284" y="98" font-weight="bold" fill="#0a0a0a">Slate-7 / Guardrail</text>\n'
        '<text x="210" y="120" fill="#525250">BOUND</text><text x="284" y="120" font-weight="bold" fill="#c2410c">NONE (null)</text>\n'
        '<text x="210" y="142" fill="#525250">FALLBACK</text><text x="284" y="142" font-weight="bold" fill="#0a0a0a">Silent alias refused</text>\n'
        '<text x="210" y="164" fill="#525250">DIGEST</text><text x="284" y="164" font-weight="bold" fill="#0a0a0a">null (blocked)</text>\n'
        '<text x="210" y="186" fill="#525250">ACTION</text><text x="284" y="186" font-weight="bold" fill="#0a0a0a">Hold for calibration</text>\n'
        '</g>\n'
        '<rect x="210" y="204" width="216" height="40" fill="#fee8de" stroke="#c2410c" stroke-width="1.5"/>\n'
        '<text x="318" y="228" text-anchor="middle" font-family="Arial,sans-serif" font-size="10.5" font-weight="bold" '
        'fill="#c2410c">REFUSED · NO UNVERIFIED PRESS</text>\n'
        '</svg>\n'
    ).encode("utf-8")
    ET.fromstring(svg)
    return svg


def _run_webhook_mode(mode: str, *, event_id: str) -> dict:
    payload = {"event": mode, "order_id": "ord-hpw-401", "sku": "HPW-SLATE6PRO-CASE"}
    raw = json.dumps(payload, sort_keys=True, separators=(",", ":")).encode("utf-8")
    sig = sign_webhook_payload(SECRET, raw)

    with TemporaryDirectory() as tmp:
        db_path = Path(tmp) / "storefront.sqlite"
        if mode == "valid_first":
            with WebhookGate(db_path, SECRET) as gate:
                res = gate.process(
                    raw_body=raw,
                    signature=sig,
                    shop_domain=SHOP,
                    event_id=event_id,
                    topic="orders/paid",
                )
        elif mode == "duplicate_replay":
            with WebhookGate(db_path, SECRET) as gate:
                gate.process(
                    raw_body=raw,
                    signature=sig,
                    shop_domain=SHOP,
                    event_id=event_id,
                    topic="orders/paid",
                )
            with WebhookGate(db_path, SECRET) as gate:
                res = gate.process(
                    raw_body=raw,
                    signature=sig,
                    shop_domain=SHOP,
                    event_id=event_id,
                    topic="orders/paid",
                )
        elif mode == "tampered_hmac":
            tampered = sig[:-1] + ("0" if sig[-1] != "0" else "1")
            with WebhookGate(db_path, SECRET) as gate:
                res = gate.process(
                    raw_body=raw,
                    signature=tampered,
                    shop_domain=SHOP,
                    event_id=event_id,
                    topic="orders/paid",
                )
        elif mode == "wrong_shop":
            with WebhookGate(db_path, SECRET) as gate:
                res = gate.process(
                    raw_body=raw,
                    signature=sig,
                    shop_domain="rogue-mirror.example",
                    event_id=event_id,
                    topic="orders/paid",
                )
        elif mode == "payload_conflict":
            alt_raw = json.dumps(
                {"event": mode, "order_id": "ord-hpw-401", "qty": 99},
                sort_keys=True,
                separators=(",", ":"),
            ).encode("utf-8")
            with WebhookGate(db_path, SECRET) as gate:
                gate.process(
                    raw_body=raw,
                    signature=sig,
                    shop_domain=SHOP,
                    event_id=event_id,
                    topic="orders/paid",
                )
                res = gate.process(
                    raw_body=alt_raw,
                    signature=sign_webhook_payload(SECRET, alt_raw),
                    shop_domain=SHOP,
                    event_id=event_id,
                    topic="orders/paid",
                )
        else:
            raise ValueError(f"Unsupported webhook mode: {mode}")
    return decision_dict(res)


def _run_fulfillment_mode(mode: str) -> dict:
    if mode == "verified_match":
        claim = FulfillmentClaim(
            sku="HPW-SLATE6PRO-CASE",
            region="US",
            claimed_origin="Harbor East Print Hub (US-East)",
            claimed_window="3-5 business days",
        )
        return decision_dict(evaluate_fulfillment(claim, US_PROVENANCE))
    if mode == "missing_provenance":
        claim = FulfillmentClaim(
            sku="HPW-SLATE6PRO-CASE",
            region="US",
            claimed_origin="Hardcoded Harbor Depot",
            claimed_window="2-day express",
        )
        return decision_dict(evaluate_fulfillment(claim, None))
    if mode == "hardcoded_mismatch":
        claim = FulfillmentClaim(
            sku="HPW-SLATE6PRO-CASE",
            region="US",
            claimed_origin="Hardcoded West Coast Warehouse",
            claimed_window="2-day guaranteed",
        )
        return decision_dict(evaluate_fulfillment(claim, US_PROVENANCE))
    if mode == "region_mismatch":
        claim = FulfillmentClaim(
            sku="HPW-SLATE6PRO-CASE",
            region="EU",
            claimed_origin=US_PROVENANCE.origin,
            claimed_window=US_PROVENANCE.dispatch_window,
        )
        return decision_dict(evaluate_fulfillment(claim, US_PROVENANCE))
    raise ValueError(f"Unsupported fulfillment mode: {mode}")


def _manifest_key(model: str, dpi: int, safe_area: bool, revision: int) -> str:
    return f"{model}|{dpi}|{str(safe_area).lower()}|{revision}"


def build_snapshot() -> dict:
    """Compute all Gate A/B/C matrices and preset storefront scenarios using real gate code."""
    fulfillment_modes = {
        mode: _run_fulfillment_mode(mode)
        for mode in ("verified_match", "missing_provenance", "hardcoded_mismatch", "region_mismatch")
    }
    webhook_modes = {
        mode: _run_webhook_mode(mode, event_id=f"evt-hpw-{mode}")
        for mode in ("valid_first", "duplicate_replay", "tampered_hmac", "wrong_shop", "payload_conflict")
    }
    manifest_modes = {}
    for model in ("Slate-6 Pro", "Slate-6", "Slate-7"):
        sku = "HPW-SLATE6-CASE" if model == "Slate-6" else (
            "HPW-SLATE6PRO-CASE" if model == "Slate-6 Pro" else "HPW-SLATE7-CASE"
        )
        for dpi in (300, 150):
            for safe_area in (True, False):
                for revision in (4, 3):
                    order = replace(
                        BASE_ORDER,
                        sku=sku,
                        device_model=model,
                        dpi=dpi,
                        safe_area_ok=safe_area,
                        design_revision=revision,
                    )
                    manifest_modes[_manifest_key(model, dpi, safe_area, revision)] = decision_dict(
                        evaluate_print_manifest(order)
                    )

    preset_specs = [
        ("verified_slate6_pro", "01 Verified Slate-6 Pro release", "verified_match", "valid_first", "Slate-6 Pro", 300, True, 4,
         "Verified US provenance, valid 1st webhook delivery, and exact Slate-6 Pro 300 DPI shell manifest pass all three gates."),
        ("verified_slate6", "02 Verified Slate-6 release", "verified_match", "valid_first", "Slate-6", 300, True, 4,
         "Switching to modeled Slate-6 selects mesh-slate6-r2 and emits a distinct SHA-256 print manifest."),
        ("hardcoded_origin_blocked", "03 Hardcoded shipping promise refused", "missing_provenance", "valid_first", "Slate-6 Pro", 300, True, 4,
         "Without verified supplier provenance, Gate A strips the hardcoded depot string and falls back to pending verification."),
        ("region_mismatch_fallback", "04 US provenance on EU order", "region_mismatch", "valid_first", "Slate-6 Pro", 300, True, 4,
         "A verified US hub cannot authorize an EU fulfillment promise; Gate A emits the deterministic fallback string."),
        ("webhook_duplicate_replay", "05 Duplicate webhook replay after restart", "verified_match", "duplicate_replay", "Slate-6 Pro", 300, True, 4,
         "Replaying event_id after SQLite restart returns rejected_duplicate with 0 new dispatches (total stays 1)."),
        ("webhook_tampered_hmac", "06 Tampered webhook HMAC rejected", "verified_match", "tampered_hmac", "Slate-6 Pro", 300, True, 4,
         "Modifying one hex digit invalidates HMAC-SHA256; Gate B rejects before touching the idempotency store."),
        ("webhook_wrong_shop", "07 Rogue shop domain rejected", "verified_match", "wrong_shop", "Slate-6 Pro", 300, True, 4,
         "Even a valid HMAC signature cannot dispatch if shop_domain is outside Harbor Print Works' allowlist."),
        ("pod_unmodeled_slate7", "08 Unmodeled Slate-7 fallback refused", "verified_match", "valid_first", "Slate-7", 300, True, 4,
         "Slate-7 has no modeled shell mesh; Gate C refuses silent Slate-6 substitution and withholds the manifest."),
        ("pod_low_dpi", "09 Low-resolution 150 DPI rejected", "verified_match", "valid_first", "Slate-6 Pro", 150, True, 4,
         "Artwork at 150 DPI fails the 300 DPI print threshold before reaching production."),
        ("pod_safe_area_bleed", "10 Unsafe print bleed rejected", "verified_match", "valid_first", "Slate-6 Pro", 300, False, 4,
         "Artwork crossing the camera cutout safe-area boundary blocks manifest generation."),
        ("pod_stale_revision", "11 Stale design revision rejected", "verified_match", "valid_first", "Slate-6 Pro", 300, True, 3,
         "Design revision 3 does not match approved checkout revision 4; Gate C stops stale artwork."),
    ]

    presets = []
    for pid, title, f_mode, w_mode, model, dpi, safe_area, rev, note in preset_specs:
        f_dec = fulfillment_modes[f_mode]
        w_dec = webhook_modes[w_mode]
        m_dec = manifest_modes[_manifest_key(model, dpi, safe_area, rev)]
        all_pass = bool(f_dec["allowed"] and w_dec["accepted"] and m_dec["approved"])
        presets.append(
            {
                "id": pid,
                "title": title,
                "note": note,
                "fulfillment_mode": f_mode,
                "webhook_mode": w_mode,
                "model": model,
                "dpi": dpi,
                "safe_area": safe_area,
                "revision": rev,
                "all_pass": all_pass,
                "fulfillment": f_dec,
                "webhook": w_dec,
                "manifest": m_dec,
            }
        )

    valid_svg = svg_valid()
    unverified_svg = svg_unverified()
    return {
        "brand": "Harbor Print Works",
        "presets": presets,
        "matrix": {
            "fulfillment": fulfillment_modes,
            "webhook": webhook_modes,
            "manifest": manifest_modes,
        },
        "artifacts": {
            "shell-valid.svg": hashlib.sha256(valid_svg).hexdigest(),
            "shell-unverified.svg": hashlib.sha256(unverified_svg).hexdigest(),
        },
    }


def write_outputs() -> dict:
    snapshot = build_snapshot()
    (ROOT / "shell-valid.svg").write_bytes(svg_valid())
    (ROOT / "shell-unverified.svg").write_bytes(svg_unverified())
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
