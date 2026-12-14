"""Denominator checks for a fixture cohort and content-bound review."""
from dataclasses import dataclass
from fractions import Fraction

from ledger import code, digest


@dataclass(frozen=True)
class Window:
    account: str
    batch: str
    complete_pages: bool
    full_bodies: bool
    final_labels: bool


@dataclass(frozen=True)
class Lead:
    firm: str
    arm: str
    account: str
    delivered: bool | None
    qualified: bool | None


def cohort(batch, authorized, accounts_now, receipts, leads):
    """One row per company, fixed contact window, trusted inputs after reconciliation."""
    reasons = set()
    expected = {code(a) for a in authorized}
    current = {code(a) for a in accounts_now}
    covered = {code(r.account) for r in receipts}
    if (not expected or len(authorized) != len(expected) or len(accounts_now) != len(current)
            or expected != current or covered != expected or len(covered) != len(receipts)):
        reasons.add("scope")
    for r in receipts:
        if r.batch != code(batch):
            reasons.add("different-window")
        if r.complete_pages is not True:
            reasons.add("pages")
        if r.full_bodies is not True:
            reasons.add("bodies")
        if r.final_labels is not True:
            reasons.add("labels")
    firms = set()
    arms = {}
    for lead in leads:
        if code(lead.firm) in firms:
            raise ValueError("multiple rows for one company")
        firms.add(lead.firm)
        if lead.account not in expected:
            raise ValueError("foreign account")
        if any(x is not None and type(x) is not bool for x in (lead.delivered, lead.qualified)):
            raise ValueError("expected yes, no, or unknown")
        if lead.qualified is True and lead.delivered is not True:
            raise ValueError("inconsistent attribution")
        row = arms.setdefault(code(lead.arm), {"eligible": 0, "delivered": 0, "qualified": 0})
        row["eligible"] += 1
        if lead.delivered is None or (lead.delivered and lead.qualified is None):
            reasons.add("pending-outcomes")
        row["delivered"] += int(lead.delivered is True)
        row["qualified"] += int(lead.qualified is True)
    if not arms:
        reasons.add("empty")
    for row in arms.values():
        den = row["delivered"]
        row["qualified_per_delivery"] = (
            str(Fraction(row["qualified"], den)) if den and not reasons else None
        )
        row["qualified_per_eligible"] = (
            str(Fraction(row["qualified"], row["eligible"])) if not reasons else None
        )
    # Counts are lower bounds if reasons is nonempty. Never choose a winner here.
    return {"missing": sorted(reasons), "observed": arms}


def version(project, lot, asset_digest, text_digest, workflow_digest, channel):
    for signature in (asset_digest, text_digest, workflow_digest):
        if not isinstance(signature, str) or len(signature) != 64 or set(signature) - set("0123456789abcdef"):
            raise ValueError("expected SHA-256")
    return digest((code(project), code(lot), asset_digest, text_digest, workflow_digest, code(channel)))


def preview(approved_version, *, rights, disclosure, permitted, stock, **facts):
    """Review simulation only. The caller supplies independently verified facts."""
    return (version(**facts) == approved_version
            and all(x is True for x in (rights, disclosure, permitted, stock)))


def sample():
    lead_rows = [
        Lead("c1", "short", "east", True, True), Lead("c2", "short", "west", False, False),
        Lead("c3", "detail", "east", True, False), Lead("c4", "detail", "west", True, True),
    ]
    scope = ["east", "west"]
    full = [Window(a, "day", True, True, True) for a in scope]
    return {
        "partial": cohort("day", scope, scope, [Window("east", "day", True, False, False)], lead_rows),
        "complete": cohort("day", scope, scope, full, lead_rows),
    }
