# Partition List

**Linked Lists · Medium**

Two output chains — below `x`, and the rest — built by relinking the existing nodes in order, then joined end to end. Appending in order is what keeps the partition stable.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(1)** space — no node is created, only relinked. Cutting each node loose before appending stops a stale pointer from stitching the chains together early.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `list`) |
