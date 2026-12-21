#!/usr/bin/env python3
"""Rewrite the "Solved so far" table in README.md from the manifest.

Hand-maintaining that list meant it drifted the moment a problem was added.
Markers in the README delimit the generated block.
"""
import json, io, re

START = "<!-- problems:start -->"
END = "<!-- problems:end -->"

man = json.load(io.open("assets/manifest.json", encoding="utf-8"))
rows = []
total = 0
for t in man["topics"]:
    if not t["problems"]:
        continue
    names = ", ".join(
        f"[{p['id']}]({t['id'].replace(' ', '%20')}/{p['id'].replace(' ', '%20')}/)"
        for p in t["problems"])
    rows.append(f"| **{t['id']}** | {len(t['problems'])} | {names} |")
    total += len(t["problems"])

table = "\n".join([
    f"**{total} problems across {len(rows)} topics.** Each links to its folder.",
    "",
    "| Topic | # | Problems |",
    "|---|---|---|",
] + rows)

src = io.open("README.md", encoding="utf-8").read()
block = f"{START}\n{table}\n{END}"
if START in src:
    src = re.sub(re.escape(START) + r".*?" + re.escape(END), block, src, flags=re.S)
else:
    src = src.replace("### Solved so far\n", "### Solved so far\n\n" + block + "\n")
io.open("README.md", "w", encoding="utf-8", newline="\n").write(src)
print(f"README table rebuilt: {total} problems, {len(rows)} topics")
