"""Run every fixture offline, in a private temporary directory."""
import json
import tempfile
from datetime import datetime, timedelta, timezone
from pathlib import Path

from capacity import benchmark
from ledger import Ledger
from evidence import sample


def run(path):
    store = Ledger(path)
    try:
        first = store.contact("red", "firm", "v1", eligible=True)
    finally:
        store.close()
    store = Ledger(path)
    try:
        second = store.contact("red", "firm", "v1", eligible=True)
        key = "contact/firm"
        outreach = [store.state("red", key)]
        for item in ("accepted", "delivered", "qualified"):
            store.observe("red", "event-" + item, key, item)
            outreach.append(store.state("red", key))
        store.opt_out("firm")
        try:
            store.contact("blue", "firm", "v2", eligible=True)
        except PermissionError:
            stopped = True
        else:
            stopped = False
        store.pay("blue", "settled", "box", 12000, 7000, 300, 1000, source="a", live=True)
        snapshots = [store.view("blue", "box")]
        for eid, rid, value in [("e1", "r1", 2000), ("e2", "r1", 2000), ("e3", "r2", 10000)]:
            store.refund("blue", eid, "box", rid, value)
            snapshots.append(store.view("blue", "box"))
        t = datetime(2026, 12, 11, 16, tzinfo=timezone.utc)
        alerts = {}
        for channel in ("group", "mail"):
            store.bind("blue", channel, 2, verified=True)
            count = 0
            for h in (0, 7, 8, 15, 16, 23):
                k, created = store.bulletin("blue", channel, 2, "blue", "reviewed", 4,
                                            when=t + timedelta(hours=h))
                count += int(created)
            key, _ = store.bulletin("blue", channel, 2, "blue", "returned", 1, milestone="return")
            if channel == "mail":
                store.observe("blue", "mailack", key, "accepted")
            alerts[channel] = {"slots": count, "milestone": store.state("blue", key)}
        return {"fixture_only": True, "funnel": sample(), "first_reserved": first, "reserved_after_restart": second,
                "states": outreach, "suppression_enforced": stopped, "commerce": snapshots,
                "bulletins": alerts, "queue_replay": benchmark()}
    finally:
        store.close()


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as td:
        print(json.dumps(run(Path(td) / "demo.sqlite"), indent=2))
