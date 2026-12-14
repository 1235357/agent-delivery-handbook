"""Deterministic, unitless queue replay. Never infers physical resources from aliases."""
from collections import defaultdict
from dataclasses import dataclass


@dataclass(frozen=True)
class Request:
    name: str
    arrival: int
    duration: int
    deadline: int  # relative to arrival
    lane: str      # interactive, batch, or reconcile
    proof: bool = True


def physical_slots(routes):
    slots = {}
    names = {}
    for alias, pool, count in routes:
        if not pool or type(count) is not int or count < 0:
            raise ValueError("explicit backend inventory required")
        if pool in slots and slots[pool] != count:
            raise ValueError("different budgets for one pool")
        if alias in names and names[alias] != pool:
            raise ValueError("ambiguous route")
        slots[pool] = count
        names[alias] = pool
    return slots


def replay(requests, routes, horizon, reserve=0):
    """All pools in this fixture can run the same pure task. No mutable retries."""
    capacity = sum(physical_slots(routes).values())
    if type(horizon) is not int or horizon <= 0 or type(reserve) is not int or not 0 <= reserve <= capacity:
        raise ValueError("invalid budget")
    arrival = defaultdict(list)
    seen = set()
    for task in requests:
        times = (task.arrival, task.duration, task.deadline)
        if task.name in seen or task.lane not in {"interactive", "batch", "reconcile"}:
            raise ValueError("duplicate id or unexpected lane")
        if not all(type(t) is int for t in times) or min(times) < 0 or min(times[1:]) < 1:
            raise ValueError("invalid times")
        seen.add(task.name)
        arrival[task.arrival].append(task)
    waiting, running, completed, reconcile = [], [], [], []
    used = 0
    for tick in range(horizon):
        running = [(end, t) for end, t in running if end > tick]
        for task in arrival[tick]:
            if task.lane == "reconcile":
                reconcile.append(task.name)
            else:
                waiting.append(task)
        waiting.sort(key=lambda t: (t.lane != "interactive", t.arrival, t.name))
        while waiting and len(running) < capacity:
            if waiting[0].lane == "batch" and len(running) >= capacity - reserve:
                break
            task = waiting.pop(0)
            end = tick + task.duration
            running.append((end, task))
            if end <= horizon:
                completed.append((task, end - task.arrival))
        used += len(running)
    good = [t.name for t, duration in completed if t.proof and duration <= t.deadline]
    chats = [duration for t, duration in completed if t.lane == "interactive"]
    return {"slots": capacity, "reserve": reserve, "observed_ticks": horizon,
            "used_slot_ticks": used, "available_slot_ticks": capacity * horizon,
            "completed": len(completed), "on_time_with_proof": len(good),
            "interactive_completed": len(chats), "interactive_max_ticks": max(chats, default=None),
            "due_unfinished": sum(len(tasks) for time, tasks in arrival.items() if time < horizon)
            - len(reconcile) - len(completed), "reconcile_only": reconcile}


def benchmark():
    routes = [("large", "shared", 2), ("small", "shared", 2), ("unmeasured", "other", 0)]
    tasks = [
        Request("report-a", 0, 6, 7, "batch"), Request("report-b", 0, 6, 7, "batch"),
        Request("reply-a", 1, 1, 2, "interactive"), Request("reply-b", 2, 1, 2, "interactive"),
        Request("reply-c", 3, 1, 2, "interactive"), Request("reply-d", 4, 1, 2, "interactive"),
        Request("missing", 2, 1, 10, "batch", False), Request("lost-ack", 1, 1, 1, "reconcile"),
    ]
    return [replay(tasks, routes, 14, reserve=r) for r in (0, 1)]
