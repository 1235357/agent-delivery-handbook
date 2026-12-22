# Delivery ledger · Checking a weekly report with receipts

Run these commands from the `payments` directory. Python 3.10+ and the standard library are sufficient.

```shell
python -B examples/delivery-ledger/accounting.py
python -B examples/delivery-ledger/demo.py
python -B -m unittest discover -v -s examples/delivery-ledger
```

Each demo creates a temporary SQLite database, closes and reopens connections mid-run, and cleans up on exit. All inputs are synthetic records. The code contains no network clients, account credentials, schedulers, or outbound messaging endpoints. The `live=True` flag in output is a synthetic branch toggle for non-test settlement. Never substitute real customer data into these fixtures.

| File | State transition to trace while reading |
| --- | --- |
| [accounting.py](accounting.py) | Separates nominal order total from payment-reconciliation candidates. Five orders total 600, and only one 120 order qualifies as a reconciliation candidate. |
| [demo.py](demo.py) | One request loses its reply and stays pending across restart; another order takes a partial refund repeated under a second notification ID. |
| [ledger.py](ledger.py) | Shows how one transaction protects both event recording and business state. Inspect `_event`, `_reserve`, `refund`, and `view`. |
| [evidence.py](evidence.py) | Shows how two denominators change the reading of the same copy test, and how changing artwork, batch, or copy invalidates prior approval. |
| [capacity.py](capacity.py) | Runs the same workload under two scheduling rules with equal utilization but different on-time verified completions. |
| [test_ledger.py](test_ledger.py) · [test_evidence.py](test_evidence.py) | Eight-connection concurrency races, over-refunds, channel rotation, stale versions, incomplete denominators, and duplicate events. |

### What the run demonstrates

1. The first simulated reservation succeeds; reopening the database and attempting to reserve again returns `false`. An `unknown` outcome requires reconciliation with the remote service. Local code alone cannot provide remote exactly-once execution. Email acceptance and pending group-chat verification are tracked separately.
2. Order contribution progresses through 3500, 1700, 1700, and −7300 cents. Product/fulfillment cost and fixed fees are assumed nonrefundable, and partner share is rounded to cents on retained sales after cumulative refunds. Contribution excludes overhead, ads, and taxes.
3. Across the same four companies, inquiry rate per delivered company is 1/1 vs. 1/2, while per assigned company both are 1/2. Four synthetic records cannot prove copy effectiveness.
4. Both scheduling policies use 17 of 28 available slot-ticks, while on-time verified completions are 2 vs. 5. Clock ticks carry no hardware units, and a model name does not prove GPU allocation.

### Scope and limits

This example validates only receiver-checked events. Production event IDs should come from immutable producer-namespaced records, and applications must authenticate sender identity, permissions, channel binding, and receipts first. This local prototype assumes canonical business IDs, fixed time zones, single-payment orders, unique ID mapping, and fungible worker slots within a known pool. A `version` requires an external trusted review record; a content hash alone does not replace sign-off. Booleans such as `eligible` are synthetic test inputs and must never serve as production authorization when user- or model-supplied.

If a remote service cannot be queried by business key after a lost response, leave the item unresolved and route it to a system owner. Once the remote service accepts a request, the outreach ledger records acceptance only; subsequent bounces, inquiries, quotes, or closed deals each require separate evidence. This sample demonstrates an in-order path; out-of-order events must be buffered and replayed by the caller. Production requires durable inboxes and reconciliation jobs.

[Weekly report analysis](../../reading/business-events.md) · [AWS on idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) · [SQLite transactions](https://www.sqlite.org/lang_transaction.html)

### From simulation to real load testing

From `payments`, run `python -B examples/delivery-ledger/compare.py examples/delivery-ledger/windows.json`. The input contains two replay windows of equal length over the same workload items, recording only numeric item ID, class, arrival time, relative deadline, elapsed latency, attempt count, and final evidence class — one row per item in milliseconds, with `unfinished` and null latency for incomplete work. Never put prose, hostnames, or business identifiers in the replay file.

In [windows.json](windows.json), interactive latency improves while the report returns an empty body. Both sides finish with 1 verified on-time item, and the candidate runs more retries. Compare class counts, unfinished items, missing receipts, and p95 together. Tail latency uses nearest-rank p95 over verified interactive samples only. Small windows, sparse samples, or high unfinished counts cannot support capacity projections; hourly throughput is only an observed-window rate.

Before importing real replays, generate both inputs from the same sanitized manifest. Verify output quality and business receipts with an independent checker before marking `verified`. The tool verifies IDs, classes, arrival times, deadlines, window length, and declared fixture fields, but cannot detect symmetric deletion of failures on both sides, spoofed IDs, altered prompts, or forged receipts. Archive the request manifest and version digest separately and reconcile counts against that exact batch.
