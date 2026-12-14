"""Compare finished, anonymized replay windows. Never sends requests or reads prompts."""
from __future__ import annotations

import json
from pathlib import Path
import argparse
from collections import Counter
from math import ceil


def integer(value, minimum=0):
    if type(value) is not int or value < minimum:
        raise ValueError("expected a non-negative integer in range")
    return value


def parse(window):
    if type(window) is not dict or set(window) != {"duration_ms", "fixture", "tasks"}:
        raise ValueError("expected only duration_ms, fixture, tasks")
    duration = integer(window["duration_ms"], 1)
    tasks = window["tasks"]
    if type(window["fixture"]) is not bool or type(tasks) is not list or not tasks:
        raise ValueError("missing provenance or tasks")
    ids = {}
    results = Counter()
    interactive = []
    per_lane = {}
    for item in tasks:
        required = {"id", "lane", "at_ms", "deadline_ms", "elapsed_ms", "attempts", "result"}
        if type(item) is not dict or set(item) != required:
            raise ValueError("exact anonymous task fields required")
        ident = integer(item["id"], 1)
        lane, state = item["lane"], item["result"]
        if ident in ids:
            raise ValueError("one final row per logical task")
        if lane not in ("interactive","report","media","offline"):
            raise ValueError("unknown class")
        if state not in ("verified","invalid","empty","timeout","unconfirmed","unfinished"):
            raise ValueError("unknown observation")
        at, limit = integer(item["at_ms"]), integer(item["deadline_ms"], 1)
        if at >= duration:
            raise ValueError("outside observation window")
        ids[ident] = (lane, at, limit)
        bucket = per_lane.setdefault(lane, Counter(offered=0, on_time_verified=0))
        bucket["offered"] += 1
        attempts = integer(item["attempts"])
        results["attempts"] += attempts
        results[state] += 1
        elapsed = item["elapsed_ms"]
        if state == "unfinished":
            if elapsed is not None:
                raise ValueError("open tasks have no final latency")
            continue
        if not attempts or at + integer(elapsed) > duration:
            raise ValueError("result not observable in window")
        if lane == "interactive" and state == "verified":
            interactive.append(elapsed)
        if state == "verified" and elapsed <= limit:
            results["on_time_verified"] += 1
            bucket["on_time_verified"] += 1
    interactive.sort()
    summary = dict(duration_ms=duration, fixture=window["fixture"], offered=len(ids),
                   on_time_verified=results["on_time_verified"],
                   verified_per_hour=round(results["on_time_verified"]*3600000/duration, 3),
                   interactive_verified_n=len(interactive),
                   interactive_verified_p95_ms=(interactive[ceil(.95*len(interactive))-1]
                                                if interactive else None),
                   by_lane=per_lane, counts=dict(results))
    return ids, summary


def compare(left, right):
    a, x = parse(left)
    b, y = parse(right)
    if a != b or x["duration_ms"] != y["duration_ms"] or x["fixture"] != y["fixture"]:
        raise ValueError("replays have different workloads, durations or provenance")
    return {"baseline": x, "candidate": y,
            "delta_on_time_verified": y["on_time_verified"] - x["on_time_verified"]}


def fixture():
    def ex(latency, status, tries=1):
        return {"duration_ms":3600000, "fixture":True, "tasks":[
            dict(id=1,lane="interactive",at_ms=0,deadline_ms=2500,elapsed_ms=latency,
                 attempts=1,result="verified"),
            dict(id=2,lane="report",at_ms=0,deadline_ms=180000,elapsed_ms=44000,
                 attempts=tries,result=status),
            dict(id=3,lane="media",at_ms=1000,deadline_ms=800000,elapsed_ms=None,
                 attempts=1,result="unfinished"),
            dict(id=4,lane="offline",at_ms=3000,deadline_ms=180000,elapsed_ms=45000,
                 attempts=1,result="unconfirmed"),
        ]}
    return [ex(6200,"verified"),ex(1900,"empty",2)]


if __name__=="__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("path", nargs="?", type=Path, help="JSON array of two anonymized windows")
    args=cli.parse_args()
    inputs=fixture() if args.path is None else json.loads(args.path.read_bytes())
    if not isinstance(inputs,list) or len(inputs)!=2:
        cli.error("expected two windows")
    print(json.dumps(compare(*inputs), ensure_ascii=False, indent=2))
