# Delivery evidence for two independent channels

A media draft enters review. Both an internal group and an email recipient need one notice. The worker stops after reserving the group action. Should the next worker send it again?

This small reference implementation shows two histories with the same local state. In one history the provider never received a call. In the other it processed one call and the response vanished. The two histories require different recovery actions.

**Open [index.html](index.html)** for a six-scenario interactive walkthrough. All numbers come from the runnable SQLite example. The page embeds [the recorded traces](traces.json) and works offline. The [engineering notes](engineering-note.html) connect the case to a production incident, event identity, the transactional outbox, and provider readback.

## Reproduce

Use Python 3.10 or newer. No additional packages are needed. Run these commands from the `notices` directory.

```shell
python -B replay.py
python -B -m unittest discover -v
```

The first command creates temporary databases, reopens each one and prints JSON. The test suite compares that output to the bundled traces. The workflow does not contact a live provider. It does not need an account, credentials, a model or a server.

## Results to inspect

| Scenario | Group calls | Email calls | Evidence after reconciliation |
| --- | ---: | ---: | --- |
| Restart before either claim | 1 | 1 | Both confirmations match |
| Restart after the claim, before the call | 0 | 1 | Group unknown, email confirmed |
| Group response lost | 1 | 1 | A later lookup confirms the original group request |
| Group changes before dispatch | 0 | 1 | Old route retired, email confirmed |
| A new revision arrives | 2 | 1 | Two distinct group revisions, one superseded email |
| No notification requested | 0 | 0 | The business fact is recorded silently |

The external counters are part of the simulator. They are deliberately unavailable to the reservation logic. The example never interprets “unknown” as permission to repeat an external action.

## What to inspect in the code

Start with the outbox store and replay harness below to trace how each write boundary holds across restarts:

- [notice_outbox.py](notice_outbox.py) stores a fact and its channel intents under one write transaction. Source, job and revision identify a business observation. The channel distinguishes requests.
- The reservation step persists a possible attempt before returning control. This can leave a genuine omission unresolved. Production recovery needs an authoritative lookup, an applicable provider idempotency guarantee or human review.
- A new binding can retire pending work. The outcome of an older, already issued attempt can still be reconciled against its own request.
- [replay.py](replay.py) simulates failure at specific boundaries. [Tests](test_notice_outbox.py) inject rollback, concurrency, changed content, late evidence and stale routes.

## Scope

A trusted producer supplies immutable synthetic facts and verified route versions. No system authenticates real senders or recipients here. An actual implementation must verify both, persist enough provider context for reconciliation and handle the gap between reservation and a remote call. A local database transaction cannot make the remote side effect atomic. The reference includes no integration code or data from any private service. A successful replay says nothing about a live deployment, customer delivery or sales.

The companion [Markdown note](engineering-note.md) contains the source links. Use this standalone example as a design and review artifact.
