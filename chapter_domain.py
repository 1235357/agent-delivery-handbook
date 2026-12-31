"""Typed domain model and CI validator for standalone Engineering Notes chapter briefs."""
from __future__ import annotations

import argparse
from dataclasses import dataclass
from html import unescape
import json
from pathlib import Path
import re
import sys
from typing import Literal

VALID_STATES = frozenset({"ok", "warn", "fail", "fix"})
SHARD_NAMES = ("part1_2.json", "part3_4.json", "part5_6.json")
EXPECTED_CHAPTERS = tuple(str(n) for n in range(1, 52))

# Reject AI boilerplate and contrastive clichés in standalone briefs and chapter leads.
ANTI_SLOP_RE = re.compile(
    r"\b(?:delve|crucial|seamless|robust|tapestry|vibrant|pivotal|showcase|testament)\b"
    r"|\bnot\s+just\b[^.!?\n]{1,140}\bbut\b",
    re.IGNORECASE,
)
STALE_VERSION_RE = re.compile(r"\bv6\.3\.0\b", re.IGNORECASE)
EM_DASH = "\u2014"


@dataclass(frozen=True)
class VisualStep:
    step: str
    detail: str
    state: Literal["ok", "warn", "fail", "fix"]

    def to_dict(self) -> dict[str, str]:
        return {"step": self.step, "detail": self.detail, "state": self.state}


@dataclass(frozen=True)
class GlossaryItem:
    term: str
    plain: str

    def to_dict(self) -> dict[str, str]:
        return {"term": self.term, "plain": self.plain}


@dataclass(frozen=True)
class TradeoffStrip:
    instinct: str
    rule: str
    cost: str

    def to_dict(self) -> dict[str, str]:
        return {"instinct": self.instinct, "rule": self.rule, "cost": self.cost}


@dataclass(frozen=True)
class ChapterBrief:
    project: str
    role: str
    what_it_is: str
    why_this_happened: str
    visual_steps: tuple[VisualStep, ...]
    glossary: tuple[GlossaryItem, ...]
    tradeoff: TradeoffStrip

    def to_dict(self) -> dict[str, object]:
        return {
            "project": self.project,
            "role": self.role,
            "what_it_is": self.what_it_is,
            "why_this_happened": self.why_this_happened,
            "visual_steps": [item.to_dict() for item in self.visual_steps],
            "glossary": [item.to_dict() for item in self.glossary],
            "tradeoff": self.tradeoff.to_dict(),
        }


def _repo_root(root: Path | str | None = None) -> Path:
    return Path(root).resolve() if root is not None else Path(__file__).resolve().parent


def _plain_html(fragment: str) -> str:
    return " ".join(unescape(re.sub(r"<[^>]*>", "", fragment)).split())


def _check_prose_rules(label: str, text: str, errors: list[str], *, chapter_key: str | None = None) -> None:
    if EM_DASH in text:
        errors.append(f"{label}: contains forbidden em-dash (U+2014); use a period or comma")
    hit = ANTI_SLOP_RE.search(text)
    if hit:
        errors.append(f"{label}: matched forbidden phrasing {hit.group(0)!r}")
    if chapter_key == "35" and "15.0.90" in text:
        errors.append(
            f"{label}: Chapter 35 must not mention '15.0.90' (check-reader.cjs verifies the sample minimum stays in Ch. 37)"
        )


def _require_str(
    obj: dict,
    field: str,
    prefix: str,
    errors: list[str],
    *,
    min_len: int = 1,
    max_len: int | None = None,
    chapter_key: str | None = None,
) -> str:
    value = obj.get(field)
    if not isinstance(value, str):
        errors.append(f"{prefix}.{field}: expected string, got {type(value).__name__}")
        return ""
    cleaned = value.strip()
    if len(cleaned) < min_len:
        errors.append(f"{prefix}.{field}: must be at least {min_len} chars (got {len(cleaned)})")
    if max_len is not None and len(cleaned) > max_len:
        errors.append(f"{prefix}.{field}: must be at most {max_len} chars (got {len(cleaned)})")
    _check_prose_rules(f"{prefix}.{field}", cleaned, errors, chapter_key=chapter_key)
    return cleaned


def parse_brief(chapter_key: str, raw: object, errors: list[str]) -> ChapterBrief | None:
    prefix = f"chapter {chapter_key}"
    if not isinstance(raw, dict):
        errors.append(f"{prefix}: expected object, got {type(raw).__name__}")
        return None

    project = _require_str(raw, "project", prefix, errors, min_len=2, chapter_key=chapter_key)
    role = _require_str(raw, "role", prefix, errors, min_len=5, chapter_key=chapter_key)
    what_it_is = _require_str(raw, "what_it_is", prefix, errors, min_len=60, chapter_key=chapter_key)
    why_this_happened = _require_str(raw, "why_this_happened", prefix, errors, min_len=60, chapter_key=chapter_key)

    raw_steps = raw.get("visual_steps")
    steps: list[VisualStep] = []
    if not isinstance(raw_steps, list):
        errors.append(f"{prefix}.visual_steps: expected list")
    else:
        if not (3 <= len(raw_steps) <= 4):
            errors.append(f"{prefix}.visual_steps: expected 3..4 steps, got {len(raw_steps)}")
        for idx, item in enumerate(raw_steps):
            sp = f"{prefix}.visual_steps[{idx}]"
            if not isinstance(item, dict):
                errors.append(f"{sp}: expected object")
                continue
            step = _require_str(item, "step", sp, errors, min_len=1, max_len=36, chapter_key=chapter_key)
            detail = _require_str(item, "detail", sp, errors, min_len=20, max_len=150, chapter_key=chapter_key)
            state = item.get("state")
            if not isinstance(state, str) or state not in VALID_STATES:
                errors.append(f"{sp}.state: must be one of {sorted(VALID_STATES)}, got {state!r}")
                state = "ok"
            steps.append(VisualStep(step=step, detail=detail, state=state))  # type: ignore[arg-type]

    raw_glossary = raw.get("glossary")
    glossary: list[GlossaryItem] = []
    if not isinstance(raw_glossary, list):
        errors.append(f"{prefix}.glossary: expected list")
    else:
        if not (2 <= len(raw_glossary) <= 4):
            errors.append(f"{prefix}.glossary: expected 2..4 items, got {len(raw_glossary)}")
        for idx, item in enumerate(raw_glossary):
            gp = f"{prefix}.glossary[{idx}]"
            if not isinstance(item, dict):
                errors.append(f"{gp}: expected object")
                continue
            term = _require_str(item, "term", gp, errors, min_len=1, chapter_key=chapter_key)
            plain = _require_str(item, "plain", gp, errors, min_len=25, chapter_key=chapter_key)
            glossary.append(GlossaryItem(term=term, plain=plain))

    raw_tradeoff = raw.get("tradeoff")
    if not isinstance(raw_tradeoff, dict):
        errors.append(f"{prefix}.tradeoff: expected object")
        tradeoff = TradeoffStrip(instinct="", rule="", cost="")
    else:
        tp = f"{prefix}.tradeoff"
        tradeoff = TradeoffStrip(
            instinct=_require_str(raw_tradeoff, "instinct", tp, errors, min_len=30, chapter_key=chapter_key),
            rule=_require_str(raw_tradeoff, "rule", tp, errors, min_len=30, chapter_key=chapter_key),
            cost=_require_str(raw_tradeoff, "cost", tp, errors, min_len=30, chapter_key=chapter_key),
        )

    return ChapterBrief(
        project=project,
        role=role,
        what_it_is=what_it_is,
        why_this_happened=why_this_happened,
        visual_steps=tuple(steps),
        glossary=tuple(glossary),
        tradeoff=tradeoff,
    )


def _load_shard_mapping(root: Path) -> dict[str, object]:
    shard_dir = root / "notes" / "context_shards"
    merged: dict[str, object] = {}
    errors: list[str] = []
    for name in SHARD_NAMES:
        shard_path = shard_dir / name
        if not shard_path.is_file():
            errors.append(f"Missing shard file: {shard_path.relative_to(root).as_posix()}")
            continue
        data = json.loads(shard_path.read_text(encoding="utf-8"))
        if not isinstance(data, dict):
            errors.append(f"{name}: expected top-level JSON object")
            continue
        for key, value in data.items():
            skey = str(key)
            if skey in merged:
                errors.append(f"Duplicate chapter key {skey!r} found in {name}")
            merged[skey] = value
    if errors:
        raise ValueError("Shard load failed:\n- " + "\n- ".join(errors))
    return dict(sorted(merged.items(), key=lambda pair: int(pair[0]) if pair[0].isdigit() else 999))


def load_briefs(root: Path | str | None = None, *, from_shards: bool = False) -> dict[str, ChapterBrief]:
    base = _repo_root(root)
    if from_shards:
        raw_map = _load_shard_mapping(base)
    else:
        context_path = base / "notes" / "chapter-context.json"
        if not context_path.is_file():
            raise FileNotFoundError(
                f"Missing {context_path.relative_to(base).as_posix()}; run python -B chapter_domain.py --merge"
            )
        raw_map = json.loads(context_path.read_text(encoding="utf-8"))
        if not isinstance(raw_map, dict):
            raise ValueError("notes/chapter-context.json must contain a top-level JSON object")

    errors: list[str] = []
    briefs: dict[str, ChapterBrief] = {}
    for key in sorted(raw_map, key=lambda item: int(item) if str(item).isdigit() else 999):
        parsed = parse_brief(str(key), raw_map[key], errors)
        if parsed is not None:
            briefs[str(key)] = parsed
    if errors:
        raise ValueError("Chapter brief validation failed:\n- " + "\n- ".join(errors))
    return briefs


def merge_shards(root: Path | str | None = None) -> Path:
    base = _repo_root(root)
    briefs = load_briefs(base, from_shards=True)
    keys = tuple(briefs.keys())
    if keys != EXPECTED_CHAPTERS:
        missing = [k for k in EXPECTED_CHAPTERS if k not in briefs]
        extra = [k for k in briefs if k not in EXPECTED_CHAPTERS]
        raise ValueError(f"Incomplete shard coverage: missing={missing}, extra={extra}")
    payload = {key: briefs[key].to_dict() for key in EXPECTED_CHAPTERS}
    out_path = base / "notes" / "chapter-context.json"
    out_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    return out_path


def validate_shard_file(shard_path: Path | str) -> dict[str, ChapterBrief]:
    path = Path(shard_path).resolve()
    data = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(data, dict) or not data:
        raise ValueError(f"{path.name}: expected a non-empty JSON object keyed by chapter numbers")
    errors: list[str] = []
    briefs: dict[str, ChapterBrief] = {}
    for key in sorted(data, key=lambda item: int(item) if str(item).isdigit() else 999):
        skey = str(key)
        if skey not in EXPECTED_CHAPTERS:
            errors.append(f"{path.name}: unexpected chapter key {skey!r}")
            continue
        parsed = parse_brief(skey, data[key], errors)
        if parsed is not None:
            briefs[skey] = parsed
    if errors:
        raise ValueError(f"Shard validation failed for {path.name}:\n- " + "\n- ".join(errors))
    return briefs


def validate_briefs(root: Path | str | None = None) -> dict[str, ChapterBrief]:
    base = _repo_root(root)
    context_path = base / "notes" / "chapter-context.json"
    errors: list[str] = []
    briefs: dict[str, ChapterBrief] = {}

    if not context_path.is_file():
        errors.append("Missing notes/chapter-context.json (run python -B chapter_domain.py --merge)")
    else:
        raw_map = json.loads(context_path.read_text(encoding="utf-8"))
        if not isinstance(raw_map, dict):
            errors.append("notes/chapter-context.json: expected top-level JSON object")
        else:
            missing = [k for k in EXPECTED_CHAPTERS if k not in raw_map]
            extra = [str(k) for k in raw_map if str(k) not in EXPECTED_CHAPTERS]
            if missing:
                errors.append(f"notes/chapter-context.json: missing chapter keys {missing}")
            if extra:
                errors.append(f"notes/chapter-context.json: unexpected chapter keys {extra}")
            for key in EXPECTED_CHAPTERS:
                if key in raw_map:
                    parsed = parse_brief(key, raw_map[key], errors)
                    if parsed is not None:
                        briefs[key] = parsed

    notes_dir = base / "notes"
    for html_path in sorted(notes_dir.glob("*.html")):
        if html_path.name == "index.html":
            continue
        raw = html_path.read_text(encoding="utf-8")
        if STALE_VERSION_RE.search(raw):
            errors.append(f"{html_path.relative_to(base).as_posix()}: contains stale 'v6.3.0' version label")
        thought_match = re.search(r'<p\b[^>]*id="thought"[^>]*>(.*?)</p>', raw, re.S)
        if not thought_match:
            errors.append(f"{html_path.relative_to(base).as_posix()}: missing #thought lead paragraph")
        else:
            thought_text = _plain_html(thought_match.group(1))
            _check_prose_rules(f"{html_path.name}#thought", thought_text, errors)

    figures_dir = notes_dir / "figures"
    if figures_dir.is_dir():
        for svg_path in sorted(figures_dir.glob("*.svg")):
            svg_raw = svg_path.read_text(encoding="utf-8", errors="ignore")
            if STALE_VERSION_RE.search(svg_raw):
                errors.append(f"{svg_path.relative_to(base).as_posix()}: contains stale 'v6.3.0' version label")

    if errors:
        raise ValueError("Standalone chapter contract check failed:\n- " + "\n- ".join(errors))
    return briefs


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Merge and validate Engineering Notes chapter briefs.")
    parser.add_argument("--merge", action="store_true", help="Merge notes/context_shards/*.json into notes/chapter-context.json.")
    parser.add_argument("--check", action="store_true", help="Validate 51/51 chapter briefs, leads, and SVG freshness.")
    parser.add_argument("--check-shard", metavar="PATH", help="Validate one shard JSON file in isolation.")
    args = parser.parse_args(argv)

    if not (args.merge or args.check or args.check_shard):
        parser.print_help()
        return 2

    try:
        if args.check_shard:
            shard_briefs = validate_shard_file(args.check_shard)
            print(json.dumps({"shard": str(args.check_shard), "validated_chapters": len(shard_briefs), "status": "ok"}))
            return 0
        if args.merge:
            out_path = merge_shards()
            print(json.dumps({"merged": out_path.name, "chapters": len(EXPECTED_CHAPTERS), "status": "merged"}))
            if not args.check:
                return 0
        if args.check:
            briefs = validate_briefs()
            print(json.dumps({"briefs": len(briefs), "status": "ok"}))
            return 0
    except (FileNotFoundError, ValueError, json.JSONDecodeError) as exc:
        print(str(exc), file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
