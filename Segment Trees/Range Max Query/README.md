# Range Max Query

**Segment Trees · Medium**

The same tree shape as a sum tree with `max` as the combining operation — which is the point: a segment tree works for any associative operation and only the merge function changes.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(log n)** per query — a range decomposes into at most 2·log n nodes — and **O(n)** space. The identity for max is `INT_MIN`, not 0; returning 0 silently breaks any query over negative values.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
