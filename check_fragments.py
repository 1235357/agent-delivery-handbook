"""Validate static links, fragments and embedded resources across local Pages build trees, without a server."""
from argparse import ArgumentParser
from collections import Counter, defaultdict
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

ORIGIN = "https://1235357.github.io"


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.targets = Counter()
        self.hrefs = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        names = {attrs.get("id")}
        if tag == "a":
            names.add(attrs.get("name"))
            if attrs.get("href"):
                self.hrefs.append(attrs["href"])
        if tag in {"img", "script", "iframe", "video", "source", "audio"} and attrs.get("src"):
            self.hrefs.append(attrs["src"])
        if tag == "link" and "stylesheet" in (attrs.get("rel") or "").split() and attrs.get("href"):
            self.hrefs.append(attrs["href"])
        self.targets.update(key for key in names if key)


def audit(roots, *, external=(), zebra_tree=None):
    pages = {}
    files = set()
    links = defaultdict(set)
    skipped = Counter()
    for prefix, root in roots.items():
        if not (root / "index.html").is_file():
            raise ValueError(f"Missing entry page under {root}")
        for file in root.rglob("*"):
            if ".git" in file.parts or not file.is_file():
                continue
            files.add(prefix + file.relative_to(root).as_posix())
            if file.suffix != ".html":
                continue
            source = prefix + file.relative_to(root).as_posix()
            if source in pages:
                raise ValueError(f"Duplicate page {source}")
            page = Page()
            page.feed(file.read_text(encoding="utf-8-sig"))
            page.close()
            pages[source] = page.targets
            for href in page.hrefs:
                url = urlsplit(urljoin(ORIGIN + source, href))
                if url.hostname != "1235357.github.io":
                    continue
                path = unquote(url.path)
                if path in external and not url.fragment:
                    skipped[path] += 1
                    continue
                if path.endswith("/"):
                    path += "index.html"
                links[path, unquote(url.fragment)].add(source)
    errors = []
    if zebra_tree is not None:
        listed = {"/zebra-public-site-archive/" + line[5:]
                  for line in zebra_tree.read_text(encoding="utf-8-sig").splitlines()
                  if line.startswith("docs/")}
        if {x for x in listed if x.endswith(".html")} != {
                x for x in pages if x.startswith("/zebra-public-site-archive/")}:
            raise ValueError("Zebra HTML inventory mismatch")
        files = {x for x in files if not x.startswith("/zebra-public-site-archive/")} | listed
    for (path, key), sources in sorted(links.items()):
        if path not in files:
            errors.append(f"Missing {path} from {', '.join(sorted(sources))}")
            continue
        if not key or path not in pages:
            continue
        count = pages[path][key]
        if count != 1:
            errors.append(f"{path}#{key} ({count} targets) from {', '.join(sorted(sources))}")
    return len(pages), len(links), errors, skipped


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("portfolio", type=Path, help="Portfolio dist directory")
    parser.add_argument("zebra", type=Path, help="Zebra archive docs directory")
    parser.add_argument("--zebra-tree", type=Path, help="Optional git ls-tree file list for a sparse docs checkout")
    parser.add_argument("--scheduler", type=Path, help="Scheduler simulator published docs directory")
    parser.add_argument("--weflow", type=Path, help="WeFlow published dist directory")
    parser.add_argument("--debate", type=Path, help="DebateEngine published demo directory")
    args = parser.parse_args()
    roots = {
        "/": args.portfolio,
        "/agent-delivery-handbook/": Path(__file__).resolve().parent,
        "/zebra-public-site-archive/": args.zebra,
    }
    separate = set()
    for prefix, site in (
        ("/Interactive-Visual-Scheduler-Simulator/", args.scheduler),
        ("/weflow-harness/", args.weflow),
        ("/debate-engine/", args.debate),
    ):
        if site:
            roots[prefix] = site
        else:
            separate.add(prefix)
    count, targets, errors, skipped = audit(roots, zebra_tree=args.zebra_tree, external=separate)
    for path, number in sorted(skipped.items()):
        print(f"Separate deployment, not checked: {path} ({number} references)")
    print(f"{count} pages, {targets} distinct destinations, {len(errors)} errors")
    if errors:
        raise SystemExit("\n".join(errors))
