"""Check three case studies offline, including the data embedded in the static pages."""
from html.parser import HTMLParser
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent
MONEY = ROOT / "payments"
NOTICES = ROOT / "notices"
RENDERS = ROOT / "renders"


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
            require(attr["id"] not in self.keys, "Duplicate HTML id")
            self.keys.add(attr["id"])
        if tag == "script" and attr.get("type") == "application/json":
            self.active = attr["id"]
        for key in ("href", "src"):
            if key in attr:
                ref = urlsplit(attr[key])
                if ref.scheme == "https" and tag == "a":
                    continue
                require(not (ref.scheme or ref.netloc or ref.path.startswith("/")),
                        "Unexpected external dependency")
                self.links.append((unquote(ref.path), unquote(ref.fragment)))

    def handle_data(self, data):
        if self.active:
            self.embeds[self.active] = json.loads(data)

    def handle_endtag(self, tag):
        if tag == "script":
            self.active = None


def main():
    if sys.version_info < (3, 10):
        raise SystemExit("Use Python 3.10 or newer.")
    pages = {p.resolve(): Document(p) for p in ROOT.rglob("*.html") if ".git" not in p.parts}
    checked = 0
    for origin, page in pages.items():
        for ref, anchor in page.links:
            dst = (origin.parent / ref).resolve() if ref else origin
            require(dst.is_relative_to(ROOT) and dst.is_file(), f"Missing local link in {origin.name}")
            if anchor:
                require(dst in pages and anchor in pages[dst].keys, "Missing local section")
            checked += 1
    results = {}
    for label, where, expected in [("payments", MONEY / "examples" / "delivery-ledger", 29),
                                    ("notices", NOTICES, 17), ("renders", RENDERS, 12)]:
        report = run(where, "-m", "unittest", "discover", "-s", ".")
        count = re.search(r"Ran (\d+) tests?", report.stderr)
        require(count and int(count[1]) == expected and report.stderr.strip().endswith("OK"),
                f"Unexpected tests or skipped cases for {label}")
        results[label] = expected
    orders = json.loads(run(MONEY, "examples/delivery-ledger/accounting.py").stdout)
    require(orders == pages[MONEY/"index.html"].embeds["fixture"], "Payment page drift")
    require(orders["nominal"] == 60000 and orders["candidate"] == 12000, "Payment headline drift")
    require(len(orders["items"]) == 5 and sum(item["candidate"] > 0 for item in orders["items"]) == 1,
            "Unexpected payment eligibility")
    traces = json.loads(run(NOTICES, "replay.py").stdout)
    require(traces == json.loads((NOTICES/"traces.json").read_bytes())
            == pages[NOTICES/"index.html"].embeds["traces"], "Outbox replay drift")
    require(len(traces) == 6 and all(len(values) == 6 for values in traces.values()),
            "Expected six scenarios of six steps")
    sample = pages[ROOT/"index.html"].embeds["snapshots"]
    require(sample == {k: traces[k] for k in ("before_call", "lost_reply")}, "Landing page drift")
    for key, calls, resolved in (("before_call", 0, "unknown"), ("lost_reply", 1, "confirmed")):
        restarted = [r for r in sample[key] if r["point"] == "restart"]
        require(len(restarted) == 1 and restarted[0]["group"] == ["unknown"]
                and restarted[0]["calls"]["group"] == calls, "Restart observation drift")
        require(sample[key][-1]["group"] == [resolved], "Reconciliation drift")
    records = json.loads(run(RENDERS, "render.py").stdout)
    require(records == pages[RENDERS/"index.html"].embeds["examples"], "Poster replay drift")
    require(len(records) == 12 and sum(r["decision"] == "observed" for r in records) == 1,
            "Unexpected poster decisions")
    markup = (RENDERS/"page.template").read_text(encoding="utf-8")
    embedded = json.dumps(records, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    require(markup.replace("__FIXTURE__", embedded) == (RENDERS/"index.html").read_text(encoding="utf-8"),
            "Rebuild the poster page with python -B renders/render.py --build")
    for row in records:
        if row["output"]:
            svg = RENDERS / row["output"]
            require(svg.resolve().parent == RENDERS and svg.suffix == ".svg"
                    and hashlib.sha256(svg.read_bytes()).hexdigest() == row["content"],
                    "Rendered poster has changed")
    for page in pages:
        source = page.read_text(encoding="utf-8")
        require(source.count('class="paperbar"') == 1 and 'paper.css' in source, "Theme or nav missing")
    style_links = 0
    for style in ROOT.rglob("*.css"):
        if ".git" in style.parts:
            continue
        for ref in re.findall(r'url\(["\']?([^"\'\)]+)', style.read_text(encoding="utf-8")):
            target = (style.parent / ref).resolve()
            require(target.is_relative_to(ROOT) and target.is_file(), "Missing local CSS asset")
            style_links += 1
    for family in ("Manrope", "AtkinsonHyperlegibleNext", "AtkinsonHyperlegibleMono"):
        require((ROOT/"assets"/"typography"/(family+"-OFL.txt")).is_file(), "Missing font license")
    print(json.dumps(dict(passed=results, html=len(pages), local_links=checked,
                          style_links=style_links, poster_scenarios=len(records),
                          orders=len(orders["items"]), traces=len(traces),
                          steps=sum(map(len, traces.values()))), indent=2))


if __name__ == "__main__":
    main()
