# Agent Delivery Handbook

An agent can finish a job while the order is refunded, the reply is missing, the artwork has changed, a storefront prints an unmodeled phone shell, an outreach agent mistakes a proxy timeout for a permanent bounce, a desktop CUA agent drops a clipped chat bubble and loops on its own echo, or an ops assistant speaks uninvited in a client room and overshoots delayed cloud spend caps. These seven small, executable case studies show what a person can verify at each step.

[English overview](case-study.html) · [Interactive handbook](index.html) · [中文对账讲义](payments/lesson.html) · [通知恢复](notices/index.html) · [素材审核](renders/index.html#cn) · [Storefront & POD gate](storefront/index.html) · [B2B outreach & RSI gate](outreach/index.html) · [Desktop CUA gate](cua/index.html) · [Governance & cost gate](governance/index.html)

| Case | What to change | Evidence to inspect |
| --- | --- | --- |
| [01 · Payments](payments/index.html) | Change the refund and compare eligible amounts. | [Accounting rules](payments/examples/delivery-ledger/accounting.py) · [Walkthrough](payments/guide.html) |
| [02 · Notifications](notices/guide.html) | Stop the worker immediately before or after the provider call. | [Outbox](notices/notice_outbox.py) · [Six histories](notices/traces.json) · [中文工程笔记](notices/engineering-note.html) |
| [03 · Poster review](renders/index.html) | Rename the file, modify the timetable, change the caption or lose the reply. | [Decision code and synthetic SVGs](renders/render.py) · [Checks](renders/test_render.py) |
| [04 · Storefront & POD gate](storefront/index.html) | Toggle supplier provenance, replay a signed webhook, or request an unmodeled `Slate-7` shell at 150 DPI. | [Gate code](storefront/storefront_gate.py) · [Tests](storefront/test_storefront_gate.py) · [Bilingual guide](storefront/guide.html) |
| [05 · B2B outreach & RSI gate](outreach/index.html) | Isolate a `450` SOCKS timeout, reject `asset@16.14.0.js`, triage `554` NDR vs. `CW511L` specs, or test `send_unknown` and 72h `n<30` cohorts. | [Gate code](outreach/outreach_gate.py) · [Tests](outreach/test_outreach_gate.py) · [Bilingual guide](outreach/guide.html) |
| [06 · Desktop CUA gate](cua/index.html) | Keep tall clipped bubbles (`y=-120, h=420`), inspect `last[-300:]` tail evidence, reject `Escape` tray hazards, stop `RelayBot` self-echoes, pack UTF-8 CJK handoffs, and enforce tokens + `max_steps`. | [Gate code](cua/cua_gate.py) · [Tests](cua/test_cua_gate.py) · [Bilingual guide](cua/guide.html) |
| [07 · Governance & cost gate](governance/index.html) | Enforce `exec-room` / `dev-room` autonomy bounds, suppress `[Heartbeat]` / bloated briefs, block read-only pretend writes, fence `CloudEdge Pro` spend lag & seat attribution, and gate RSI updates on replay + `Lin` signoff. | [Gate code](governance/governance_gate.py) · [Tests](governance/test_governance_gate.py) · [Bilingual guide](governance/guide.html) |

## Run locally

Open `index.html` directly in a browser. Use Python 3.10 or later with SQLite for the offline check. Run this command from the repository root.

~~~sh
python -B check.py
~~~

The checker runs 29 payment and workflow tests, 17 notification tests, 12 media checks, 25 storefront/POD gate tests, 30 B2B outreach & RSI gate tests, 36 desktop CUA gate tests, and 40 governance & cost guardrail tests (189 checks total), plus public-sanitization scans. It compares the displayed fixtures with five orders, six notification histories of six steps each, twelve poster scenarios, eleven Harbor Print Works storefront presets plus 24 print-manifest combinations, seventeen Northbay Valve Works outreach presets, sixteen DeskRelay CUA presets, and twenty-two SignalDesk governance presets. It also verifies local links, the generated SVG files, the page templates and local font dependencies. You can rebuild the poster view with `python -B renders/render.py --build`, the storefront view with `python -B storefront/build_storefront.py --build`, the outreach view with `python -B outreach/build_outreach.py --build`, the CUA view with `python -B cua/build_cua.py --build`, and the governance view with `python -B governance/build_governance.py --build`.

The site uses relative links and can be previewed in a project subdirectory. The short English case study is the intended entry from a portfolio. This repository can be reviewed offline. It needs no platform account, model endpoint or build service.

## Boundaries and attribution

The examples are AI-assisted, use fictional records (including the fictional merchants "Harbor Print Works" and "Northbay Valve Works", fictional desktop bridge "DeskRelay" with channels `ops-desk` / `ops-backup`, sender `RelayBot`, and operator `Mina`, fictional ops assistant "SignalDesk" on cloud host "CloudEdge Pro" with owner `Lin` and rooms `exec-room` / `dev-room`, fictional domains `.example`, RFC 5737 documentation IP `192.0.2.10`, and fictional devices "Slate-6", "Slate-6 Pro", and "Slate-7") and make no claim about real deployments, revenue, customer impact or individual contributions. A payment still needs provider reconciliation. A simulated acknowledgment cannot establish that a person read a message. A matching file digest cannot establish accuracy, ownership or publication rights. A local storefront gate check cannot verify physical color calibration or live carrier transit times. Local MX tables and simulated SMTP outcomes cannot establish live DNS/DKIM/DMARC deliverability. Synthetic UI coordinates and simulated modal states cannot establish live OS window manager or accessibility tree behavior. Local governance rules and spend-lag models cannot replace live chat platform ACLs or real cloud provider billing webhooks. The SVG schematics are fictional.

The code carries its [MIT notice](LICENSE). The Qingzhi visual system follows [Zhentong Ye’s personal site](https://github.com/1235357/1235357.github.io/tree/a114cc9a86a340cbae92164f1776e46aab3e8c22). See the [design and font notices](assets/NOTICE.md). External articles are linked at the point of use. Their text, customer materials and third-party platform data are outside this repository.
