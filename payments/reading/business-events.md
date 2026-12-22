# Why sales, finance, and engineering all have to revise the same weekly report

On Monday morning, the assistant delivers a three-line weekly update.

> The new copy doubled our inquiry rate. The first order on the new channel contributed 35. Both scheduling policies finished 7 jobs, with identical performance.

Every one of those three lines has a number behind it in the sample dataset below. Sales wants to ramp up send volume, finance is preparing partner settlement, and engineering plans to pack the background queue full. Hold all three decisions: each one missed a record that changes the conclusion.

This note uses synthetic business events to connect process restarts, metric definitions, and delivery verification. From the `payments` directory, run `python -B examples/delivery-ledger/demo.py` to reproduce the outputs for the complete input set. The script writes only to a temporary local SQLite database — with no real recipients, customers, payments, or GPUs.

## How many emails a buyer gets depends on who remembers the first attempt

On the first send attempt, the network drops before the server responds. Two outcomes are now possible: either the request never reached the server, or the server processed it and only the reply was lost. From the worker’s timeout log alone, both cases look identical. A blind retry helps in the first case, but sends the buyer a duplicate email in the second.

Look up `contact` in `ledger.py`. It treats “first outreach to this company for this project” as one business action. Whichever worker picks up the job, that action keeps the same identity. Next look at `_reserve`: before making any call, it writes the action and a digest of this version’s payload to disk with status `unknown`, marking the remote outcome as unverified. Re-submitting the same payload returns the existing decision; re-using the same action name with changed content raises a conflict.

That is what **idempotency** means here: processing the same intent more than once should not create a second business side effect. [AWS’s engineering note on idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) explains how callers identify a single intent and why servers must reject stale requests whose parameters changed. Two different buyers can order the exact same product, so hashing only the item description would falsely drop a legitimate order.

On one machine, eight connections race for the same first-contact slot and only one wins the reservation in the test suite. SQLite’s [BEGIN IMMEDIATE](https://www.sqlite.org/lang_transaction.html) acquires a write lock before reading prior rows. It protects the local table, not the remote mail service on another machine. If power fails right after reserving and before transmitting, the email may never leave at all. The next step must check the original request’s receipt. When no receipt can be found, the state remains `unknown`, and a production system must assign an owner to follow up on long-pending actions.

Follow `states` further through the example. First the provider accepts the request, then the receiving server confirms delivery, and finally a sales operator verifies that the reply contains a genuine purchasing inquiry. Those three pieces of evidence arrive in sequence. Delivery confirmation alone does not mean the customer opened the email. [Mail event publishing documentation](https://docs.aws.amazon.com/ses/latest/dg/monitor-using-event-publishing.html) helps map each signal to the exact claim it can support.

## Sales missed the company that disappeared from the denominator

At the start of the test, each copy variant was assigned two companies. The short version reached one company, which replied with an inquiry. The detailed version reached both companies, and one replied with an inquiry.

| Variant | Assigned companies | Confirmed delivered | Qualified inquiries | Inquiries per delivered company | Inquiries per assigned company |
| --- | --- | --- | --- | --- | --- |
| Short | 2 | 1 | 1 | 1/1 | 1/2 |
| Detailed | 2 | 2 | 1 | 1/2 | 1/2 |

Next week, the sales team will still spend the same effort researching four companies. If the goal is to measure the full research-plus-outreach funnel, both variants produced the exact same return. Why delivery rates differed deserves its own investigation. These four rows illustrate how the denominator shapes the headline; the sample size is nowhere near enough to declare a winning draft.

There is an even earlier boundary. One inbox summary has finished syncing while a second inbox still has page two unread. The dashboard can report how many inquiries have been seen so far, but cannot claim a total for the observation window. In `evidence.py`, `cohort` compares the authorized account set, the active account set, the fully reconciled set, and the time window. Even when the account count stays constant, the code checks whether one account was swapped for another. In the demo output, `partial` leaves the rate null; only `complete` produces a score. Only after reading the entire message and confirming there is no buying intent do you have grounds to record a zero.

This mirrors the lesson from [Meituan’s merchant-assistant evaluation white paper](https://tech.meituan.com/2026/11/17/Agent-Evaluation-White-Paper-02.html): decompose a low score into localized failure layers so you fix the right component. A missing second page is an inbox-ingestion bug; only when the full inquiry was read and misclassified as small talk should you tune rubric definitions, examples, or the model.

## The 35 finance saw belonged to the moment before refunds

One carton of goods brought in 120. Merchandise and fulfillment cost 70, and the fixed channel fee was 3. Suppose the partner earns 10% of retained sales after refunds, and neither cost is recoverable. Under this simplified contract, per-order contribution equals retained sales minus product cost, fixed fee, and partner share.

| Incoming event sequence | Retained sales | Accrued share | Contribution |
| --- | ---: | ---: | ---: |
| Payment succeeded | 120 | 12 | 35 |
| First refund of 20 succeeded | 100 | 10 | 17 |
| New notification repeats first refund | 100 | 10 | 17 |
| Remaining balance refunded | 0 | 0 | −73 |

The same refund can arrive under two different notification IDs. The ledger checks the notification ID first, then the refund ID. If a new notification carries the same refund ID, the amount is never deducted twice. If the same refund ID arrives with a different amount, the ledger records a conflict for statement reconciliation. [WeChat Pay’s refund integration guide](https://pay.wechatpay.cn/doc/v3/merchant/4013071031) documents why retries must reuse the original merchant refund ID and query refund status explicitly. This local script processes only confirmed synthetic refunds and never calls a live payment API.

Open `view` and notice that partner share is recomputed from cumulative refunds every time. That avoids rounding drift when a refund is split across multiple installments. If a production contract specifies per-entry rounding instead, the code must follow the contract’s exact rounding rule. And until warehouse shrinkage, customer acquisition, taxes, and labor are included, the 35 in the weekly update is contribution, not net profit.

## Engineering added a deadline to every piece of work

Picture two worker slots. Initially, two background reports arrive that each take six continuous ticks. Next, four interactive users send short requests every other tick, each needing one tick and tolerating at most two ticks of wait. One additional background report returns output without enough evidence to verify, and one external action loses its reply and sits in a separate reconciliation queue.

`capacity.py` replays that history on an integer clock. Once a long job starts, it cannot be preempted. When both slots accept background work immediately, the first user waits until tick 7 for a reply — six ticks from arrival at tick 1. Reserving one slot for interactive traffic answers that first user by tick 2, at the cost of finishing the second background report later.

| Same 14-tick observation window | Both slots open to background | One slot reserved for interactive |
| --- | ---: | ---: |
| Busy / available slot-ticks | 17/28 | 17/28 |
| Completed responses returned | 7 | 7 |
| Worst interactive latency | 6 ticks | 1 tick |
| Verified and on time | 2 | 5 |

Now remove all interactive arrivals and leave only two four-tick reports due within five ticks. With both slots open, both finish on tick 4. Keeping one slot permanently idle pushes the second report to tick 8, dropping on-time completion from two to one. **Letting background jobs borrow idle capacity requires knowing how fast you can reclaim that slot when the next user arrives** — which depends on measuring real job durations and wait distributions.

[Meituan’s work on latency-constrained effective throughput](https://tech.meituan.com/2026/10/15/Small-Language-Model-in-meituan.html) frames throughput through service-level objectives. This simulation adds business-evidence verification on top. The ticks are a synthetic clock and do not convert into tokens per second for any specific model.

## Tracing a content campaign back to source code

A product poster is adapted from landscape to portrait and handed to the short-video team. The reviewer responds: “The hero image looks great, but the three-pack price ended up next to the single box.” Match product, pack count, price, and validity dates line by line before judging visual polish. Whether the ad drove incremental sales is a separate question entirely.

1. **Separate editing from verification.** Read [Meituan’s AIGC poster engineering note](https://tech.meituan.com/2026/06/18/AIGC-poster.html). Trace seeds and target aspect ratios in [MeiGen-AI/PosterOmni](https://github.com/MeiGen-AI/PosterOmni/blob/242d35fdb75e53f93c0dbd02e267785c2c4f08aa/posteromni_inference.py#L104-L164), and see how evaluation dimensions are split in [MeiGen-AI/PosterReward](https://github.com/MeiGen-AI/PosterReward/blob/33a9ef798c74277fafffba557c7c820aff3178fc/posterreward_analyser.py#L11-L20). Whether a price tag matches the right SKU must be checked against the product catalog; a high aesthetic score can still print the wrong price.
2. **Separate queuing from final output.** [Comfy-Org/ComfyUI](https://github.com/Comfy-Org/ComfyUI/blob/6fe8a34635f29664a0e2b12cc135c4426fe24dda/server.py#L1153-L1237) returns a prompt ID so clients can inspect job history. Look at [Wan-Video/Wan2.2](https://github.com/Wan-Video/Wan2.2/blob/1ea34ff48f87168174e12956e200b1d908b1c5ff/wan/image2video.py#L172-L206) to see how timesteps control model switching. When output looks wrong, verify the exact job ID, input image, model revision, and parameters before inspecting the rendered file. Reading the source code here executes no video generation.
3. **Separate inference serving from application jobs.** [vllm-project/vllm](https://github.com/vllm-project/vllm/blob/e1881041a3a65e75c8cb91dc41b02172564462cd/vllm/v1/core/sched/scheduler.py#L932-L1044) chooses which requests to preempt under memory pressure. Comparing back to the two reports above, releasing KV cache for a request does not mean the application finished writing the report, nor does it authorize blindly repeating an external side effect that may already have occurred.
4. **Separate attribution from incrementality.** [Netflix’s ad-lift measurement post](https://netflixtechblog.com/to-catch-an-uplift-measuring-the-impact-of-ads-on-netflix-b5f3e838b56d?source=rss----2615bd06b42e---4) highlights a classic selection trap: splitting people into two groups, then keeping only exposed users from treatment while comparing against the entire control group. The two groups are no longer selected on the same basis. [google/meridian-geox](https://github.com/google/meridian-geox/blob/075b88ef08e5c0213ebbcbb047fc161ce3d6acf8/meridian_geox/design.py#L381-L413) illustrates geo-based experimental design with distinct data requirements.

**A mental-math check.** Suppose two groups each have 20 people, including 8 frequent buyers per group. Suppose only those 8 frequent buyers in the treatment group happen to see the campaign, and 4 frequent buyers place an order in each group. Comparing only the 8 exposed people against all 20 in control yields 50% vs. 20%. Preserving the original randomized assignment gives 20% vs. 20%. These numbers illustrate selection distortion alone; real business analysis still checks randomization, sample size, stockouts, spillover, and refunds. When you cannot observe who would have been exposed in control, you cannot label unexposed users by guesswork.

## Notes ready for the handoff sheet

The original weekly update jumped to three premature conclusions. Sales should verify inbox coverage first and report inquiry rates by both assigned and delivered denominators. Finance should state which refund cutoff and commission terms apply to the order. Engineering should report total completions, on-time verified completions, and missing-evidence items separately before sizing worker slots for the next workload.

The same discipline applies to team updates: if email is accepted while the group-chat receipt is still missing, report each channel separately. If an approved video changes subtitles or batch metadata, return to that exact asset version for re-review. An approval covers only the artifact that was actually inspected.

From the `payments` directory, run `python -B -m unittest discover -v -s examples/delivery-ledger` to verify the concurrency, refund, denominator, and notification tests for this chapter.
