"""A new synthetic example. All amounts are fictional integer minor units."""
from typing import NamedTuple
import json


class Purchase(NamedTuple):
    intent: int
    state: str
    gross: int
    payments: tuple[int, ...]
    returned: int
    sandbox: bool = False


def classify(order):
    values = (order.gross, order.returned, *order.payments)
    if not all(type(v) is int and v >= 0 for v in values):
        raise ValueError("expected nonnegative integer amounts")
    if order.sandbox:
        return "test", 0
    if order.state in ("cancelled", "pending") and not order.payments and not order.returned:
        return "unpaid", 0
    if order.gross <= 0 or order.payments != (order.gross,):
        return "check", 0
    if order.state == "returned" and order.returned == order.gross:
        return "returned", 0
    if order.state == "complete" and not order.returned:
        return "candidate", order.gross
    return "check", 0


def summary(rows):
    ids = set()
    outcomes = []
    for order in rows:
        if order.intent in ids:
            raise ValueError("multiple final states for a single purchase")
        ids.add(order.intent)
        kind, value = classify(order)
        outcomes.append(dict(id=order.intent, state=order.state, category=kind,
                             nominal=order.gross, candidate=value))
    return dict(fixture=True, items=outcomes, nominal=sum(i["nominal"] for i in outcomes),
                candidate=sum(i["candidate"] for i in outcomes))


def example():
    return [
        Purchase(1, "pending", 12000, (), 0),
        Purchase(2, "cancelled", 12000, (), 0),
        Purchase(3, "complete", 12000, (12000,), 0, True),
        Purchase(4, "returned", 12000, (12000,), 12000),
        Purchase(5, "complete", 12000, (12000,), 0),
    ]


if __name__ == "__main__":
    print(json.dumps(summary(example()), indent=2))
