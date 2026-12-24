"""Validate static fragment links across local Pages build trees, without a server."""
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
        self.targets.update(key for key in names if key)


def audit(roots):
    pages = {}
    links = defaultdict(set)
    for prefix, root in roots.items():
        if not (root / "index.html").is_file():
            raise ValueError(f"Missing entry page under {root}")
        for file in root.rglob("*.html"):
            source = prefix + file.relative_to(root).as_posix()
            if source in pages:
                raise ValueError(f"Duplicate page {source}")
            page = Page()
            page.feed(file.read_text(encoding="utf-8-sig"))
            page.close()
            pages[source] = page.targets
            for href in page.hrefs:
                url = urlsplit(urljoin(ORIGIN + source, href))
                if url.hostname != "1235357.github.io" or not url.fragment:
                    continue
                path = unquote(url.path)
                if path.endswith("/"):
                    path += "index.html"
                links[path, unquote(url.fragment)].add(source)
    errors = []
    for (path, key), sources in sorted(links.items()):
        count = pages[path][key] if path in pages else 0
        if count != 1:
            errors.append(f"{path}#{key} ({count} targets) from {', '.join(sorted(sources))}")
    return len(pages), len(links), errors


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("portfolio", type=Path, help="Portfolio dist directory")
    parser.add_argument("zebra", type=Path, help="Zebra archive docs directory")
    args = parser.parse_args()
    count, targets, errors = audit({
        "/": args.portfolio,
        "/agent-delivery-handbook/": Path(__file__).resolve().parent,
        "/zebra-public-site-archive/": args.zebra,
    })
    print(f"{count} pages, {targets} distinct fragment destinations, {len(errors)} errors")
    if errors:
        raise SystemExit("\n".join(errors))
