# Engineering notes and Agent Delivery Handbook

I write about the moment a result stops making sense. In [chapter 9](notes/09-structured-data-rag.html), a missing row changes a percentage. In [chapter 23](notes/blog-ac-03-l1-l6-recovery.html), two replies from the same computer tell different stories.

In the reader, hover over a linked phrase or focus it with the keyboard. The right margin lists the chapter outline and both directions of each connection. Each backlink previews its own passage. On touchscreens, tap a linked phrase once for a preview. Use the link in the preview to read the full note.

Open **Passages** to skim the argument or highlight a few kinds of material. **Concepts** searches the term, definition and chapter together. Choosing a result takes you to the passage that explains it. Font size and night mode stay on your device.

The portfolio maps every published chapter to an asteroid. The [orbit link for chapter 23](https://1235357.github.io/#sky-23) opens its incoming and outgoing links. Keep note numbers and URLs stable. After changing the book, regenerate the graph and asset versions with `python network.py`, verify them with `python network.py --check`, then refresh the public map snapshot in the portfolio with `python refresh_sky.py PATH_TO_HANDBOOK`. The book still works when the portfolio is offline.

[Read the three opening stories](notes/index.html) · [Editing the book](EDITING.md) · [Case lab](cases.html) · [Portfolio](https://1235357.github.io/)

The reading edition has a separate release cycle from the portfolio. Its first edition draws on Zhentong Ye’s published engineering notes at [2306469](https://github.com/1235357/1235357.github.io/tree/2306469). The chapter HTML and figures in this repository are now the source. Keep the author’s observations, original illustrations, attribution and the distinction between a worked example and a measured result. Keep quizzes and required actions out of the reading path. The case lab is independent.

Edit the chapter and its opening, then run `python -B network.py` and `python -B check.py`. Link the words that explain the relationship to another chapter using a relative anchor. The index derives backlinks from the actual text and excludes page turns. Give each new chapter a stable filename and number, and a row in the contents. Check that a backlink highlights the relevant sentence and the preview can be dismissed. A reader can use the HTML without JavaScript. Keep the private collection and vault out of this repository.

For a quick visual check, switch between the extracted passage and the report in [chapter 4](notes/04-preserve-evidence-before-embedding.html). The unit changes while both year headings stay visible. In [chapter 9](notes/09-structured-data-rag.html), add the cloud segment. Compute stays at $11,240 million and its share drops to 75.84%. On a wide screen, hover over the second reference from chapter 21 in [chapter 23](notes/blog-ac-03-l1-l6-recovery.html). The quoted words should light up inside the right rail and leave both request results visible.

Keep the short comparisons in `notes/reader.js` aligned with the figures in the text. A repeated citation gets a separate anchor such as `#ref-23-2`. Test each occurrence after edits and keep original OSEF illustrations with their paper attribution.

## Seven independent simulations

An agent can finish a job while the order is refunded, the reply is missing, the artwork has changed, a storefront prints an unmodeled phone shell, an outreach agent mistakes a proxy timeout for a permanent bounce, a desktop computer-use agent (CUA) drops a clipped chat bubble and loops on its own echo, or an ops assistant speaks uninvited in a client room and overshoots delayed cloud spend caps. These seven small, executable case studies show what a person can verify at each step.

[English overview](case-study.html) · [How to read from zero](case-study.html#reading-method) · [Interactive handbook](cases.html) · [Weekly report analysis](payments/lesson.html) · [Notification recovery](notices/index.html) · [Poster review notes](renders/index.html#walkthrough) · [Storefront & POD gate](storefront/index.html) · [B2B outreach & copy-iteration gate](outreach/index.html) · [Desktop CUA gate](cua/index.html) · [Governance & cost gate](governance/index.html)

| Case | What to change | Evidence to inspect |
| --- | --- | --- |
| [01 · Payments](payments/index.html) | Change the refund and compare eligible amounts. | [Accounting rules](payments/examples/delivery-ledger/accounting.py) · [Walkthrough](payments/guide.html) |
| [02 · Notifications](notices/guide.html) | Stop the worker immediately before or after the provider call. | [Outbox](notices/notice_outbox.py) · [Six histories](notices/traces.json) · [Engineering notes](notices/engineering-note.html) |
| [03 · Poster review](renders/index.html) | Rename the file, modify the timetable, change the caption or lose the reply. | [Decision code and synthetic SVGs](renders/render.py) · [Checks](renders/test_render.py) |
| [04 · Storefront & POD gate](storefront/index.html) | Toggle supplier provenance, replay a signed webhook, or request an unmodeled `Slate-7` shell at 150 DPI. | [Gate code](storefront/storefront_gate.py) · [Tests](storefront/test_storefront_gate.py) · [Case guide](storefront/guide.html) |
| [05 · B2B outreach & RSI gate](outreach/index.html) | Isolate a `450` SOCKS timeout, reject `asset@16.14.0.js`, triage `554` NDR vs. `CW511L` specs, or test `send_unknown` and 72h `n<30` cohorts. | [Gate code](outreach/outreach_gate.py) · [Tests](outreach/test_outreach_gate.py) · [Case guide](outreach/guide.html) |
| [06 · Desktop CUA gate](cua/index.html) | Keep tall clipped bubbles (`y=-120, h=420`), inspect `last[-300:]` tail evidence, reject `Escape` tray hazards, stop `RelayBot` self-echoes, pack UTF-8 handoffs, and enforce tokens + `max_steps`. | [Gate code](cua/cua_gate.py) · [Tests](cua/test_cua_gate.py) · [Case guide](cua/guide.html) |
| [07 · Governance & cost gate](governance/index.html) | Enforce `exec-room` / `dev-room` autonomy bounds, suppress `[Heartbeat]` / bloated briefs, block read-only pretend writes, fence `CloudEdge Pro` spend lag & seat attribution, and gate RSI updates on replay + `Lin` signoff. | [Gate code](governance/governance_gate.py) · [Tests](governance/test_governance_gate.py) · [Case guide](governance/guide.html) |

## Reading From Zero: 10 Questions Every Case Answers

New to production agent systems? Walk through any of the seven cases—and the full prerequisite glossary in [How to read each case from zero](case-study.html#reading-method)—using these ten engineering questions:

1. **How did the workflow originally run?** Picture the concrete happy-path automation before any gate existed.
2. **What broke in practice?** Spot the silent bad default where every step returned "OK" while reality diverged (a refunded order, a lost reply, an edited poster, an unmodeled `Slate-7` shell, a `450` proxy timeout, a top-clipped chat bubble, or an uninvited external room reply).
3. **Why do naive retries and prompts fail?** Check why blind retries duplicate side effects after a lost reply and why prompt wording cannot verify SQLite locks, HMAC signatures, viewport coordinates, or delayed billing webhooks.
4. **What plain-English prerequisites matter?** Translate terms like *grain*, *idempotency key*, *`unknown` state*, *SHA-256 content hash*, *signed webhook replay*, *SMTP `4xx` vs. `5xx`*, *viewport clipping*, and *spend-lag headroom* into concrete physical invariants.
5. **How does data flow into SQLite or the manifest?** Trace raw inputs into atomic SQLite transactions (`BEGIN IMMEDIATE`), frozen dataclasses, and auditable receipts or digests.
6. **Why was this deterministic gate chosen?** Identify the exact rule that converts an ambiguous guess into a repeatable pass or fail-closed hold.
7. **Why do common alternatives fail?** Compare tempting shortcuts: matching filenames instead of content hashes, counting sends after SMTP connect instead of pre-reserving slots, scoring quoted bounce text as buyer intent, sending `Escape` to arbitrary overlays, or auto-resuming tasks when a spend cap rises.
8. **What failure modes remain, and what does failing closed cost?** Weigh explicit holds (waiting for provider reconciliation, 3D shell modeling, 72h `n >= 30` cohorts, or human permission tokens) against silent state corruption.
9. **What is verified offline vs. unverified live?** Separate local Python + SQLite proofs from live bank settlement, carrier transit, DNS/DKIM alignment, OS accessibility trees, and real cloud billing webhooks.
10. **What minimal command reproduces the proof?** Run `python -B check.py` (or the per-case `unittest` command) and inspect the matching offline browser replay.

## Run locally

Open `index.html` directly in a browser. Use Python 3.10 or later with SQLite for the offline check. Run this command from the repository root.

~~~sh
python -B check.py
~~~

The checker runs 29 payment and workflow tests, 17 notification tests, 12 media checks, 25 storefront/POD gate tests, 38 B2B outreach & RSI gate tests, 36 desktop CUA gate tests, and 40 governance & cost guardrail tests (197 checks total), plus public-sanitization scans. It compares the displayed fixtures with five orders, six notification histories of six steps each, twelve poster scenarios, eleven Harbor Print Works storefront presets plus 24 print-manifest combinations, seventeen Northbay Valve Works outreach presets, sixteen DeskRelay CUA presets, and twenty-two SignalDesk governance presets. It also verifies local links, the generated SVG files, the page templates and local font dependencies. You can rebuild the poster view with `python -B renders/render.py --build`, the storefront view with `python -B storefront/build_storefront.py --build`, the outreach view with `python -B outreach/build_outreach.py --build`, the CUA view with `python -B cua/build_cua.py --build`, and the governance view with `python -B governance/build_governance.py --build`.

The site uses relative links and can be previewed in a project subdirectory. The short English case study is the intended entry from a portfolio. This repository can be reviewed offline. It needs no platform account, model endpoint or build service.

## Boundaries and attribution

The examples use synthetic records (including the fictional merchants "Harbor Print Works" and "Northbay Valve Works", fictional desktop bridge "DeskRelay" with channels `ops-desk` / `ops-backup`, sender `RelayBot`, and operator `Mina`, fictional ops assistant "SignalDesk" on cloud host "CloudEdge Pro" with owner `Lin` and rooms `exec-room` / `dev-room`, fictional domains `.example`, RFC 5737 documentation IP `192.0.2.10`, and fictional devices "Slate-6", "Slate-6 Pro", and "Slate-7") and make no claim about live deployments, revenue, or customer outcomes. A payment still needs provider reconciliation. A simulated acknowledgment cannot establish that a person read a message. A matching file digest cannot establish accuracy, ownership or publication rights. A local storefront gate check cannot verify physical color calibration or live carrier transit times. Local MX tables and simulated SMTP outcomes cannot establish live DNS/DKIM/DMARC deliverability. Synthetic UI coordinates and simulated modal states cannot establish live OS window manager or accessibility tree behavior. Local governance rules and spend-lag models cannot replace live chat platform ACLs or real cloud provider billing webhooks. The SVG schematics are fictional.

The code carries its [MIT notice](LICENSE). The Qingzhi visual system follows [Zhentong Ye’s personal site](https://github.com/1235357/1235357.github.io/tree/a114cc9a86a340cbae92164f1776e46aab3e8c22). See the [design and font notices](assets/NOTICE.md). External articles are linked at the point of use. Their text, customer materials and third-party platform data are outside this repository.
