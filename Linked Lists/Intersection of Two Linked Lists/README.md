# Intersection of Two Linked Lists

**Linked Lists · Easy**

Two walkers, each hopping to the <em>other</em> list when it runs out. Both end up having walked `lenA + lenB` nodes, so they reach the junction on the same step — no lengths measured, no memory used.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(m + n)** time, **O(1)** space. If the lists never meet, both walkers hit null on the same step, so the loop still terminates.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `list`) |
