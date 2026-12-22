#!/usr/bin/env python3
"""Compile the named problems (or every one) and write their steps.json.

    python tools/build.py "Arrays/Two Sum" "Strings/Valid Anagram"
    python tools/build.py            # everything

steps.json is never hand-written: it is whatever solution.cpp prints. This
script is the only thing that creates it, so that stays true.
"""
import os, subprocess, sys

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def targets(args):
    if args:
        return [os.path.join(root, a.replace("/", os.sep)) for a in args]
    out = []
    for dirpath, _, filenames in os.walk(root):
        if ".git" not in dirpath and "solution.cpp" in filenames:
            out.append(dirpath)
    return sorted(out)

ok = bad = 0
for d in targets(sys.argv[1:]):
    rel = os.path.relpath(d, root).replace("\\", "/")
    exe = os.path.join(d, "_build.exe")
    try:
        c = subprocess.run(["g++", "-std=c++17", "-O2", "solution.cpp", "-o", "_build.exe"],
                           cwd=d, capture_output=True)
        if c.returncode != 0:
            print(f"  COMPILE FAIL  {rel}")
            print(c.stderr.decode("utf-8", "replace")[:1200])
            bad += 1
            continue
        r = subprocess.run([exe], cwd=d, capture_output=True)
        if r.returncode != 0:
            print(f"  RUN FAIL      {rel}  (exit {r.returncode})")
            print(r.stderr.decode("utf-8", "replace")[:600])
            bad += 1
            continue
        # Decode as UTF-8 explicitly; the Windows locale codec mangles the
        # em dashes that appear in the narration strings.
        text = r.stdout.decode("utf-8")
        import json
        try:
            json.loads(text)
        except Exception as e:
            print(f"  BAD JSON      {rel}: {e}")
            bad += 1
            continue
        with open(os.path.join(d, "steps.json"), "w", encoding="utf-8", newline="\n") as f:
            f.write(text)
        print(f"  BUILT         {rel}")
        ok += 1
    finally:
        if os.path.exists(exe):
            os.remove(exe)

print(f"\n  {ok} built, {bad} failed")
sys.exit(1 if bad else 0)
