"""Index authored chapter links, excluding the outline, global nav and page turns."""
import json
import hashlib
import re
import sys
from html import unescape
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

import chapter_domain

ROOT = Path(__file__).resolve().parent / 'notes'


def plain(s):
    return ' '.join(unescape(re.sub('<[^>]*>', '', s)).split())


class Passages(HTMLParser):
    """Keep each link together with the paragraph where the author used it."""
    def __init__(self):
        super().__init__()
        self.units = [[]]
        self.links = []
        self.label = None
        self.segments = []
        self.snippets = []
        self.capture = None

    def handle_starttag(self, tag, attrs):
        data = dict(attrs)
        if 'data-kind' in data:
            self.capture = (tag, [])
            self.segments.append((data['data-kind'], data.get('data-topic'), data.get('data-for')))
        if tag in {'p', 'li', 'blockquote', 'tr', 'figcaption', 'h2', 'h3', 'div'}:
            self.units.append([])
        if tag == 'a' and (url := dict(attrs).get('href')):
            self.label = []
            self.links.append((url, self.units[-1], len(''.join(self.units[-1])), self.label))

    def handle_endtag(self, tag):
        if self.capture and self.capture[0] == tag:
            words = ' '.join(''.join(self.capture[1]).split())
            if len(words) > 220:
                words = words[:220].rsplit(' ', 1)[0] + '…'
            self.snippets.append(words)
            self.capture = None
        if tag == 'td':
            self.units[-1].append('  ·  ')
        if tag == 'a':
            self.label = None
        if tag in {'p', 'li', 'blockquote', 'tr', 'figcaption', 'h2', 'h3', 'div'} and len(self.units)>1:
            self.units.pop()

    def handle_data(self, data):
        if self.capture:
            self.capture[1].append(data)
        self.units[-1].append(data)
        if self.label is not None:
            self.label.append(data)

    def excerpts(self):
        for url, chunks, pos, label in self.links:
            passage = ''.join(chunks).rstrip(' ·\r\n\t')
            start = max(0, pos-115) if len(passage)>260 else 0
            if start:
                start = passage.rfind(' ', 0, start) + 1
            last = pos + len(''.join(label))
            end = max(last, start + 255)
            if end < len(passage):
                end = max(last, passage.rfind(' ', start, end))
            quote = ' '.join(passage[start:end].split())
            yield url, {
                'quote': ('…' if start else '') + quote + ('…' if end<len(passage) else ''),
                'label': ' '.join(''.join(label).split())
            }


def validate_segments(path, segments, concept):
    if len(concept) != 3 or not all(isinstance(s,str) and s.strip() for s in concept):
        raise ValueError(f'Incomplete glossary entry in {path}')
    targets = {topic for kind,topic,_ in segments if kind == 'd'}
    if concept[2] not in targets:
        raise ValueError(f'Unknown definition target in {path}: {concept[2]}')
    ids = set()
    for kind,topic,target in segments:
        if not topic or kind not in {'d','e','t','c'}:
            raise ValueError(f'Missing or invalid passage label in {path}')
        slug = re.sub(r'[^a-z0-9]+','-', topic.lower()).strip('-')
        if not slug or slug in ids:
            raise ValueError(f'Duplicate or unusable passage name in {path}: {topic}')
        ids.add(slug)
        if kind in {'e','t'} and not target:
            raise ValueError(f'Link the example or comparison to its idea in {path}: {topic}')
        if target and (kind not in {'e','t'} or target not in targets):
            raise ValueError(f'Unresolved relationship in {path}: {topic} to {target}')


# Each group follows a project card in the reader. Project names can differ
# from chapter titles and from the file slugs used by earlier editions.
PROJECTS = [
    (6, 'Financial RAG', ['NVIDIA Financial RAG']),
    (7, 'Browser RAG Evidence Inspector', ['Browser RAG', 'WebGPU PDF Lab']),
    (10, 'Financial RAG', ['NVIDIA Financial RAG']),
    (20, 'WeFlow-Harness', ['WeFlow', 'We Flow']),
    (24, 'Agent Continue', ['AgentContinue']),
    (27, 'Universal Email MCP', ['Email MCP']),
    (33, 'Strata', ['Local LLM serving', 'Heterogeneous Systems']),
    (36, 'Forge × Zebra', ['Forge', 'Northwestern Forge', 'Zebra', 'Zebra TechDocs', 'DataWedge']),
    (38, 'CS 496 Evidence Agent', ['CS 496', 'Support Evidence Gate']),
    (40, 'DebateEngine', ['Debate Engine']),
    (42, 'ReviewReceipt', ['Review Receipt']),
    (45, 'OSEF', ['Video evidence']),
    (47, 'LLaVA-GI', ['LLaVA GI']),
    (49, 'NewsPulse', ['News Pulse', 'CS 310']),
    (51, 'Academic Research & Writing', ['Academic writing']),
]
CONTROLLER = 'worked-trace-frozen-qwen25-3b-0-7-7-7'


def search_fields(n, raw, keywords):
    _, project, aliases = next(group for group in PROJECTS if n <= group[0])
    fields = dict(project=project, aliases=aliases, keywords=keywords)
    if n == 30:
        heading = re.search(r'<h[23] id="' + CONTROLLER + r'">(.*?)</h[23]>', raw, re.S)
        if not heading or 'projects/qwen-tool-call-controller.html' not in raw:
            raise ValueError('Check the controller passage and case link in Chapter 30')
        first = re.search(r'<p\b[^>]*data-kind="[^"]+"[^>]*>(.*?)</p>', raw[heading.end():], re.S)
        if not first:
            raise ValueError('The controller example needs a preview paragraph')
        fields['aliases'] = [*aliases, 'Qwen serving']
        fields['section'] = dict(
            id=CONTROLLER, title=plain(heading[1]), summary=plain(first[1]),
            label='Qwen Tool-Call Controller · CS 461',
            names=['Qwen Tool-Call Controller', 'Qwen Tool Controller', 'Tool-Call Controller',
                   'Tool controller', 'Qwen2.5', 'Qwen2.5-3B', 'Qwen2.5-3B Tool-Call Controller',
                   'Qwen 2.5', 'CS 461', 'Northwestern CS 461', 'Qwen controller'],
        )
    return fields


def render():
    concepts = json.loads((ROOT/'concepts.json').read_text(encoding='utf8'))
    briefs = chapter_domain.validate_briefs(ROOT.parent) if (ROOT/'chapter-context.json').is_file() else {}
    # Give the book rail the same curated terms as the contents page.
    contents = (ROOT/'index.html').read_text(encoding='utf8')
    terms = {url: plain(words) for words, url in re.findall(
        r'<li data-search="([^"]*)"><small>\d+</small><a href="([^"]+)"', contents)}
    notes = {}
    citations = []
    for path in ROOT.glob('*.html'):
        if path.name == 'index.html':
            continue
        raw = path.read_text(encoding='utf8')
        n = int(re.search(r'data-note="(\d+)"', raw)[1])
        part = re.search(r'href="index.html#part-\d+">([^<]+)</a>',raw)[1]
        title = plain(re.search('<h1>(.*?)</h1>',raw)[1])
        intro = plain(re.search('<p id="thought">(.*?)</p>',raw)[1])
        body = raw.split('<h1>',1)[1].split('<nav class="turn"',1)[0]
        for href, label in re.findall(r'<a [^>]*href="([^"]+)"[^>]*>(.*?)</a>', body, re.S):
            ref = urlsplit(href)
            printed = re.search(r'\bChapter (\d+)\b', plain(label))
            if printed and not ref.scheme and not ref.netloc and ref.path.endswith('.html'):
                citations.append((path.name, ref.path.removeprefix('./'), int(printed[1])))
        targets = []
        context = {}
        passages = Passages()
        passages.feed(body)
        validate_segments(path.name, passages.segments, concepts[str(n)])
        for url, quote in passages.excerpts():
            ref = urlsplit(url)
            dest = ref.path.removeprefix('./')
            if ref.scheme or ref.netloc or '/' in dest or dest in (path.name,'index.html'):
                continue
            if dest.endswith('.html'):
                if dest not in targets:
                    targets.append(dest)
                context.setdefault(dest, []).append(quote)
        if not targets or 'class="wiki"' not in body:
            raise ValueError(f'Add a meaningful inline link in {path.name}')
        notes[path.name] = dict(n=n, part=plain(part), title=title, intro=intro, out=targets, incoming=[], context=context, concept=concepts[str(n)])
        if str(n) in briefs:
            notes[path.name]['brief'] = briefs[str(n)].to_dict()
        if len(passages.snippets) != len(passages.segments) or not all(passages.snippets):
            raise ValueError(f'Check passage excerpts in {path.name}')
        notes[path.name].update(search_fields(n, raw, terms[path.name]))
        notes[path.name]['snippets'] = passages.snippets
        notes[path.name]['topics'] = [topic for _,topic,_ in passages.segments]
    ordered = dict(sorted(notes.items(),key=lambda pair:pair[1]['n']))
    if {str(p['n']) for p in notes.values()} != set(concepts):
        raise ValueError('Each concept needs an existing chapter')
    for source, target, number in citations:
        if ordered[target]['n'] != number:
            raise ValueError(f'{source} refers to {target} as Chapter {number}')
    for filename, note in ordered.items():
        for target in note['out']:
            ordered[target]['incoming'].append(filename)
    if set(range(1, len(notes)+1)) != {p['n'] for p in notes.values()}:
        raise ValueError('Check chapter numbering')
    for filename,note in ordered.items():
        if not note['incoming']:
            raise ValueError(f'Missing inbound link to {filename}')
    return 'window.bookGraph = '+json.dumps(ordered,ensure_ascii=False,indent=2)+'\n'


def validate_drawings():
    """The shapes must still be legible if a stylesheet fails to load."""
    for chapter in ROOT.glob('*.html'):
        raw = chapter.read_text(encoding='utf8')
        for panel in re.findall(r'<svg\b.*?</svg>', raw, re.S):
            if 'class="brush-underline"' in panel:
                if 'viewBox=' not in panel:
                    raise ValueError(f'{chapter.name} brush underline SVG is missing a viewBox')
                continue
            if 'diagrams.css' not in raw or 'viewBox=' not in panel:
                raise ValueError(f'{chapter.name} is missing responsive diagram styles or a viewBox')
            for rect in re.findall(r'<rect\b[^>]*>', panel):
                if not re.search(r'\bfill="[^"]+"', rect):
                    raise ValueError(f'{chapter.name} would display a black box without CSS')
        if 'diagram-scroll-frame' in raw and 'lens.js' not in raw:
            raise ValueError(f'{chapter.name} has diagrams without a zoom control')
        for name in re.findall(r'href="(figures/[\w.-]+\.excalidraw)"', raw):
            drawing = json.loads((ROOT/name).read_text(encoding='utf8'))
            items = drawing.get('elements', [])
            if (drawing.get('type') != 'excalidraw' or not items or
                    len({item['id'] for item in items}) != len(items)):
                raise ValueError(f'Invalid diagram or duplicate object in {name}')


def version_assets(check):
    # Keep old visits from mixing a cached outline with a newly published chapter.
    project = ROOT.parent
    assets = [*project.glob('*.css'), *project.glob('[!.]*/*.css'), *ROOT.glob('*.js'), project/'reading-position.js', project/'paper-theme.js']
    versions = {
        asset: hashlib.sha256(asset.read_bytes().replace(b'\r\n', b'\n')).hexdigest()[:12]
        for asset in assets
    }
    pattern = r'((?:src|href)=")((?:\.\./)?[\w.-]+\.(?:js|css))(?:\?v=[a-z0-9]+)?(?=")'
    for path in [*project.glob('*.html'), *project.glob('[!.]*/*.html'), *project.glob('[!.]*/page.template')]:
        raw = path.read_text(encoding='utf8')
        head, body = raw.split('</head>', 1)
        def version(m):
            target = (path.parent / m[2]).resolve()
            return m[1]+m[2]+'?v='+versions[target] if target in versions else m[0]
        result = re.sub(pattern, version, head)
        if head != result:
            if check:
                raise SystemExit(f'Refresh asset versions for {path.name} with python network.py')
            path.write_text(result+'</head>'+body, encoding='utf8', newline='\n')


if __name__ == '__main__':
    target = ROOT/'network.js'
    validate_drawings()
    content = render()
    if '--check' in sys.argv:
        if content != target.read_text(encoding='utf8'):
            raise SystemExit('Regenerate chapter navigation with python network.py')
    else:
        target.write_text(content,encoding='utf8',newline='\n')
    version_assets('--check' in sys.argv)
