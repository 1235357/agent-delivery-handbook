"""A local, transport-free reference for durable internal notices. Python 3.10+."""
from contextlib import contextmanager
from dataclasses import asdict, dataclass
import hashlib
import json
import re
import sqlite3


CHANNELS = ("group", "mail")
STAGES = ("review", "complete")
MAX_AGE = 900  # Seconds, chosen for the example.


class Conflict(ValueError):
    """Previously recorded evidence disagrees with a new observation."""


def digest(fields):
    data = json.dumps(fields, allow_nan=False, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(data.encode()).hexdigest()


def label(value):
    if not isinstance(value, str) or not re.fullmatch("[a-z][a-z0-9_-]{0,47}", value):
        raise ValueError("use a short opaque example identifier")
    return value


def number(n, minimum=0):
    if type(n) is not int or not minimum <= n < 2**63:
        raise ValueError("integer outside supported range")
    return n


@dataclass(frozen=True)
class Fact:
    producer: str
    job: str
    revision: int
    project: str
    stage: str
    observed: int
    notify: bool = False

    def __post_init__(self):
        for field in (self.producer, self.job, self.project):
            label(field)
        number(self.revision, 1)
        number(self.observed)
        if self.stage not in STAGES or type(self.notify) is not bool:
            raise ValueError("unsupported stage or ambiguous notice preference")

    @property
    def identity(self):
        return self.producer, self.job, self.revision


@dataclass(frozen=True)
class Reservation:
    request: str
    body_hash: str
    channel: str
    generation: int
    project: str
    stage: str
    observed: int


class Outbox:
    """Use one connection per worker. No sender, scheduler or credential store."""

    def __init__(self, filename):
        self.db = sqlite3.connect(filename, isolation_level=None, timeout=10)
        self.db.row_factory = sqlite3.Row
        self.db.executescript("""
        PRAGMA foreign_keys=ON;
        CREATE TABLE IF NOT EXISTS routes(
            project TEXT NOT NULL, channel TEXT NOT NULL, generation INTEGER NOT NULL,
            enabled INTEGER NOT NULL, PRIMARY KEY(project,channel));
        CREATE TABLE IF NOT EXISTS facts(
            producer TEXT NOT NULL, job TEXT NOT NULL, revision INTEGER NOT NULL,
            project TEXT NOT NULL, stage TEXT NOT NULL, observed INTEGER NOT NULL,
            notice_requested INTEGER NOT NULL, fingerprint TEXT NOT NULL,
            PRIMARY KEY(producer,job,revision));
        CREATE TABLE IF NOT EXISTS notices(
            request TEXT PRIMARY KEY, producer TEXT NOT NULL, job TEXT NOT NULL,
            revision INTEGER NOT NULL, channel TEXT NOT NULL, generation INTEGER NOT NULL,
            body_hash TEXT NOT NULL, state TEXT NOT NULL,
            UNIQUE(producer,job,revision,channel),
            FOREIGN KEY(producer,job,revision) REFERENCES facts(producer,job,revision));
        CREATE INDEX IF NOT EXISTS ready ON notices(channel,state);
        """)

    def close(self):
        self.db.close()

    @contextmanager
    def _write(self):
        self.db.execute("BEGIN IMMEDIATE")
        try:
            yield
            self.db.commit()
        except BaseException:
            self.db.rollback()
            raise

    def route(self, project, channel, generation, *, enabled):
        label(project)
        number(generation, 1)
        if channel not in CHANNELS or type(enabled) is not bool:
            raise ValueError("unknown channel or ambiguous grant")
        with self._write():
            saved = self.db.execute(
                "SELECT generation FROM routes WHERE project=? AND channel=?", (project, channel)
            ).fetchone()
            if saved and generation <= saved[0]:
                raise Conflict("route generations must increase")
            self.db.execute("INSERT OR REPLACE INTO routes VALUES(?,?,?,?)",
                            (project, channel, generation, int(enabled)))
            self.db.execute("""
                UPDATE notices SET state='retired' WHERE channel=? AND state='pending'
                AND (producer,job,revision) IN (
                    SELECT producer,job,revision FROM facts WHERE project=?)
            """, (channel, project))

    def commit(self, fact):
        """Record one trusted revision and its channel intents in one transaction."""
        if type(fact) is not Fact:
            raise TypeError("expected a Fact")
        fingerprint = digest(asdict(fact))
        with self._write():
            old = self.db.execute("""
                SELECT fingerprint FROM facts WHERE producer=? AND job=? AND revision=?
            """, fact.identity).fetchone()
            if old:
                if old[0] != fingerprint:
                    raise Conflict("same revision, different evidence or intent")
                return "replay"
            last = self.db.execute("""
                SELECT project,revision FROM facts WHERE producer=? AND job=?
                ORDER BY revision DESC LIMIT 1
            """, fact.identity[:2]).fetchone()
            if last and last["project"] != fact.project:
                raise Conflict("a job cannot move to another project")
            if last and fact.revision < last["revision"]:
                return "stale"
            self.db.execute("INSERT INTO facts VALUES(?,?,?,?,?,?,?,?)",
                            (*fact.identity, fact.project, fact.stage, fact.observed, int(fact.notify), fingerprint))
            self.db.execute("""
                UPDATE notices SET state='superseded'
                WHERE producer=? AND job=? AND state='pending'
            """, fact.identity[:2])
            if not fact.notify:
                return "silent"
            routes = self.db.execute("""
                SELECT channel,generation FROM routes WHERE project=? AND enabled=1 ORDER BY channel
            """, (fact.project,)).fetchall()
            for channel, generation in routes:
                # A route change never turns an old decision into a fresh request.
                request = digest(["notice-v1", *fact.identity, channel])
                body_hash = digest([channel, generation, fact.project, fact.stage, fact.observed])
                self.db.execute("INSERT INTO notices VALUES(?,?,?,?,?,?,?,'pending')",
                                (request, *fact.identity, channel, generation, body_hash))
            return "pending" if routes else "no_route"

    def reserve(self, channel, now):
        """Once this commits there is no automatic second attempt, even after a crash."""
        number(now)
        if channel not in CHANNELS:
            raise ValueError("unsupported channel")
        with self._write():
            self.db.execute("""
                UPDATE notices SET state='expired' WHERE channel=? AND state='pending'
                AND (producer,job,revision) IN (
                    SELECT producer,job,revision FROM facts WHERE observed<?)
            """, (channel, now - MAX_AGE))
            row = self.db.execute("""
                SELECT f.producer,f.job,f.revision,n.request,n.body_hash,n.channel,n.generation,
                       f.project,f.stage,f.observed
                FROM notices AS n JOIN facts AS f USING(producer,job,revision)
                JOIN routes AS r ON r.project=f.project AND r.channel=n.channel
                    AND r.generation=n.generation AND r.enabled=1
                WHERE n.channel=? AND n.state='pending' AND f.observed<=?
                ORDER BY f.observed,n.request LIMIT 1
            """, (channel, now)).fetchone()
            if not row:
                return None
            if row["request"] != digest(["notice-v1", *row[:3], channel]):
                raise Conflict("unexpected request identity")
            item = Reservation(*row[3:])
            expected = digest([channel, item.generation, item.project, item.stage, item.observed])
            if item.body_hash != expected:
                raise Conflict("queued content disagrees with its original binding")
            self.db.execute("UPDATE notices SET state='unknown' WHERE request=?", (item.request,))
            return item

    def record_receipt(self, request, body_hash, outcome):
        """Accept a matched provider observation. This example never contacts a provider."""
        if outcome not in ("accepted", "confirmed", "rejected"):
            raise ValueError("unsupported observation")
        with self._write():
            row = self.db.execute(
                "SELECT state,body_hash FROM notices WHERE request=?", (request,)
            ).fetchone()
            if not row or row["body_hash"] != body_hash:
                raise Conflict("unmatched observation")
            current = row["state"]
            if current == outcome or (current == "confirmed" and outcome == "accepted"):
                return False
            if current not in ("unknown", "accepted"):
                raise Conflict("no matching attempt or conflicting final evidence")
            self.db.execute("UPDATE notices SET state=? WHERE request=?", (outcome, request))
            return True

    def timeline(self):
        return [dict(row) for row in self.db.execute("""
            SELECT f.producer,f.job,f.revision,f.project,f.stage,f.observed,n.channel,n.generation,
                coalesce(n.state, CASE f.notice_requested WHEN 1 THEN 'no_route' ELSE 'silent' END) AS state
            FROM facts AS f LEFT JOIN notices AS n USING(producer,job,revision)
            ORDER BY f.producer,f.job,f.revision,n.channel
        """)]
