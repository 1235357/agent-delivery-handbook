"""Synthetic receipts only. No network, secrets, or dispatch clients."""
from __future__ import annotations

import hashlib
import json
import re
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone


class Conflict(ValueError):
    """The same identity was observed with different facts."""


def code(value):
    if type(value) is not str or not re.fullmatch(r"[a-z][a-z0-9_-]{0,47}", value):
        raise ValueError("expected an opaque lower-case fixture id")
    return value


def amount(n, maximum=10**12):
    if type(n) is not int or not 0 <= n <= maximum:
        raise ValueError("amount outside fixture bounds")
    return n


def digest(obj):
    raw = json.dumps(obj, separators=(",", ":"), sort_keys=True, allow_nan=False)
    return hashlib.sha256(raw.encode()).hexdigest()


def slot(when):
    if when.tzinfo is None or when.utcoffset() is None:
        raise ValueError("a timezone is required")
    local = when.astimezone(timezone(timedelta(hours=8)))
    return f"{local:%Y-%m-%d}-{local.hour // 8 * 8:02d}"


class Ledger:
    """Single local writer transaction per change. Not a provider guarantee."""

    def __init__(self, path):
        self.db = sqlite3.connect(path, isolation_level=None, timeout=10)
        self.db.row_factory = sqlite3.Row
        self.db.executescript("""
        CREATE TABLE IF NOT EXISTS events (
          project TEXT, eid TEXT, fingerprint TEXT, PRIMARY KEY(project,eid));
        CREATE TABLE IF NOT EXISTS suppression (lead TEXT PRIMARY KEY);
        CREATE TABLE IF NOT EXISTS actions (
          project TEXT, key TEXT, fingerprint TEXT, state TEXT,
          PRIMARY KEY(project,key));
        CREATE TABLE IF NOT EXISTS bindings (
          project TEXT, channel TEXT, generation INTEGER, enabled INTEGER,
          PRIMARY KEY(project,channel));
        CREATE TABLE IF NOT EXISTS orders (
          project TEXT, oid TEXT, gross INTEGER, cost INTEGER, fee INTEGER,
          bps INTEGER, source TEXT, PRIMARY KEY(project,oid));
        CREATE TABLE IF NOT EXISTS refunds (
          project TEXT, rid TEXT, oid TEXT, value INTEGER,
          PRIMARY KEY(project,rid));
        """)

    def close(self):
        self.db.close()

    @contextmanager
    def write(self):
        self.db.execute("BEGIN IMMEDIATE")
        try:
            yield
            self.db.commit()
        except BaseException:
            self.db.rollback()
            raise

    def _event(self, project, eid, *fields):
        ident = (code(project), code(eid))
        signature = digest(fields)
        row = self.db.execute(
            "SELECT fingerprint FROM events WHERE project=? AND eid=?", ident
        ).fetchone()
        if row and row[0] != signature:
            raise Conflict("event changed")
        if row:
            return False
        self.db.execute("INSERT INTO events VALUES (?,?,?)", (*ident, signature))
        return True

    def _reserve(self, project, key, facts):
        data = digest(facts)
        row = self.db.execute(
            "SELECT fingerprint FROM actions WHERE project=? AND key=?", (project, key)
        ).fetchone()
        if row:
            if row[0] != data:
                raise Conflict("different payload for a reserved action")
            return False
        # The point at which a real caller could lose its response.
        self.db.execute("INSERT INTO actions VALUES (?,?,?,'unknown')", (project, key, data))
        return True

    def opt_out(self, lead):
        with self.write():
            self.db.execute("INSERT OR IGNORE INTO suppression VALUES (?)", (code(lead),))

    def contact(self, project, lead, version, *, eligible=False):
        """One first contact per business identity, independent of worker/attempt."""
        with self.write():
            code(project), code(lead), code(version)
            stopped = self.db.execute("SELECT 1 FROM suppression WHERE lead=?", (lead,))
            if eligible is not True or stopped.fetchone():
                raise PermissionError("no current eligibility")
            return self._reserve(project, "contact/" + lead, version)

    def bind(self, project, channel, generation, *, verified=False):
        """Generations are monotone even when a channel is disabled."""
        if channel not in ("group", "mail") or not amount(generation):
            raise ValueError("unknown channel or version")
        with self.write():
            current = self.db.execute(
                "SELECT generation FROM bindings WHERE project=? AND channel=?",
                (code(project), channel),
            ).fetchone()
            if current and generation <= current[0]:
                raise Conflict("use a newer generation")
            self.db.execute(
                "INSERT OR REPLACE INTO bindings VALUES (?,?,?,?)",
                (project, channel, generation, int(verified is True)),
            )

    def bulletin(self, project, channel, generation, source_project, metric, value,
                 *, when=None, milestone=None):
        """Accept only known measurements. No free text, recipient, or transcript."""
        if source_project != code(project) or metric not in ("reviewed", "verified", "returned"):
            raise PermissionError("scope or measure")
        if (when is None) == (milestone is None):
            raise ValueError("supply either time or milestone")
        period = "milestone/" + code(milestone) if when is None else "slot/" + slot(when)
        key = "bulletin/" + code(channel) + "/" + period
        with self.write():
            row = self.db.execute(
                "SELECT generation, enabled FROM bindings WHERE project=? AND channel=?",
                (project, channel),
            ).fetchone()
            if not row or not row[1] or row[0] != amount(generation):
                raise PermissionError("inactive or stale channel")
            # Rebinding never resends a historical slot. Freeze its original summary.
            return key, self._reserve(project, key, (generation, metric, amount(value)))

    def state(self, project, key):
        row = self.db.execute(
            "SELECT state FROM actions WHERE project=? AND key=?", (code(project), key)
        ).fetchone()
        if not row:
            raise KeyError("unknown action")
        return row[0]

    def observe(self, project, eid, key, result):
        """Apply a fixture receipt. Late/out-of-order observations require reconciliation."""
        with self.write():
            if not self._event(project, eid, "receipt", key, result):
                return False
            previous = self.state(project, key)
            allowed = {
                "unknown": {"accepted", "rejected"},
                "accepted": {"delivered", "bounced"},
                "delivered": {"qualified"} if key.startswith("contact/") else set(),
                "qualified": {"quoted"},
                "quoted": {"won"},
            }
            if previous == result:
                return False
            if result not in allowed.get(previous, set()):
                raise ValueError("missing prerequisite or terminal receipt")
            self.db.execute("UPDATE actions SET state=? WHERE project=? AND key=?",
                            (result, project, key))
            return True

    def pay(self, project, eid, oid, gross, cost, fee, bps, *, source="unknown", live=False):
        """live means a settled, non-test fixture, never a real payment."""
        if live is not True or not amount(gross):
            raise ValueError("only non-test positive settlements enter this projection")
        if source not in ("a", "b", "unknown"):
            raise ValueError("use a verified channel alias or unknown")
        values = (gross, amount(cost), amount(fee), amount(bps, 10000), source)
        with self.write():
            if not self._event(project, eid, "pay", code(oid), values):
                return False
            old = self.db.execute(
                "SELECT gross,cost,fee,bps,source FROM orders WHERE project=? AND oid=?",
                (project, oid),
            ).fetchone()
            if old and tuple(old) != values:
                raise Conflict("settlement changed")
            if old:
                return False
            self.db.execute("INSERT INTO orders VALUES (?,?,?,?,?,?,?)", (project, oid, *values))
            return True

    def refund(self, project, eid, oid, rid, value):
        if not amount(value):
            raise ValueError("refund must be positive")
        with self.write():
            if not self._event(project, eid, "refund", code(oid), code(rid), value):
                return False
            old = self.db.execute(
                "SELECT oid,value FROM refunds WHERE project=? AND rid=?", (project, rid)
            ).fetchone()
            if old and tuple(old) != (oid, value):
                raise Conflict("refund identity changed")
            if old:
                return False
            if value > self.view(project, oid)["retained"]:
                raise ValueError("refund exceeds remaining amount")
            self.db.execute("INSERT INTO refunds VALUES (?,?,?,?)", (project, rid, oid, value))
            return True

    def view(self, project, oid):
        row = self.db.execute("""
            SELECT o.*, COALESCE(SUM(r.value),0) AS refunded
            FROM orders o LEFT JOIN refunds r ON o.project=r.project AND o.oid=r.oid
            WHERE o.project=? AND o.oid=? GROUP BY o.project, o.oid
        """, (code(project), code(oid))).fetchone()
        if row is None:
            raise KeyError("payment not observed")
        retained = row["gross"] - row["refunded"]
        share = (retained * row["bps"] + 5000) // 10000
        return {**dict(row), "retained": retained, "share": share,
                "contribution": retained - row["cost"] - row["fee"] - share}
