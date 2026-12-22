#!/usr/bin/env python3
"""Check every mark class a problem emits is actually styled for its renderer.

A mark name that no CSS rule matches is silently ignored by the browser, so
the page renders as if the algorithm never noticed anything. The geometry
check cannot catch that - it measures positions, not colours - which is why
this check exists separately.

    python tools/check_marks.py
"""
import io, json, os, re, sys

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
css = io.open(os.path.join(root, "engine", "engine.css"), encoding="utf-8").read()

# Which element class each renderer hangs its marks on. Two entries means
# node marks and edge/link marks land on different elements.
BASES = {
    "array": ["dsa-box"],
    "table": ["tbl-cell"],
    "stack": ["char"],            # marks apply to the input row
    "list": ["ll-node", "ll-arc", "ll-head"],
    "tree": ["tnode", "tedge"],
    "graph": ["gnode", "gedge"],
    "points": ["gnode"],
    "bits": ["bit", "bit-row"],
    "intervals": ["iv-bar"],
}

# Every compound selector in the stylesheet, as its set of class names. A
# compound is one element's worth of selector: in `.tnode.is-current circle`
# the marked element is `.tnode.is-current` and `circle` is a descendant of
# it, so both compounds are collected separately.
COMPOUNDS = []
for block in re.findall(r"([^{}]+)\{", css):
    for sel in block.split(","):
        for compound in sel.strip().replace(">", " ").split():
            COMPOUNDS.append(set(re.findall(r"\.([A-Za-z0-9_-]+)", compound)))


def styled(base, cls):
    """True when a single element could match both names. Searching for the
    literal text ".base.cls" would miss ".gnode.pt.is-hull"."""
    return any(base in c and cls in c for c in COMPOUNDS)


specs = json.load(io.open(os.path.join(root, "specs", "problems.json"), encoding="utf-8"))
renderer = {(s["topic"], s["title"]): s["renderer"] for s in specs}

bad = 0
for (topic, title), rend in sorted(renderer.items()):
    path = os.path.join(root, topic, title, "steps.json")
    if not os.path.exists(path):
        continue
    data = json.load(io.open(path, encoding="utf-8"))
    used = set()
    for step in data.get("steps", []):
        for key in ("marks", "edgeMarks", "linkMarks"):
            group = step.get(key) or {}
            for cls, items in group.items():
                if items:                      # only names that mark something
                    used.add(cls)
        for row in step.get("rows", []) or []:
            if isinstance(row, dict) and row.get("cls"):
                used.add(row["cls"])
        for bar in step.get("bars", []) or []:
            if isinstance(bar, dict) and bar.get("cls"):
                used.add(bar["cls"])
    bases = BASES.get(rend, [])
    for cls in sorted(used):
        if not any(styled(b, cls) for b in bases):
            print(f"  UNSTYLED  {topic}/{title}  renderer={rend}  class={cls}")
            bad += 1

print(f"\n  {bad} unstyled mark(s)")
sys.exit(1 if bad else 0)
