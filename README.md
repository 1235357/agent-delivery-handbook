# Engineering notes and Agent Delivery Handbook

I started [Agent Continue](notes/agent-continue-blog.html) to keep work moving across browser chats. With help from coding agents, I developed a Windows bridge for local tools. A browser can say “connected” even when a command fails. In [chapter 23](notes/blog-ac-03-l1-l6-recovery.html), two replies from the same computer reveal where the request stopped.

My other notes follow the same question into the data an agent reads. In [chapter 9](notes/09-structured-data-rag.html), Compute sales stay fixed while a third division changes the reported share. The source table shows which total answers the question.

[Read the book](https://1235357.github.io/agent-delivery-handbook/notes/) · [Open the case lab](https://1235357.github.io/agent-delivery-handbook/cases.html) · [Portfolio](https://1235357.github.io/) · [Editing guide](EDITING.md)

## Follow an agent decision

| Observation | What the source establishes | Worked example |
| --- | --- | --- |
| Four browser tabs are ready. Three get a slot. | [Agent Continue 6.3.0](https://github.com/1235357/agent-continue/blob/6d10cf7b8af90c54147e25bede6f0383f13616eb/task-pool.js#L1-L6) tracks up to eight tasks. It allows three concurrent dispatches and spaces dispatches to the same origin by 1.2 seconds. A quiet period can still defer the page action. | [Chapter 21](notes/agent-continue-blog.html) follows the waiting tab and separates scheduling from permission to use a Windows tool. |
| A job says published. The room is still quiet. | [WeFlow-Harness 6.3.0](https://github.com/1235357/weflow-harness/blob/c94f446796f5ed0b0023cc0cc9dc6bd560408895/weflow/distribution/growth_registry.py#L273-L285) records the remote post ID its caller supplies. An empty ID sends the job to manual review. | [Chapter 15](notes/blog-weflow-05-evidence-and-completion.html) adds a local check for duplicate posts and messages in the wrong room. |
| Two calls count, yet the judge has no comments. | [DebateEngine at 124c0e6](https://github.com/1235357/debate-engine/blob/124c0e661ba933ded5d5332fc78fa2bd5da22cb2/src/debate_engine/orchestration/evidence.py#L20-L46) counts replies and readable critiques separately. | [Chapter 40](notes/blog-debate-engine-02-quorum-and-partial-review.html#a-missing-count) follows the missing counts through two API routes. |

The links above identify the public source snapshots used in the notes. The browser examples use sample records. A live client, a private installation or a recipient would need separate verification.

In the reader, hover over a linked phrase or focus it with the keyboard. The right margin lists the chapter outline and both directions of each connection. Each backlink previews its own passage. On touchscreens, tap a linked phrase once for a preview. Use the link in the preview to read the full note.

Open **Passages** to skim the argument or highlight a few kinds of material. **Concepts** searches the term, definition and chapter together. Choosing a result takes you to the passage that explains it. The reader remembers type size and the Sunlit Klein or Forest Ink palette on this device. **Alt + ↓** enters a preview and **Escape** returns to the link. The return link in the next chapter takes you back to the same passage and selection.

The [agent map](https://1235357.github.io/#sky-23) links selected notes to their projects. The [book directory](notes/index.html#blog-directory) lists all 51 chapters. Each chapter keeps a stable number and URL. The first edition drew on [Zhentong Ye’s original engineering notes](https://github.com/1235357/1235357.github.io/tree/2306469). The current chapters and editable diagrams live here.

## Seven independent simulations

Each case changes one part of a synthetic workflow. Compare the result on screen with the decision in the linked code. The [case guide](case-study.html#reading-method) explains the terms used below.

| Case | What to change | Evidence to inspect |
| --- | --- | --- |
| [01 · Payments](payments/index.html) | Change the refund and compare eligible amounts. | [Accounting rules](payments/examples/delivery-ledger/accounting.py) · [Walkthrough](payments/guide.html) |
| [02 · Notifications](notices/index.html) | Stop the worker immediately before or after the provider call. | [Guide](notices/guide.html) · [Outbox](notices/notice_outbox.py) · [Six histories](notices/traces.json) · [Engineering notes](notices/engineering-note.html) |
| [03 · Poster review](renders/index.html) | Rename the file, modify the timetable, change the caption or lose the reply. | [Decision code and synthetic SVGs](renders/render.py) · [Checks](renders/test_render.py) |
| [04 · Phone cases](storefront/index.html) | Send a payment event twice, then check the camera cutout for a Slate-7. | [Gate code](storefront/storefront_gate.py) · [Tests](storefront/test_storefront_gate.py) · [Case guide](storefront/guide.html) |
| [05 · Sales email](outreach/index.html) | Compare a proxy timeout with a mailbox rejection. See which address stays on the list. | [Gate code](outreach/outreach_gate.py) · [Tests](outreach/test_outreach_gate.py) · [Case guide](outreach/guide.html) |
| [06 · Desktop chat](cua/index.html) | Hide the first line of a reply and check how much the agent can still read. | [Gate code](cua/cua_gate.py) · [Tests](cua/test_cua_gate.py) · [Case guide](cua/guide.html) |
| [07 · Team chat](governance/index.html) | Change the room, speaker or mention. Follow the decision from a reply to a tool call. | [Gate code](governance/governance_gate.py) · [Tests](governance/test_governance_gate.py) · [Case guide](governance/guide.html) |

[Compare ten case illustrations and download their editable Excalidraw drawings](CASE-DRAWINGS.md).

## Check the book and the examples

Run these commands from the repository root with Python 3.10 or later and SQLite. After editing a chapter, run `python -B network.py` first to rebuild the reading graph and asset versions.

~~~sh
python -B network.py --check
python -B check.py
python -B -m unittest test_fragments
~~~

With jsdom 26.1.0 installed outside this tree and its module directory on <code>NODE_PATH</code>, check the reader and the seven simulations in Node.js.

~~~sh
node check-reader.cjs
node check-return.cjs
node check-decisions.cjs
~~~

Open [index.html](index.html) locally to read offline. The [editing guide](EDITING.md) covers chapter links, figures and the portfolio map. To update the map after a chapter changes, run `python refresh_sky.py PATH_TO_HANDBOOK` from the portfolio repository.

The 197 Python checks cover the case logic and saved examples. The site check compares generated pages with their templates and checks local links, figures and fonts. The two Node scripts exercise previews, old bookmarks, label changes, selections, reloads and returns. Browser layout, live deployment and spoken screen reader output need separate observation.

You can rebuild the poster view with `python -B renders/render.py --build`, the storefront view with `python -B storefront/build_storefront.py --build`, the outreach view with `python -B outreach/build_outreach.py --build`, the CUA view with `python -B cua/build_cua.py --build`, and the governance view with `python -B governance/build_governance.py --build`.

The site uses relative links and can be previewed in a project subdirectory. The short English case study is the intended entry from a portfolio. This repository can be reviewed offline. It needs no platform account, model endpoint or build service.

## Boundaries and attribution

The seven cases use synthetic records. Harbor Print Works and Northbay Valve Works are fictional businesses. DeskRelay and SignalDesk use simulated messages and permissions. A payment needs a provider statement to establish settlement. A chat receipt records delivery to a destination. Whether a person read it remains a separate question.

The code carries its [MIT notice](LICENSE). The Qingzhi visual system follows [Zhentong Ye’s personal site](https://github.com/1235357/1235357.github.io/tree/a114cc9a86a340cbae92164f1776e46aab3e8c22). See the [design and font notices](assets/NOTICE.md). External articles are linked at the point of use. Their text, customer materials and third-party platform data are outside this repository.
