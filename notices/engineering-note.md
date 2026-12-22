# The notice went out, and the receipt vanished

A short clip enters review. Operations is waiting for a ping in team chat, and the lead wants a copy by email. Each channel is supposed to fire once. Now the worker restarts: email has a receipt, while team chat does not. On-call faces two competing risks. Resending right away may deliver the same notice twice. Waiting indefinitely may let a review slip by silently.

All numbers below come from running the bundled code against temporary SQLite databases. Providers, projects, and channels are synthetic. Open the [two-channel replay](index.html) and select “Lost reply”; it starts paused on step 5.

## 1. One local log, two different crashes

The “Provider calls” columns below are visible only to the simulator harness. After a restart, the worker can inspect only the first two local state columns.

| Exact point of interruption | Local team chat | Local email | Provider chat calls | Provider email calls |
| --- | --- | --- | --- | --- |
| Claimed, before calling provider | Unknown | Pending | 0 | 0 |
| Provider received request, reply lost in transit | Unknown | Pending | 1 | 0 |

Both runs leave the exact same local state: “Unknown”. A rule that blindly retries every unknown entry duplicates the call in row 2. A rule that assumes unknown succeeded silently drops the call in row 1. **The exact bit of information needed for the next step was lost between the process and the provider.**

The minimal fix is to preserve the original request ID and query the party that can answer what happened to that request. When a provider offers no lookup endpoint, route the item to manual verification with timestamp and owner. This reference implementation consumes supplied receipts and intentionally omits live lookup clients or ticketing integrations.

## 2. Start with a real production contradiction

In [Meituan’s order-center evolution post](https://tech.meituan.com/2016/09/09/mt-waimai-order-evolution.html), the delivery team describes a user-visible contradiction: a customer already paid, yet the order still showed as unpaid. Sketch two boxes on paper: payments and orders. Payments knows money moved; orders needs a reliable piece of evidence before updating its view. The article goes on to analyze how process restarts interrupt background asynchronous jobs. That note describes the architecture at the time and does not imply how the team’s system works today.

Swap those two boxes for a video pipeline and a notification service. “Clip entered review”, “operations received the alert”, and “lead approved publication” become three separate facts. The video system can certify the first; a delivery receipt or readback supplies evidence for the second; the third still depends on the reviewer’s approval record. **Even if a model summarizes the clip accurately, it cannot sign off on behalf of those three systems.**

The same discipline holds in sales outreach. A mail provider’s acceptance receipt proves only that a send entered the pipeline. Counting a contact as a qualified inquiry still requires a matching buyer reply evaluated for commercial intent. Order entry, payment capture, and payout settlement likewise require their own independent evidence.

## 3. Follow three writes across a restart

Open the [implementation](notice_outbox.py) and search for the three methods below. Everything turns on the timing of three writes.

### Write 1 · Persist the business fact and notification intent together

`commit` assigns each progress event a stable identity composed of source, job ID, and revision. Replaying the same identity with identical facts returns `replay`. Flipping the same revision from silent to notify raises a conflict, and projects cannot be silently swapped across revisions. Even with identical titles, two independent jobs keep distinct identities.

The business fact and both channel outbox rows commit in one SQLite transaction. That is what the [transactional outbox pattern](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html) guarantees in this small system. A test injects a failure while inserting the second notice; reopening the database confirms neither the fact nor the first notice survived. Clearing the fault and committing again persists both outbox rows atomically.

This guarantee has a clear boundary: all three rows share one transaction. If a production system updates business state in database A and later writes notification intent to database B, crashes can still strike in between. Closing that gap requires writing the outbox inside database A’s transaction or tailing its durable change log; adding a table to database B alone cannot close a split-database hole.

### Write 2 · Claim the job and hold an unresolved record

`reserve` fetches an unclaimed row inside a write transaction, checks channel, binding version, and expiry, and flips state to `unknown` before handing the request to the caller. When three worker threads race for the same team-chat row, only one claims it; email has its own row and continues independently.

The tradeoff is row 1 of the first table: the process may crash immediately after persisting `unknown` with zero provider calls made. This design prioritizes avoiding unverified duplicate side effects. Production deployments must pair it with reconciliation timeouts aligned to the provider’s lookup API, consistency model, and idempotency window. The 15-minute TTL in this demo exists only to expire unclaimed stale reminders.

### Write 3 · Receipts can update only their matching request

`record_receipt` validates both request ID and content digest. The local simulator lets a trusted final readback confirm a request directly while retaining “channel accepted” as an intermediate state. Presenting an email receipt against a group-chat request ID raises a conflict, and a late acceptance notice can never downgrade an already confirmed request back to in-progress.

The digest detects payload mismatches but does not authenticate who issued the receipt. Real integrations must independently verify sender identity, account, recipient, and payload. When a remote API supports retrying with an idempotency key, check its expiry window and parameter lock rules. [AWS’s note on idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) explains how to distinguish a retried request from two separate identical intents, while [Stripe’s webhook guide](https://docs.stripe.com/webhooks) catalogs duplicate and out-of-order deliveries. Outbound retries and inbound callbacks carry different guarantees and cannot be conflated.

## 4. Once that makes sense, change the scenario

Switch to “New revision arrives”. Revision 1’s group-chat alert was already handled by the simulated provider, with its receipt still in flight, when revision 2 completes. The unclaimed revision-1 email can be safely marked superseded, whereas revision 1’s group-chat row must remain tracked because that call may already have fired.

| Checkpoint | Team chat rev 1 | Team chat rev 2 | Email rev 1 | Email rev 2 |
| --- | --- | --- | --- | --- |
| New requests confirmed | Unknown | Receipt verified | Superseded | Receipt verified |
| Late rev-1 receipt arrives | Receipt verified | Receipt verified | Superseded | Receipt verified |

In the end, team chat makes two calls and email makes one. Those two chat calls correspond to two distinct revisions. A naive rule of “at most one alert per job” would silently drop the latest revision. Deduplication only works when anchored to the right business unit.

Now switch to channel rotation. Pending notices targeting the old group binding should retire immediately, while already-issued calls can still reconcile against their old request IDs. Even if two chat rooms share a display name, a new destination must never receive historical notices queued for an earlier room. This example models binding versions; real systems must fetch immutable room IDs from the platform and re-verify before sending.

## 5. Writing engineering notes that hold up under review

These three takeaways summarize what changed between the naive retry assumption and the reconciled outbox design:

- **Initial assumption:** If the database has no success receipt, the send must have failed.
- **Evidence that changed the model:** At restart, scenarios 2 and 3 have identical local rows while the simulated provider recorded 0 vs. 1 chat calls. Retry logic cannot make the right decision from local state alone.
- **Design change kept in the system:** Track rows per revision and channel, preserve unresolved request IDs, and reconcile receipts first. Before integrating a live external API, audit its real contract and log gaps in shadow mode without sending outward traffic.

When evaluating an iteration, report at least five metrics together: events eligible for notification, verifiable deliveries per channel, duplicate actions, missed notices, and oldest unresolved age. Without provider logs, record missed notices as unknown; tracking duplicates alone rewards a system that never sends anything.

[Back to interactive replay](index.html) · [Replay script](replay.py) · [Recorded traces](traces.json) · [Regression tests](test_notice_outbox.py)
