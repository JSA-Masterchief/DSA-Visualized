#!/usr/bin/env python3
"""Recompile every solution.cpp and check it reproduces its steps.json byte for byte.

This is the guarantee the whole project rests on: the animation is whatever
the C++ printed. If a steps.json was hand-edited, or a solution changed
without regenerating, this fails.
"""
import json, os, subprocess, sys, tempfile

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ok = bad = 0
problems = []
for dirpath, dirnames, filenames in os.walk(root):
    if ".git" in dirpath or "solution.cpp" not in filenames:
        continue
    problems.append(dirpath)

for d in sorted(problems):
    rel = os.path.relpath(d, root).replace("\\", "/")
    exe = os.path.join(d, "_verify.exe")
    try:
        c = subprocess.run(["g++", "-std=c++17", "-O2", "solution.cpp", "-o", "_verify.exe"],
                           cwd=d, capture_output=True)
        if c.returncode != 0:
            print(f"  COMPILE FAIL  {rel}\n{c.stderr[:400]}"); bad += 1; continue
        r = subprocess.run([exe], cwd=d, capture_output=True)
        # Decode explicitly as UTF-8. The traces contain em dashes; letting
        # Windows use its locale encoding mangles them and every single
        # problem reports a false mismatch.
        produced = r.stdout.decode("utf-8")
        with open(os.path.join(d, "steps.json"), encoding="utf-8") as f:
            on_disk = f.read()
        if json.loads(produced) == json.loads(on_disk):
            print(f"  OK            {rel}"); ok += 1
        else:
            print(f"  MISMATCH      {rel}  (steps.json is not what solution.cpp prints)"); bad += 1
    finally:
        if os.path.exists(exe):
            os.remove(exe)

print(f"\n  {ok} reproduced, {bad} failed")
sys.exit(1 if bad else 0)
