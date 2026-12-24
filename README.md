# Engineering notes and Agent Delivery Handbook

I write about the moment a result stops making sense. In [chapter 9](notes/09-structured-data-rag.html), a missing row changes a percentage. In [chapter 23](notes/blog-ac-03-l1-l6-recovery.html), two replies from the same computer tell different stories.

[Read the book](https://1235357.github.io/agent-delivery-handbook/notes/) · [Open the case lab](https://1235357.github.io/agent-delivery-handbook/cases.html) · [Portfolio](https://1235357.github.io/) · [Editing guide](EDITING.md)

## Two results worth checking twice

| Observation | What the source establishes | Worked example |
| --- | --- | --- |
| Four browser tabs are ready. Three start. | [Agent Continue 6.3.0](https://github.com/1235357/agent-continue/blob/6d10cf7b8af90c54147e25bede6f0383f13616eb/task-pool.js#L1-L6) tracks up to eight tasks. It allows three concurrent dispatches and spaces starts for the same origin by 1.2 seconds. | [Chapter 21](notes/agent-continue-blog.html) follows the waiting tab and separates scheduling from permission to use a Windows tool. |
| A job says published. The room is still quiet. | [WeFlow-Harness 6.3.0](https://github.com/1235357/weflow-harness/blob/c94f446796f5ed0b0023cc0cc9dc6bd560408895/weflow/distribution/growth_registry.py#L273-L285) records the remote post ID its caller supplies. An empty ID sends the job to manual review. | [Chapter 15](notes/blog-weflow-05-evidence-and-completion.html) adds a local check for duplicate posts and messages in the wrong room. |

The links above identify the public source snapshots used in the notes. The browser examples use sample records. A live client, a private installation or a recipient would need separate verification.

In the reader, hover over a linked phrase or focus it with the keyboard. The right margin lists the chapter outline and both directions of each connection. Each backlink previews its own passage. On touchscreens, tap a linked phrase once for a preview. Use the link in the preview to read the full note.

Open **Passages** to skim the argument or highlight a few kinds of material. **Concepts** searches the term, definition and chapter together. Choosing a result takes you to the passage that explains it. Font size and night mode stay on your device.

The [portfolio map](https://1235357.github.io/#sky-23) connects the 51 chapters. Each chapter keeps a stable number and URL. The first edition drew on [Zhentong Ye’s original engineering notes](https://github.com/1235357/1235357.github.io/tree/2306469). The current chapters and editable diagrams live here.

## Seven independent simulations

Each case changes one part of a synthetic workflow. Compare the result on screen with the decision in the linked code. The [case guide](case-study.html#reading-method) explains the terms used below.

| Case | What to change | Evidence to inspect |
| --- | --- | --- |
| [01 · Payments](payments/index.html) | Change the refund and compare eligible amounts. | [Accounting rules](payments/examples/delivery-ledger/accounting.py) · [Walkthrough](payments/guide.html) |
| [02 · Notifications](notices/guide.html) | Stop the worker immediately before or after the provider call. | [Outbox](notices/notice_outbox.py) · [Six histories](notices/traces.json) · [Engineering notes](notices/engineering-note.html) |
| [03 · Poster review](renders/index.html) | Rename the file, modify the timetable, change the caption or lose the reply. | [Decision code and synthetic SVGs](renders/render.py) · [Checks](renders/test_render.py) |
| [04 · Storefront & POD gate](storefront/index.html) | Toggle supplier provenance, replay a signed webhook, or request an unmodeled `Slate-7` shell at 150 DPI. | [Gate code](storefront/storefront_gate.py) · [Tests](storefront/test_storefront_gate.py) · [Case guide](storefront/guide.html) |
| [05 · B2B outreach & RSI gate](outreach/index.html) | Isolate a `450` SOCKS timeout, reject `asset@16.14.0.js`, triage `554` NDR vs. `CW511L` specs, or test `send_unknown` and 72h `n<30` cohorts. | [Gate code](outreach/outreach_gate.py) · [Tests](outreach/test_outreach_gate.py) · [Case guide](outreach/guide.html) |
| [06 · Desktop CUA gate](cua/index.html) | Keep tall clipped bubbles (`y=-120, h=420`), inspect `last[-300:]` tail evidence, reject `Escape` tray hazards, stop `RelayBot` self-echoes, pack UTF-8 handoffs, and enforce tokens + `max_steps`. | [Gate code](cua/cua_gate.py) · [Tests](cua/test_cua_gate.py) · [Case guide](cua/guide.html) |
| [07 · Governance & cost gate](governance/index.html) | Enforce `exec-room` / `dev-room` autonomy bounds, suppress `[Heartbeat]` / bloated briefs, block read-only pretend writes, fence `CloudEdge Pro` spend lag & seat attribution, and gate RSI updates on replay + `Lin` signoff. | [Gate code](governance/governance_gate.py) · [Tests](governance/test_governance_gate.py) · [Case guide](governance/guide.html) |

[Compare ten case illustrations and download their editable Excalidraw drawings](CASE-DRAWINGS.md).

## Check the book and the examples

Run these commands from the repository root with Python 3.10 or later and SQLite. After editing a chapter, run `python -B network.py` first to rebuild the reading graph and asset versions.

~~~sh
python -B network.py --check
python -B check.py
~~~

Open [index.html](index.html) locally to read offline. The [editing guide](EDITING.md) covers chapter links, figures and the portfolio map. To update the map after a chapter changes, run `python refresh_sky.py PATH_TO_HANDBOOK` from the portfolio repository.

The checker runs 29 payment and workflow tests, 17 notification tests, 12 media checks, 25 storefront/POD gate tests, 38 B2B outreach & RSI gate tests, 36 desktop CUA gate tests, and 40 governance & cost guardrail tests (197 checks total), plus public-sanitization scans. It compares the displayed fixtures with five orders, six notification histories of six steps each, twelve poster scenarios, eleven Harbor Print Works storefront presets plus 24 print-manifest combinations, seventeen Northbay Valve Works outreach presets, sixteen DeskRelay CUA presets, and twenty-two SignalDesk governance presets. It also verifies local links, the generated SVG files, the page templates and local font dependencies. You can rebuild the poster view with `python -B renders/render.py --build`, the storefront view with `python -B storefront/build_storefront.py --build`, the outreach view with `python -B outreach/build_outreach.py --build`, the CUA view with `python -B cua/build_cua.py --build`, and the governance view with `python -B governance/build_governance.py --build`.

The site uses relative links and can be previewed in a project subdirectory. The short English case study is the intended entry from a portfolio. This repository can be reviewed offline. It needs no platform account, model endpoint or build service.

## Boundaries and attribution

The examples use synthetic records (including the fictional merchants "Harbor Print Works" and "Northbay Valve Works", fictional desktop bridge "DeskRelay" with channels `ops-desk` / `ops-backup`, sender `RelayBot`, and operator `Mina`, fictional ops assistant "SignalDesk" on cloud host "CloudEdge Pro" with owner `Lin` and rooms `exec-room` / `dev-room`, fictional domains `.example`, RFC 5737 documentation IP `192.0.2.10`, and fictional devices "Slate-6", "Slate-6 Pro", and "Slate-7") and make no claim about live deployments, revenue, or customer outcomes. A payment still needs provider reconciliation. A simulated acknowledgment cannot establish that a person read a message. A matching file digest cannot establish accuracy, ownership or publication rights. A local storefront gate check cannot verify physical color calibration or live carrier transit times. Local MX tables and simulated SMTP outcomes cannot establish live DNS/DKIM/DMARC deliverability. Synthetic UI coordinates and simulated modal states cannot establish live OS window manager or accessibility tree behavior. Local governance rules and spend-lag models cannot replace live chat platform ACLs or real cloud provider billing webhooks. The SVG schematics are fictional.

The code carries its [MIT notice](LICENSE). The Qingzhi visual system follows [Zhentong Ye’s personal site](https://github.com/1235357/1235357.github.io/tree/a114cc9a86a340cbae92164f1776e46aab3e8c22). See the [design and font notices](assets/NOTICE.md). External articles are linked at the point of use. Their text, customer materials and third-party platform data are outside this repository.
