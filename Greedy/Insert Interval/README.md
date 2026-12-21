# Insert Interval

**Greedy · Medium**

The list is already sorted and disjoint, so it splits into three parts: intervals entirely before the new one, the run that overlaps it (all merging into one), and those entirely after.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(n)** space for the output. Unlike Merge Intervals there is no sort, because the input is already ordered.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `intervals`) |
