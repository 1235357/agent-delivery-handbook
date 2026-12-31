# Standalone Chapter Contract: Chapter 21 Before & After Case Study

This document explains the concrete editorial and structural standard enforced across all 51 Engineering Notes chapters, using Chapter 21 (`notes/agent-continue-blog.html`, *Behind a connected badge*) as the reference case study.

## Why Chapter 21 Triggered the Overhaul

When a reader clicked Chapter 21 directly from the portfolio Knowledge Universe with zero prior context, the old page failed in five concrete ways.

### 1. Riddle-bot opener instead of plain-English context

**Before (failed cold-read):**

> "The browser shows a green connection light after a restart. Opening a local file still fails. Which version of the Windows bridge answered, and did it accept this browser's key?"
>
> "I used to look at the green light first. Now I look for the reply to the file request. The light can tell me that a process answered on my PC. Only the request tells me what it let this browser do."

A new reader immediately asked: *What browser? What is a "Windows bridge"? Why is a browser trying to open a local file in the first place?* The opening sounded like a cryptic riddle instead of an engineering story.

**After (standalone standard):**

1. `<section class="chapter-brief" aria-label="Before you read">` appears immediately below the header and states:
   - **Project & Role:** `Agent Continue` · `Creator & maintainer · Browser extension + Windows bridge`
   - **What this system does:** Plain-English summary explaining that Agent Continue connects browser AI chat tabs (ChatGPT, Gemini, Claude) to local files, shell commands, and remote machines through a small background helper running on Windows.
   - **What just went wrong:** Concrete scene describing how Windows restarted overnight, the Chrome extension popup turned green because an older helper responded to the health ping, yet asking the assistant to read a local file immediately failed.
2. The `#thought` lead and opening paragraphs explain cause and effect in warm, direct first-person engineering English instead of choppy two-sentence aphorisms.

### 2. Lifeless 3-word pill instead of an annotated visual flow

**Before:**

`<ol class="trace"><li>Browser</li><li>Windows bridge</li><li>Local file tool</li></ol>`

Three bare nouns told the reader nothing about what succeeded, what warned, or where the request actually stopped.

**After:**

`ChapterBrief.visual_steps` renders 3 to 4 connected status cards (`ok`, `warn`, `fail`, `fix`) right inside the brief, naming the concrete hop and observed signal (for example: extension pings `/readyz` -> `200 OK`, protected `/ext/status` returns `403` or `423`, targeted layer check separates bad pairing from a deliberate operator pause). Bare `<ol class="trace">` stubs are hidden by CSS when `.chapter-brief` is rendered so the top of the article never duplicates the flow.

### 3. Undefined insider codes and acronyms

**Before:**

The opening paragraphs dropped `403`, `invalid_extension_token`, `423`, `bridge_paused`, `MV3`, `DPAPI`, `stdio`, and `L1` through `L6` without telling a beginner what any of them mean.

**After:**

- Every chapter's `glossary` list in `notes/chapter-context.json` defines 2 to 4 essential terms in plain English (`>= 25` characters each) right before the body text.
- Running prose also introduces unfamiliar terms clearly on first use (for example, explaining that HTTP `403` means rejected credentials while HTTP `423` means an operator intentionally locked the bridge).

### 4. Stale SVG version labels

**Before:**

Seven Agent Continue SVG diagrams and their HTML `.figure-transcript` blocks still displayed `Agent Continue v6.3.0`, contradicting the live `v6.8.6` release described on the portfolio and repository.

**After:**

- Every SVG, `.excalidraw` source, and `.figure-transcript` block is updated to the current release label.
- `chapter_domain.py` scans every `notes/figures/*.svg` and `notes/*.html` file during `python -B check.py` and rejects stale `v6.3.0` tags automatically.

### 5. Missing engineering trade-off summary

**Before:**

Readers had to dig deep into tables and code links to learn why the bridge refuses to auto-clear a pause or auto-reinstall on a port conflict.

**After:**

Every chapter closes its above-the-fold brief with a 3-column **Engineering trade-off** strip mirroring the portfolio homepage pattern:

- **First instinct:** What a developer usually tries first (for example, retrying automatically or trusting a green `/readyz` status light).
- **Rule enforced:** The exact engineering invariant built into the system (for example, checking the protected endpoint's status code and preserving any operator `423` pause).
- **Trade-off accepted:** The real UX or operational cost accepted in exchange (for example, requiring an explicit manual resume instead of silent background recovery).

## Editorial Refinement for Margin Passages

Previously, `.passage` left borders and `.tagline .tag` chips looked like heavy colored flashcard labels competing with body prose. The updated `notes/edition.css` keeps `.passage`, `.tagline`, `.tag`, `.subject`, and `.relation` in the DOM for full Passages-rail and keyboard-preview compatibility, while rendering them as quiet 1.5px hairlines and understated uppercase metadata.

## Checklist for Editing or Adding Any Chapter

1. Update or add the chapter entry in `notes/chapter-context.json` matching `ChapterBrief` in `chapter_domain.py`.
2. Read the chapter cold from top to bottom as a CS undergraduate who has never seen the repo:
   - Within 15 seconds, are the system, triggering action, and failure crystal clear?
   - Are every HTTP status code, acronym, and internal tool name defined in plain English?
   - Are there zero em-dashes (`—`) and zero AI boilerplate clichés in the brief and `#thought`?
   - Do SVG labels and `.figure-transcript` text match the current project version?
   - Is solo vs. team vs. course prototype attribution explicit?
3. Run the full validation suite in `AGENTS.md` before committing.
