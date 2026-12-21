# Non-overlapping Intervals

**Greedy · Medium**

Sort by <em>end</em> time, not start. Keeping the interval that finishes earliest leaves the most room for everything after it - the classic activity-selection exchange argument.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n log n)** for the sort then **O(n)** to sweep. Sorting by start time instead gives wrong answers on nested intervals.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `intervals`) |
