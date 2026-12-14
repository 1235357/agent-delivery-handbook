# Delivery evidence · Engineering case notes

Open [the interactive case](index.html) in a browser. It runs offline. For an annotated walkthrough in Chinese, see [the chapter](reading/business-events.md) and [implementation notes](examples/delivery-ledger/README.md).

This standalone review edition uses synthetic events. The code has no message transport, remote account, production data, or model dependency. It requires Python 3.10 or newer and SQLite through the standard library. Run the commands below from the `payments` directory.

~~~sh
python -B examples/delivery-ledger/accounting.py
python -B examples/delivery-ledger/demo.py
python -B examples/delivery-ledger/compare.py examples/delivery-ledger/windows.json
python -B -m unittest discover -v -s examples/delivery-ledger
~~~

### What the results mean

Five purchase records have a combined face value of 600. Only one record, worth 120, matches a single payment with no refund in the first fixture. A second fixture assigns a partner 10% of retained sales. It reverses a full refund and ignores a duplicate notification for the same partial refund. A third fixture shows why a constant aggregate throughput can mask a change in interactive latency or missing report evidence.

### Scope

This is an AI-assisted educational prototype for review. It does not establish individual authorship, customer outcomes or any production claim. The fixtures deliberately omit user data, deployment configuration and private code. A provider statement, actual authorization and a trusted payment record would be required to verify a live transaction. Recording a local reservation cannot guarantee exactly-once delivery across a network.

The examples are independently reproducible. External sources are linked for background and are not bundled. Publication, attribution and license review are pending.
