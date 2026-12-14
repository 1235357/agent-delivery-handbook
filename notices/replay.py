"""Replay fixed failure points. All provider behavior is an in-memory fixture."""
from contextlib import closing
from dataclasses import replace
import json
from pathlib import Path
from tempfile import TemporaryDirectory

from notice_outbox import Fact, Outbox

CASES = ("before_claim", "before_call", "lost_reply", "rotated", "superseded", "silent")
FACT = Fact("studio", "story", 1, "orchard", "review", 100, True)


def replay(case):
    if case not in CASES:
        raise ValueError(case)
    provider, history = {}, []
    fact = replace(FACT, notify=(case != "silent"))

    def save(db, point):
        rows = db.timeline()
        channels = {ch: [r["state"] for r in rows if r["channel"] == ch]
                    or [rows[-1]["state"]] for ch in ("group", "mail")}
        history.append(dict(point=point, **channels,
                            calls={c: sum(v[0] == c for v in provider.values()) for c in channels}))

    def call(item):
        if item.request in provider:
            raise AssertionError("duplicate physical call in the trace")
        provider[item.request] = (item.channel, item.body_hash)

    def proof(db, item):
        channel, binding = provider[item.request]
        assert channel == item.channel
        db.record_receipt(item.request, binding, "confirmed")

    with TemporaryDirectory() as tmp:
        path = Path(tmp) / "local.sqlite"
        with closing(Outbox(path)) as db:
            for channel in ("mail", "group"):
                db.route("orchard", channel, 1, enabled=True)
            db.commit(fact)
            save(db, "commit")
            if case in ("before_call", "lost_reply", "superseded"):
                pending = db.reserve("group", 101)
                if case != "before_call":
                    call(pending)
            if case == "rotated":
                db.route("orchard", "group", 2, enabled=True)
            if case == "superseded":
                db.commit(replace(fact, revision=2, observed=102, stage="complete"))
            save(db, "interrupt")
        with closing(Outbox(path)) as db:
            replayed = db.commit(fact)
            assert replayed == "replay"
            save(db, "restart")
            current = {}
            for channel in ("group", "mail"):
                item = db.reserve(channel, 105)
                if item is not None:
                    current[channel] = item
                    call(item)
                    db.record_receipt(item.request, item.body_hash, "accepted")
            save(db, "reserve")
            for item in current.values():
                proof(db, item)
            save(db, "confirm")
            if case in ("lost_reply", "superseded"):
                proof(db, pending)
            save(db, "reconcile")
    return history


if __name__ == "__main__":
    print(json.dumps({case: replay(case) for case in CASES}, indent=2))
