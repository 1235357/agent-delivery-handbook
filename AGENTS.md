# Engineering Notes Contributor Contract (`1235357/agent-delivery-handbook`)

This repository publishes the 51 illustrated Engineering Notes and 7 interactive Case Labs linked from Tony Ye's portfolio (`https://1235357.github.io/`). Every contributor, coding agent (Codex, Antigravity, Claude), and editor must follow this contract when creating or revising any chapter.

## 1. Why This Contract Exists

Earlier chapter drafts failed cold-read review from readers arriving directly from the portfolio Knowledge Universe or search results. Four defects repeatedly broke comprehension:

1. **Riddle-bot openers:** Leads and first paragraphs jumped straight into cryptic one-liners ("I used to look at the green light first...") without explaining what system was running or what the user tried to do.
2. **Lifeless 3-word pills:** Bare sequence pills (`Browser -> Windows bridge -> Local file tool`) took up above-the-fold space without showing what happened or broke at each hop.
3. **Undefined insider jargon:** HTTP status codes (`401`, `403`, `423`), Windows internals (`DPAPI`, `UIA`, `stdio`), Chrome extension terms (`MV3`), and custom labels (`L1` through `L6`) appeared without plain-English definitions.
4. **Stale version tags:** SVG diagrams and `.figure-transcript` blocks kept old release tags (`v6.3.0`) long after the linked project moved forward (`v6.8.6`).

To prevent regressions, the standalone reading standard is encoded in `chapter_domain.py`, `notes/chapter-context.json`, `network.py`, `notes/reader.js`, and `check.py`.

## 2. The Standalone Chapter Domain Model (`ChapterBrief`)

Every chapter (`"1"` through `"51"`) must have a validated entry in `notes/chapter-context.json`. `network.py` embeds each chapter's `brief` into `window.bookGraph`, and `notes/reader.js` renders `<section class="chapter-brief" aria-label="Before you read">` immediately after `<header class="opening">`.

`chapter_domain.py` enforces the exact `ChapterBrief` schema:

| Field | Type / Bounds | Purpose |
| --- | --- | --- |
| `project` | `str` (`>= 2` chars) | Exact project name matching the chapter's project card in `network.py`. |
| `role` | `str` (`>= 5` chars) | Honest provenance and scope (for example, `"Open-source project creator & maintainer · Browser extension + Windows bridge"` or `"Course prototype · Solo engineering"`). |
| `what_it_is` | `str` (`>= 60` chars) | Plain-English explanation of what the system or tool does and why someone uses it, assuming zero prior context. |
| `why_this_happened` | `str` (`>= 60` chars) | Concrete real-world moment right before the failure occurred. |
| `visual_steps` | `list` of `3..4` objects | Each step has `step` (`1..36` chars), `detail` (`20..150` chars), and `state` in `{"ok", "warn", "fail", "fix"}`. |
| `glossary` | `list` of `2..4` objects | Each entry has `term` (`>= 1` char) and `plain` (`>= 25` chars) explaining insider terms or status codes used in that chapter. |
| `tradeoff` | object `{instinct, rule, cost}` | Three fields (`>= 30` chars each) rendered as a 3-column strip: **First instinct**, **Rule enforced**, and **Trade-off accepted**. |

See `docs/STANDALONE-CHAPTER-CONTRACT.md` for a concrete Chapter 21 before/after walkthrough.

## 3. Writing Standards (`teach` + `unslop`)

1. **Zero assumed context:** A CS undergraduate or hiring engineer landing cold on any single URL must understand within 15 seconds what system this is, what action triggered the bug, and why the fix matters.
2. **Concrete cause and effect:** Write in natural, direct first-person engineering English. Avoid choppy aphorism fragments and suspenseful riddles.
3. **Define jargon on first use:** Every HTTP code, acronym, protocol, or internal metric used in a chapter must be defined in `glossary` and explained naturally where it first appears in prose.
4. **Honest attribution:** Clearly distinguish solo production tools, team practicum projects, course prototypes, and synthetic benchmark datasets.
5. **Strict punctuation and anti-slop rules (enforced by `chapter_domain.py`):**
   - Do **not** use em-dashes (`—`) in `notes/chapter-context.json` or chapter `#thought` leads. Use periods or commas instead.
   - Do **not** use AI filler words (`delve`, `crucial`, `seamless`, `robust`, `tapestry`, `vibrant`, `pivotal`, `showcase`, `testament`) or the `not just X, but Y` template in chapter briefs or `#thought` leads.

## 4. Visual Flow, SVG Freshness, DOM Contracts, and Palette

- **No stale release labels:** Keep SVG figures, `.excalidraw` sources, and HTML `.figure-transcript` text synchronized with live project versions. `chapter_domain.py` fails CI if `v6.3.0` appears anywhere in `notes/figures/*.svg` or `notes/*.html`.
- **Light-only Sunlit Paper palette:** All pages use Sunlit Paper Klein (`#fbfaf8`, `#002fa7`) and the optional Forest Ink paper variant (`html[data-paper="forest"]`). Never introduce dark mode (`prefers-color-scheme: dark`, `.night`, `#100f0d`, `#161513`) or the retired warm beige `#f6f5f0` token. `check.py` blocks all of these.
- **Preserve DOM and test contracts:**
  - Keep all existing `id="..."` anchors, legacy `<span id="..."></span>` / `<a id="..."></a>` aliases, `h2[id]`, `h3[id]`, and `figure[id]` targets.
  - Keep all `data-kind`, `data-topic`, and `data-for` passage attributes aligned with `notes/concepts.json`, and keep each chapter's concept term naturally in running prose so `#concept` attaches.
  - Keep all `#thought a.wiki:not(.term)` links with `data-hint` descriptions.
  - Keep all interactive `.experiment` widgets untouched (Ch. 01, 04, 09, 12, 41, 45).
  - Keep Chapter 37's `.contrast` block (`Test minimum15.0.90`) and never mention `15.0.90` inside Chapter 35 (`notes/blog-zebra-02-versioned-triage.html` or its brief).
  - Keep Chapter 30's `#worked-trace-frozen-qwen25-3b-0-7-7-7` heading and `projects/qwen-tool-call-controller.html` link intact.

## 5. Public Sanitization Rule

This repository is public. Never commit blocked client identifiers, private internal paths, or LAN address patterns listed in `check.py`'s `_ENCODED_BLOCKLIST` anywhere in HTML, JSON, Python, SVG, comments, or documentation. Do not echo decoded blocklist strings into commit messages or docs. Always run `python -B check.py` before committing.

## 6. Mandatory Verification Before Push

Run from the repository root after every chapter, brief, script, or stylesheet edit:

```powershell
python -B chapter_domain.py --check
python -B network.py
python -B network.py --check
python -B check.py
python -B -m unittest test_fragments
```

With external `jsdom@26.1.0` on `NODE_PATH` and the built portfolio directory in `PORTFOLIO_DIST`:

```powershell
node check-reader.cjs
node check-return.cjs
node check-decisions.cjs
python -B check_fragments.py <PORTFOLIO_DIST> <ZEBRA_DOCS>
```

After pushing a new `main` commit to `1235357/agent-delivery-handbook`, update the reviewed handbook SHA in `1235357/1235357.github.io` (`scripts/check-project-sources.py`) so the portfolio stays pinned to the deployed edition.

## 7. Project vs. Employment Attribution Boundary

Every contributor and coding agent must maintain a strict boundary between **open-source / collaborative GitHub organization projects**, **academic coursework or research**, and **paid employment or internships** across chapter briefs (`notes/chapter-context.json`), chapter prose, portfolio cards, and profile documents:

1. **Separate open-source GitHub organization projects from employment:** Never describe collaborative repositories hosted under a shared GitHub organization as paid employment, a job title, or work experience. Label their `role` fields explicitly as open-source projects, project contributors, maintainers, or open-source infrastructure projects (for example, `"Open-source project creator & maintainer · Browser extension + Windows bridge"`, `"Open-source project contributor · Multi-provider email server for AI assistants"`, or `"Open-source infrastructure project · Local LLM serving"`). Reserve employment framing strictly for verified paid roles and internships.
2. **Separate authored PRs, co-authored commits, and unmerged proposals:** Never collapse co-authored commits inside another contributor's pull request into an authored PR range, and never claim an open or unmerged pull request as live, merged, or shipped production code. Any reference to an unmerged proposal must explicitly mark its status (for example, `open PR #170 (not yet merged)`) and describe what it proposes rather than claiming production deployment.
3. **Preserve public sanitization while staying honest:** Maintain accurate solo vs. collaborative attribution without introducing any blocked identifier from `check.py`'s `_ENCODED_BLOCKLIST`. Always verify with `python -B chapter_domain.py --check` and `python -B check.py` before committing.

4. Check repository visibility separately from team membership. Studio is a public product with a private codebase. WeFlow-Harness is a personal public repository. Check the owner and license before labeling a project open source.

## 8. Let readers follow a decision

An Engineering Note must stand on its own for a first-time reader. Keep the incident, terms, evidence, counterexample and trade-off together. Draw the sequence from the chapter brief and let the reader inspect one step or expand all. For a comparison, change one condition and show the new outcome, its cause and the next action. Label illustrative records and proposals. Verify keyboard, phone, both paper themes, print and deep links. Keep the complete explanation available in the prose. A portfolio visitor needs a quicker product demonstration and a link here for the reasoning.

For each system design diagram, name the actors, label what crosses each boundary and keep time in reading order. Change one condition. Show where the request stops, what evidence separates two explanations and how to test the choice. Preserve a stable fragment and link back to the matching portfolio component map.

When two failures produce the same answer, show the first different record. In Note 09, keep the question fixed and distinguish moving a row from changing its cells. Let readers follow both values from the source to the lookup and reproduce the returned label as well as the number. A proposed source check belongs outside the recorded execution path.

For a tool check, trace the reply and the execution log separately. Name the state owner, the first check that fails, and what a passing result leaves unknown. Keep the four local examples and the source revision at Note 21, #read-receipt. Check direct navigation after a narrow reload.
