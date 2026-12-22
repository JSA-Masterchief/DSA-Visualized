# Partition Labels

**Two Pointers · Medium**

Every letter must live inside a single part, so a part cannot end before the last occurrence of any letter it contains. Track the furthest such index; when the scan reaches it, cut.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** in two passes, **O(1)** space. The cut condition is `i == end`, not `i == last[s[i]]` — a later letter can push the boundary out after the current one was read.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
