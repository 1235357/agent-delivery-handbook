# Delivery evidence · Engineering case notes

Open [the interactive case](index.html) in a browser. It runs offline. For the full walkthrough, see [the weekly report analysis](reading/business-events.md) and [implementation notes](examples/delivery-ledger/README.md).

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

All code in `payments/` runs strictly offline on Python 3.10+ standard library modules and `sqlite3` using synthetic order and refund fixtures. It contains no live payment endpoints, user data, or deployment credentials. In production, confirming a settled payout still requires an authoritative provider statement and verified authorization, and a local database reservation cannot by itself guarantee exactly-once delivery across a network.

External engineering references are linked at the point of use for background and are not bundled in this repository.
