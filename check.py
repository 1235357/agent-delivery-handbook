"""Check seven case studies offline, including embedded fixtures, SVGs, links, and sanitization."""
import base64
from html.parser import HTMLParser
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import unquote, urlsplit
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent
MONEY = ROOT / "payments"
NOTICES = ROOT / "notices"
RENDERS = ROOT / "renders"
STOREFRONT = ROOT / "storefront"
OUTREACH = ROOT / "outreach"
CUA = ROOT / "cua"
GOVERNANCE = ROOT / "governance"

# Encoded lowercase blocklist so the checker itself holds no raw client/internal tokens.
_ENCODED_BLOCKLIST = (
    "MTkyLjE2OC4=",
    "L2RhdGEveWluZ2Rh",
    "d2FsbG1vY2s=",
    "aG9uZ21laXJlbg==",
    "amluaG9uZw==",
    "amluaG9tZQ==",
    "bmItamh3eQ==",
    "amh3eQ==",
    "dGFveXVhbg==",
    "MTY4OA==",
    "c2hvcC10aHJlZS1hbWJlcg==",
    "c3BhcnRpbmE=",
    "Z3VhbmNoYW90b25n",
    "eWluZ2RhLXl1",
    "eWluZ2Rh",
)
_BINARY_SUFFIXES = frozenset({
    ".woff2", ".ttf", ".png", ".jpg", ".jpeg", ".gif", ".ico",
    ".pyc", ".pyo", ".sqlite", ".db",
})


def require(condition, message):
    if not condition:
        raise RuntimeError(message)


def run(directory, *args):
    result = subprocess.run([sys.executable, "-S", "-B", "-X", "utf8", *args],
                            cwd=directory, capture_output=True, text=True,
                            encoding="utf-8", timeout=90, check=False)
    if result.returncode:
        raise RuntimeError(result.stdout[-500:] + result.stderr[-1600:])
    return result


class Document(HTMLParser):
    def __init__(self, page):
        super().__init__()
        self.keys, self.embeds, self.links = set(), {}, []
        self.active = None
        self.feed(page.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        if attr.get("id"):
            require(attr["id"] not in self.keys, f"Duplicate HTML id in {attr['id']}")
            self.keys.add(attr["id"])
        if tag == "script" and attr.get("type") == "application/json":
            self.active = attr["id"]
        for key in ("href", "src"):
            if key in attr:
                ref = urlsplit(attr[key])
                if ref.scheme == "https" and tag == "a":
                    continue
                require(not (ref.scheme or ref.netloc or ref.path.startswith("/")),
                        f"Unexpected external dependency: {attr[key]}")
                self.links.append((unquote(ref.path), unquote(ref.fragment)))

    def handle_data(self, data):
        if self.active:
            self.embeds[self.active] = json.loads(data)

    def handle_endtag(self, tag):
        if tag == "script":
            self.active = None


# Only these chapters cite the public product. Keep the owner name on the
# blocklist in all other contexts, including link labels, queries and paths.
_PRODUCT_CHAPTERS = {
    "notes/agent-continue-blog.html",
    "notes/blog-ac-02-security-relay.html",
    "notes/blog-ac-03-l1-l6-recovery.html",
}
_PRODUCT_OWNER = base64.b64decode("c3BhcnRpbmE=").decode("ascii")
_PRODUCT_HOME = f"https://{_PRODUCT_OWNER}-technology.github.io/agent-continue/"


def scan_text(relative, text):
    if relative in _PRODUCT_CHAPTERS:
        for url in (_PRODUCT_HOME, _PRODUCT_HOME + "privacy.html"):
            text = text.replace(f'<a href="{url}" rel="noreferrer">', "<a>")
    return text.lower()


def check_sanitization():
    tokens = [base64.b64decode(item).decode("ascii") for item in _ENCODED_BLOCKLIST]
    leaks = []
    scanned = 0
    for path in ROOT.rglob("*"):
        if (".git" in path.parts or "__pycache__" in path.parts or ".venv" in path.parts
                or not path.is_file() or path.suffix.lower() in _BINARY_SUFFIXES):
            continue
        scanned += 1
        text = scan_text(path.relative_to(ROOT).as_posix(), path.read_text(encoding="utf-8", errors="ignore"))
        for token in tokens:
            if token in text:
                leaks.append(f"{path.relative_to(ROOT)} matched forbidden token ({len(token)} chars)")
    require(not leaks, "Public sanitization leak detected: " + "; ".join(leaks))
    return scanned


def main():
    import chapter_domain
    from network import render
    briefs = chapter_domain.validate_briefs(ROOT)
    require(render() == (ROOT / "notes/network.js").read_text(encoding="utf8"),
            "Rebuild the chapter graph with python -B network.py")
    if sys.version_info < (3, 10):
        raise SystemExit("Use Python 3.10 or newer.")
    scanned_files = check_sanitization()
    pages = {p.resolve(): Document(p) for p in ROOT.rglob("*.html") if ".git" not in p.parts}
    checked = 0
    for origin, page in pages.items():
        for ref, anchor in page.links:
            dst = (origin.parent / ref).resolve() if ref else origin
            require(dst.is_relative_to(ROOT) and dst.is_file(), f"Missing local link {ref!r} in {origin.name}")
            if anchor:
                require(dst in pages and anchor in pages[dst].keys, f"Missing local section #{anchor} in {dst.name}")
            checked += 1

    results = {}
    suites = [
        ("payments", MONEY / "examples" / "delivery-ledger", 29, True),
        ("notices", NOTICES, 17, True),
        ("renders", RENDERS, 12, True),
        ("storefront", STOREFRONT, 20, False),
        ("outreach", OUTREACH, 25, False),
        ("cua", CUA, 30, False),
        ("governance", GOVERNANCE, 32, False),
    ]
    for label, where, expected, exact in suites:
        report = run(where, "-m", "unittest", "discover", "-s", ".")
        count = re.search(r"Ran (\d+) tests?", report.stderr)
        require(count and report.stderr.strip().endswith("OK"),
                f"Test suite failed for {label}")
        ran = int(count[1])
        ok = (ran == expected) if exact else (ran >= expected)
        require(ok, f"Unexpected test count {ran} (expected {expected}) for {label}")
        results[label] = ran

    orders = json.loads(run(MONEY, "examples/delivery-ledger/accounting.py").stdout)
    require(orders == pages[MONEY / "index.html"].embeds["fixture"], "Payment page drift")
    require(orders["nominal"] == 60000 and orders["candidate"] == 12000, "Payment headline drift")
    require(len(orders["items"]) == 5 and sum(item["candidate"] > 0 for item in orders["items"]) == 1,
            "Unexpected payment eligibility")

    traces = json.loads(run(NOTICES, "replay.py").stdout)
    require(traces == json.loads((NOTICES / "traces.json").read_bytes())
            == pages[NOTICES / "index.html"].embeds["traces"], "Outbox replay drift")
    require(len(traces) == 6 and all(len(values) == 6 for values in traces.values()),
            "Expected six scenarios of six steps")
    sample = pages[ROOT / "cases.html"].embeds["snapshots"]
    require(sample == {k: traces[k] for k in ("before_call", "lost_reply")}, "Landing page drift")
    for key, calls, resolved in (("before_call", 0, "unknown"), ("lost_reply", 1, "confirmed")):
        restarted = [r for r in sample[key] if r["point"] == "restart"]
        require(len(restarted) == 1 and restarted[0]["group"] == ["unknown"]
                and restarted[0]["calls"]["group"] == calls, "Restart observation drift")
        require(sample[key][-1]["group"] == [resolved], "Reconciliation drift")

    records = json.loads(run(RENDERS, "render.py").stdout)
    require(records == pages[RENDERS / "index.html"].embeds["examples"], "Poster replay drift")
    require(len(records) == 12 and sum(r["decision"] == "observed" for r in records) == 1,
            "Unexpected poster decisions")
    markup = (RENDERS / "page.template").read_text(encoding="utf-8")
    embedded = json.dumps(records, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    require(markup.replace("__FIXTURE__", embedded) == (RENDERS / "index.html").read_text(encoding="utf-8"),
            "Rebuild the poster page with python -B renders/render.py --build")
    for row in records:
        if row["output"]:
            svg = RENDERS / row["output"]
            require(svg.resolve().parent == RENDERS and svg.suffix == ".svg"
                    and hashlib.sha256(svg.read_bytes()).hexdigest() == row["content"],
                    "Rendered poster has changed")

    storefront_snap = json.loads(run(STOREFRONT, "build_storefront.py").stdout)
    require(storefront_snap == json.loads((STOREFRONT / "scenarios.json").read_text(encoding="utf-8"))
            == pages[STOREFRONT / "index.html"].embeds["scenarios"], "Storefront snapshot drift")
    sf_markup = (STOREFRONT / "page.template").read_text(encoding="utf-8")
    sf_embedded = json.dumps(storefront_snap, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    require(sf_markup.replace("__FIXTURE__", sf_embedded) == (STOREFRONT / "index.html").read_text(encoding="utf-8"),
            "Rebuild the storefront page with python -B storefront/build_storefront.py --build")
    require(len(storefront_snap["presets"]) == 11 and len(storefront_snap["matrix"]["manifest"]) == 24,
            "Unexpected storefront scenario counts")
    for svg_name, expected_hash in storefront_snap["artifacts"].items():
        svg_path = STOREFRONT / svg_name
        require(svg_path.is_file() and svg_path.suffix == ".svg", f"Missing storefront SVG {svg_name}")
        raw_svg = svg_path.read_bytes()
        ET.fromstring(raw_svg)
        require(hashlib.sha256(raw_svg).hexdigest() == expected_hash, f"Storefront SVG digest drift: {svg_name}")

    outreach_snap = json.loads(run(OUTREACH, "build_outreach.py").stdout)
    require(outreach_snap == json.loads((OUTREACH / "scenarios.json").read_text(encoding="utf-8"))
            == pages[OUTREACH / "index.html"].embeds["scenarios"], "Outreach snapshot drift")
    or_markup = (OUTREACH / "page.template").read_text(encoding="utf-8")
    or_embedded = json.dumps(outreach_snap, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    require(or_markup.replace("__FIXTURE__", or_embedded) == (OUTREACH / "index.html").read_text(encoding="utf-8"),
            "Rebuild the outreach page with python -B outreach/build_outreach.py --build")
    require(len(outreach_snap["presets"]) == 17
            and not outreach_snap["matrix"]["smtp"]["socks_450"]["suppressed_recipient"]
            and outreach_snap["matrix"]["prospect"]["asset_js"]["is_static_asset"]
            and outreach_snap["matrix"]["reply"]["buyer_spec"]["confidence"] >= 0.80
            and outreach_snap["matrix"]["cohort"]["cohort_small_n18"]["status"] == "hold_insufficient_n"
            and outreach_snap["matrix"]["signoff"]["unsigned_quote_spec"]["status"] == "blocked_requires_human_signoff",
            "Unexpected outreach gate snapshot")
    for svg_name, expected_hash in outreach_snap["artifacts"].items():
        svg_path = OUTREACH / svg_name
        require(svg_path.is_file() and svg_path.suffix == ".svg", f"Missing outreach SVG {svg_name}")
        raw_svg = svg_path.read_bytes()
        ET.fromstring(raw_svg)
        require(hashlib.sha256(raw_svg).hexdigest() == expected_hash, f"Outreach SVG digest drift: {svg_name}")

    cua_snap = json.loads(run(CUA, "build_cua.py").stdout)
    require(cua_snap == json.loads((CUA / "scenarios.json").read_text(encoding="utf-8"))
            == pages[CUA / "index.html"].embeds["scenarios"], "CUA snapshot drift")
    cua_markup = (CUA / "page.template").read_text(encoding="utf-8")
    cua_embedded = json.dumps(cua_snap, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    require(cua_markup.replace("__FIXTURE__", cua_embedded) == (CUA / "index.html").read_text(encoding="utf-8"),
            "Rebuild the CUA page with python -B cua/build_cua.py --build")
    require(len(cua_snap["presets"]) >= 14
            and not cua_snap["matrix"]["viewport"]["buggy_top_clip_drop"]["verified"]
            and cua_snap["matrix"]["viewport"]["fixed_tall_kept"]["verified"]
            and cua_snap["matrix"]["viewport"]["timeout_tail_evidence"]["status"] == "timeout_receipt_unverified"
            and cua_snap["matrix"]["dispatch"]["overlay_escape_hazard"]["hazard"] == "withdraw_to_tray_hazard"
            and not cua_snap["matrix"]["dispatch"]["manual_control_pause"]["fallback_used"]
            and cua_snap["matrix"]["outbox"]["self_echo_suppressed"]["is_echo"]
            and cua_snap["matrix"]["outbox"]["unknown_restart_fence"]["post_restart_claim_state"] == "unknown"
            and cua_snap["matrix"]["handoff"]["tight_budget_cjk_safe"]["within_budget"]
            and cua_snap["matrix"]["action"]["high_impact_no_token"]["status"] == "blocked_requires_human_permission"
            and cua_snap["matrix"]["action"]["step_cap_exceeded"]["status"] == "anti_entropy_step_cap_exceeded",
            "Unexpected CUA gate snapshot")
    for svg_name, expected_hash in cua_snap["artifacts"].items():
        svg_path = CUA / svg_name
        require(svg_path.is_file() and svg_path.suffix == ".svg", f"Missing CUA SVG {svg_name}")
        raw_svg = svg_path.read_bytes()
        ET.fromstring(raw_svg)
        require(hashlib.sha256(raw_svg).hexdigest() == expected_hash, f"CUA SVG digest drift: {svg_name}")

    gov_snap = json.loads(run(GOVERNANCE, "build_governance.py").stdout)
    require(gov_snap == json.loads((GOVERNANCE / "scenarios.json").read_text(encoding="utf-8"))
            == pages[GOVERNANCE / "index.html"].embeds["scenarios"], "Governance snapshot drift")
    gov_markup = (GOVERNANCE / "page.template").read_text(encoding="utf-8")
    gov_embedded = json.dumps(gov_snap, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    require(gov_markup.replace("__FIXTURE__", gov_embedded) == (GOVERNANCE / "index.html").read_text(encoding="utf-8"),
            "Rebuild the governance page with python -B governance/build_governance.py --build")
    require(len(gov_snap["presets"]) >= 15
            and gov_snap["matrix"]["autonomy"]["unknown_mention_caution"]["reply_mode"] == "read_only_safe_reply"
            and gov_snap["matrix"]["autonomy"]["unknown_mention_caution"]["role_unknown_caution"]
            and gov_snap["matrix"]["autonomy"]["mixed_aggressive_blocked"]["status"] == "blocked_aggressive_in_mixed_room"
            and gov_snap["matrix"]["brief"]["boilerplate_heartbeat"]["status"] == "suppressed_low_signal_boilerplate"
            and gov_snap["matrix"]["tool"]["blocked_read_only_write"]["status"] == "blocked_read_only_role"
            and not gov_snap["matrix"]["tool"]["write_unverified_no_retry"]["retry_safe"]
            and gov_snap["matrix"]["spend"]["misconfigured_no_headroom"]["status"] == "misconfigured_no_lag_headroom"
            and gov_snap["matrix"]["spend"]["paused_cap_raised_no_resume"]["status"] == "paused_requires_manual_resume"
            and not gov_snap["matrix"]["spend"]["healthy_idle_seat_only"]["agent_attributed"]
            and gov_snap["matrix"]["policy"]["hold_zero_replay"]["status"] == "hold_insufficient_replay_window"
            and gov_snap["matrix"]["policy"]["policy_promoted"]["promoted"],
            "Unexpected governance gate snapshot")
    for svg_name, expected_hash in gov_snap["artifacts"].items():
        svg_path = GOVERNANCE / svg_name
        require(svg_path.is_file() and svg_path.suffix == ".svg", f"Missing governance SVG {svg_name}")
        raw_svg = svg_path.read_bytes()
        ET.fromstring(raw_svg)
        require(hashlib.sha256(raw_svg).hexdigest() == expected_hash, f"Governance SVG digest drift: {svg_name}")

    forbidden_dark_patterns = (
        ("prefers-color-scheme: dark", re.compile(r"prefers-color-scheme\s*:\s*dark", re.I)),
        ("body.night", re.compile(r"body\.night\b", re.I)),
        ("html.night", re.compile(r"html\.night\b", re.I)),
        ("#100f0d", re.compile(r"#100f0d", re.I)),
        ("#161513", re.compile(r"#161513", re.I)),
        ("engineering-notes:night", re.compile(r"engineering-notes:night", re.I)),
    )

    for page in pages:
        source = page.read_text(encoding="utf-8")
        require(source.count('class="paperbar"') == 1 and 'paper.css' in source, f"Theme or nav missing in {page.name}")
        require('name="color-scheme" content="light"' in source, f"Missing light-only color-scheme meta in {page.name}")
        require('content="light dark"' not in source.lower(), f"Disallowed light dark color-scheme meta in {page.name}")
        require('#f6f5f0' not in source.lower(), f"Disallowed warm beige token in {page.name}")

    for asset in ROOT.rglob("*"):
        if (".git" in asset.parts or "__pycache__" in asset.parts or ".venv" in asset.parts
                or not asset.is_file() or asset.suffix.lower() not in {".html", ".template", ".css", ".js"}):
            continue
        asset_text = asset.read_text(encoding="utf-8")
        rel_asset = asset.relative_to(ROOT).as_posix()
        if asset.suffix.lower() in {".html", ".template"}:
            require('content="light dark"' not in asset_text.lower(), f"Disallowed light dark meta in {rel_asset}")
        for label, rx in forbidden_dark_patterns:
            require(not rx.search(asset_text), f"Disallowed dark-mode token {label!r} in {rel_asset}")
        if asset.suffix.lower() == ".css":
            require(not re.search(r"(^|[^\w-])\.night\b", asset_text), f"Disallowed .night selector in {rel_asset}")
            require("color-scheme:dark" not in re.sub(r"\s+", "", asset_text.lower()), f"Disallowed dark color-scheme in {rel_asset}")

    style_links = 0
    for style in ROOT.rglob("*.css"):
        if ".git" in style.parts:
            continue
        css_text = style.read_text(encoding="utf-8")
        require('#f6f5f0' not in css_text.lower(), f"Disallowed warm beige token in {style.name}")
        for ref in re.findall(r'url\(["\']?([^"\'\)]+)', css_text):
            target = (style.parent / ref).resolve()
            require(target.is_relative_to(ROOT) and target.is_file(), "Missing local CSS asset")
            style_links += 1

    for family in ("Manrope", "AtkinsonHyperlegibleNext", "AtkinsonHyperlegibleMono"):
        require((ROOT / "assets" / "typography" / (family + "-OFL.txt")).is_file(), "Missing font license")

    print(json.dumps(dict(
        passed=results,
        total_tests=sum(results.values()),
        chapter_briefs=len(briefs),
        html=len(pages),
        local_links=checked,
        style_links=style_links,
        sanitized_files=scanned_files,
        poster_scenarios=len(records),
        storefront_presets=len(storefront_snap["presets"]),
        storefront_manifest_matrix=len(storefront_snap["matrix"]["manifest"]),
        outreach_presets=len(outreach_snap["presets"]),
        cua_presets=len(cua_snap["presets"]),
        governance_presets=len(gov_snap["presets"]),
        orders=len(orders["items"]),
        traces=len(traces),
        steps=sum(map(len, traces.values())),
    ), indent=2))


if __name__ == "__main__":
    main()
