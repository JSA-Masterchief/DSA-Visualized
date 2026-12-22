#!/usr/bin/env python3
"""Merge a file of new problem specs into specs/problems.json.

Replaces an entry with the same topic+title instead of duplicating it, and
keeps the file sorted by topic then title so diffs stay readable.

    python tools/add_specs.py batch.json
"""
import io, json, os, sys

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
main_path = os.path.join(root, "specs", "problems.json")

with io.open(main_path, encoding="utf-8") as f:
    specs = json.load(f)
with io.open(sys.argv[1], encoding="utf-8") as f:
    new = json.load(f)

index = {(s["topic"], s["title"]): i for i, s in enumerate(specs)}
added = replaced = 0
for s in new:
    key = (s["topic"], s["title"])
    if key in index:
        specs[index[key]] = s
        replaced += 1
    else:
        specs.append(s)
        added += 1

specs.sort(key=lambda s: (s["topic"], s["title"]))
with io.open(main_path, "w", encoding="utf-8", newline="\n") as f:
    json.dump(specs, f, indent=2, ensure_ascii=False)
    f.write("\n")
print(f"  {added} added, {replaced} replaced, {len(specs)} total")
