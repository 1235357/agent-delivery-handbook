# Agent Delivery Handbook

An agent can finish a job while the order is refunded, the reply is missing, or the artwork has changed. These three small, executable case studies show what a person can verify at each step.

[English overview](case-study.html) · [Interactive handbook](index.html) · [中文对账讲义](payments/lesson.html) · [通知恢复](notices/index.html) · [素材审核](renders/index.html#cn)

| Case | What to change | Evidence to inspect |
| --- | --- | --- |
| [01 · Payments](payments/index.html) | Change the refund and compare eligible amounts. | [Accounting rules](payments/examples/delivery-ledger/accounting.py) · [Walkthrough](payments/guide.html) |
| [02 · Notifications](notices/guide.html) | Stop the worker immediately before or after the provider call. | [Outbox](notices/notice_outbox.py) · [Six histories](notices/traces.json) · [中文工程笔记](notices/engineering-note.html) |
| [03 · Poster review](renders/index.html) | Rename the file, modify the timetable, change the caption or lose the reply. | [Decision code and synthetic SVGs](renders/render.py) · [Checks](renders/test_render.py) |

## Run locally

Open `index.html` directly in a browser. Use Python 3.10 or later with SQLite for the offline check. Run this command from the repository root.

~~~sh
python -B check.py
~~~

The checker runs 29 payment and workflow tests, 17 notification tests and 12 media checks. It compares the displayed fixtures with five orders, six notification histories of six steps each, and twelve poster scenarios. It also verifies local links, the generated poster files, the page template and local font dependencies. You can rebuild the poster view after an intentional change with `python -B renders/render.py --build`.

The site uses relative links and can be previewed in a project subdirectory. The short English case study is the intended entry from a portfolio. This repository can be reviewed offline. It needs no platform account, model endpoint or build service.

## Boundaries and attribution

The examples are AI-assisted, use fictional records and make no claim about real deployments, revenue, customer impact or individual contributions. A payment still needs provider reconciliation. A simulated acknowledgment cannot establish that a person read a message. A matching file digest cannot establish accuracy, ownership or publication rights. The SVG timetable is fictional.

The code carries its [MIT notice](LICENSE). The Qingzhi visual system follows [Zhentong Ye’s personal site](https://github.com/1235357/1235357.github.io/tree/a114cc9a86a340cbae92164f1776e46aab3e8c22). See the [design and font notices](assets/NOTICE.md). External articles are linked at the point of use. Their text, customer materials and third-party platform data are outside this repository.
