#!/usr/bin/env python3
"""Rebuild assets/manifest.json by scanning the repo.

A problem is any <Topic>/<Name>/ that has a steps.json. Difficulty comes from
specs/problems.json when the problem was generated, otherwise from whatever
the existing manifest already said. Scanning beats hand-editing: the site can
never advertise a problem that isn't there, or miss one that is.
"""
import json, os, io

TOPIC_ORDER = [
    "Arrays", "Strings", "Linked Lists", "Stacks", "Queues", "Hash Maps",
    "Sliding Window", "Two Pointers", "Prefix Sum", "Sorting", "Recursion",
    "Backtracking", "Trees", "BST", "Heaps", "Graphs", "Tries",
    "Dynamic Programming", "Greedy", "Bit Manipulation", "Segment Trees",
    "Fenwick Tree", "Union Find", "Geometry",
]

specs = {}
if os.path.exists("specs/problems.json"):
    for s in json.load(io.open("specs/problems.json", encoding="utf-8")):
        specs[(s["topic"], s["title"])] = s["difficulty"]

old = {}
if os.path.exists("assets/manifest.json"):
    for t in json.load(io.open("assets/manifest.json", encoding="utf-8"))["topics"]:
        for p in t["problems"]:
            old[(t["id"], p["id"])] = p

topics = []
for topic in TOPIC_ORDER:
    problems = []
    if os.path.isdir(topic):
        for name in sorted(os.listdir(topic)):
            if os.path.exists(os.path.join(topic, name, "steps.json")):
                prev = old.get((topic, name), {})
                problems.append({
                    "id": name,
                    "difficulty": specs.get((topic, name), prev.get("difficulty", "Easy")),
                    "thumb": prev.get("thumb", "default"),
                })
    topics.append({"id": topic, "problems": problems})

io.open("assets/manifest.json", "w", encoding="utf-8", newline="\n").write(
    json.dumps({"topics": topics}, indent=2) + "\n")

filled = sum(1 for t in topics if t["problems"])
total = sum(len(t["problems"]) for t in topics)
print(f"{total} problems across {filled}/{len(topics)} topics")
for t in topics:
    mark = "  " if t["problems"] else "EMPTY "
    print(f"  {mark}{t['id']}: {', '.join(p['id'] for p in t['problems']) or '-'}")
