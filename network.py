"""Index authored chapter links, excluding the outline, global nav and page turns."""
import json
import hashlib
import re
import sys
from html import unescape
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent / 'notes'


def plain(s):
    return ' '.join(unescape(re.sub('<[^>]*>', '', s)).split())


def render():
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
        for url in re.findall(r'<a [^>]*href="([^"]+)"',body):
            ref = urlsplit(url)
            dest = ref.path.removeprefix('./')
            if ref.scheme or ref.netloc or '/' in dest or dest in (path.name,'index.html'):
                continue
            if dest.endswith('.html') and dest not in targets:
                targets.append(dest)
        if not targets or 'class="wiki"' not in body:
            raise ValueError(f'Add a meaningful inline link in {path.name}')
        notes[path.name] = dict(n=n, part=plain(part), title=title, intro=intro, out=targets, incoming=[])
    ordered = dict(sorted(notes.items(),key=lambda pair:pair[1]['n']))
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


def version_assets(check):
    # Keep old visits from mixing a cached outline with a newly published chapter.
    versions = {}
    for asset in ROOT.iterdir():
        if asset.suffix in ('.css', '.js'):
            data = asset.read_bytes().replace(b'\r\n', b'\n')
            versions[asset.name] = hashlib.sha256(data).hexdigest()[:12]
    pattern = r'((?:src|href)=")([\w.-]+\.(?:js|css))(?:\?v=[a-f0-9]+)?(?=")'
    for path in ROOT.glob('*.html'):
        raw = path.read_text(encoding='utf8')
        head, body = raw.split('</head>', 1)
        result = re.sub(pattern, lambda m: m[1]+m[2]+'?v='+versions[m[2]], head)
        if head != result:
            if check:
                raise SystemExit(f'Refresh asset versions for {path.name} with python network.py')
            path.write_text(result+'</head>'+body, encoding='utf8', newline='\n')


if __name__ == '__main__':
    target = ROOT/'network.js'
    content = render()
    if '--check' in sys.argv:
        if content != target.read_text(encoding='utf8'):
            raise SystemExit('Regenerate chapter navigation with python network.py')
    else:
        target.write_text(content,encoding='utf8')
    version_assets('--check' in sys.argv)
