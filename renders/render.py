"""Which artifact was reviewed? A deterministic example with no external I/O.

All IDs, facts and acknowledgments are fictional. An approved review represents
a decision supplied to this teaching model, not an identity or signature check.
"""
from dataclasses import dataclass, asdict, replace
from hashlib import sha256
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent


def graphic(minutes: int) -> bytes:
    """Draw a fictional transit poster, using only fixed geometry and text."""
    if type(minutes) is not int or not 1 <= minutes <= 60:
        raise ValueError("Expected a minute interval from 1 to 60.")
    stops = ''.join(f'<circle cx="{x}" cy="{y}" r="10" fill="#fafaf8" stroke="#0a0a0a" stroke-width="4"/>'
                    for x, y in [(32, 194), (102, 194), (168, 128), (244, 128), (308, 64), (400, 64)])
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 432 256">'
            f'<title>Fictional Blue Line, every {minutes} min</title>'
            '<rect width="432" height="256" fill="#fafaf8"/>'
            '<g fill="#002fa7" font-family="Arial,sans-serif" font-weight="bold">'
            '<text x="22" y="37" font-size="17" letter-spacing="1">BLUE LINE</text>'
            f'<text x="21" y="108" font-size="82" letter-spacing="-4">{minutes}</text>'
            '<text x="25" y="136" font-size="17">MINUTES</text>'
            '<path d="M32 194H102L168 128H244L308 64H400" stroke="#002fa7" stroke-width="14" fill="none"/>'
            f'{stops}<rect x="264" y="169" width="144" height="64" fill="#ffd500"/>'
            '<text x="278" y="213" font-size="33" fill="#0a0a0a">R / 07</text>'
            '<text x="22" y="237" font-size="13" fill="#0a0a0a">SYNTHETIC TIMETABLE</text>'
            '</g></svg>\n').encode()


def digest(value: bytes) -> str:
    return sha256(value).hexdigest()


@dataclass(frozen=True)
class Render:
    job: str
    completed: str | None
    history: str | None
    node: str
    output: bytes | None
    filename: str
    caption: str
    destination: str
    workflow: str
    cached: bool = False

    def key(self):
        if not (self.job and self.completed == self.job == self.history and
                self.node == "save-poster" and self.output and
                self.caption.strip() and self.destination.strip() and self.workflow.strip()):
            return None
        manifest = dict(sha256=digest(self.output), caption=self.caption,
                        destination=self.destination, workflow=self.workflow)
        return digest(json.dumps(manifest, ensure_ascii=False, sort_keys=True,
                                 separators=(",", ":")).encode("utf-8"))


@dataclass(frozen=True)
class Review:
    key: str | None
    active: bool


@dataclass(frozen=True)
class Delivery:
    request: str
    submitted_key: str
    accepted_request: str | None = None
    post: str | None = None
    seen_post: str | None = None
    seen_key: str | None = None


def assess(render: Render, review: Review, attempt: Delivery | None = None) -> str:
    """Return one display decision. Nothing here can contact a platform."""
    current = render.key()
    if attempt is not None:
        # Resolve an existing handoff before considering any new one.
        if not current or not attempt.request or current != attempt.submitted_key:
            return "investigate"
        if review.key != current or not review.active:
            return "investigate"
        if not attempt.accepted_request:
            return "unknown"
        if attempt.accepted_request != attempt.request:
            return "investigate"
        if attempt.seen_post is None and attempt.seen_key is None:
            return "accepted"
        if attempt.post and attempt.seen_post == attempt.post and attempt.seen_key == current:
            return "observed"
        return "investigate"
    if not review.active:
        return "stop"
    if not current:
        return "wait"
    if review.key != current:
        return "review"
    return "ready"


BASE = Render("render-1", "render-1", "render-1", "save-poster", graphic(12),
              "poster.svg", "Blue Line timetable", "exhibit", "layout-v1")
REVIEW = Review(BASE.key(), True)
SENT = Delivery("send-1", BASE.key(), "send-1", "post-1")
SEEN = replace(SENT, seen_post="post-1", seen_key=BASE.key())
CASES = [
('renamed','The approved file was renamed','ready','Only the filename changed. The bytes, caption, audience and workflow still match the review.'),
('changed','Same name, new artwork','review','The schedule changed from 12 to 18 minutes. The old review refers to a different file.'),
('caption','Same artwork, new claim','review','The attached text promises a shorter wait. Its wording was never reviewed.'),
('channel','Another audience','review','A review for the exhibit does not authorize a different destination.'),
('partial','One node finished','wait','One preview appeared. The full job has no completion event.'),
('missing','History has no output','wait','The worker finished, but history cannot identify a saved artifact.'),
('receipt','Delivery accepted','accepted','The destination acknowledged the request. No public copy has been observed.'),
('visible','Publication observed','observed','The publication record matches this request and the readback confirms this version.'),
('unknown','Reply missing','unknown','The handoff may already have happened. Reconcile this request before trying again.'),
('stale','Readback of another version','investigate','A post exists, but the observed copy belongs to a different review.'),
('revoked','Permission withdrawn','stop','The reviewer withdrew permission. The file still matches, but its approval is no longer active.'),
('cache','Cached render, same output','ready','The job finished and yielded identical bytes. A cache hit supplies no evidence of a fresh render.')
]


def variations():
    different = replace(BASE, output=graphic(18))
    return {
        "renamed": (replace(BASE, filename="exhibit.svg"), REVIEW, None),
        "changed": (different, REVIEW, None),
        "caption": (replace(BASE, caption="A train every six minutes"), REVIEW, None),
        "channel": (replace(BASE, destination="campus bulletin"), REVIEW, None),
        "partial": (replace(BASE, completed=None), REVIEW, None),
        "missing": (replace(BASE, output=None), REVIEW, None),
        "receipt": (BASE, REVIEW, SENT),
        "visible": (BASE, REVIEW, SEEN),
        "unknown": (BASE, REVIEW, Delivery("send-1", BASE.key())),
        "stale": (BASE, REVIEW, replace(SEEN, seen_key=different.key())),
        "revoked": (BASE, replace(REVIEW, active=False), None),
        "cache": (replace(BASE, job="render-2", completed="render-2",
                          history="render-2", cached=True), REVIEW, None)
    }


def snapshots():
    result = []
    examples = variations()
    paths = {graphic(i): f"line-{i}.svg" for i in (12, 18)}
    for key, title, expected, note in CASES:
        render, approval, attempt = examples[key]
        actual = assess(render, approval, attempt)
        if expected != actual:
            raise RuntimeError(f"{key} returned {actual}, not {expected}")
        result.append(dict(id=key, title=title, decision=actual, explanation=note,
                           output=paths.get(render.output), label=render.filename, job=render.job,
                           completed=bool(render.completed), cached=render.cached,
                           content=digest(render.output) if render.output else None,
                           reviewed=approval.key, current=render.key(), active=approval.active,
                           caption=render.caption, destination=render.destination,
                           delivery=asdict(attempt) if attempt else None))
    return result


if __name__ == "__main__":
    if sys.argv[1:] == ["--build"]:
        template = (ROOT / "page.template").read_text(encoding="utf-8")
        for x in (12, 18):
            (ROOT / f"line-{x}.svg").write_bytes(graphic(x))
        data = json.dumps(snapshots(), ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
        (ROOT / "index.html").write_text(template.replace("__FIXTURE__", data),
                                         encoding="utf-8", newline="\n")
    elif sys.argv[1:]:
        raise SystemExit("Use --build to regenerate the static page, or omit it for JSON.")
    else:
        print(json.dumps(snapshots(), indent=2))
