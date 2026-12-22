# Same Tree

**Trees · Easy**

Walk both trees in lockstep. They are identical when both are empty, or both exist with the same value and identical subtrees. A <em>structural</em> mismatch is as fatal as a value mismatch.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(min(m, n))** — the walk stops at the first disagreement — with **O(height)** recursion. The null checks must precede the value check, or a missing node is dereferenced.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
