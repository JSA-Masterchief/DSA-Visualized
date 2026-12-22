# Minimum Number of Arrows

**Greedy · Medium**

Sort by <em>right</em> edge and always shoot at the current right edge. That arrow bursts everything it can reach; the next balloon starting after it needs a new one.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n log n)** time, **O(1)** space. Sorting by *left* edge and shooting there over-counts — a wide balloon that starts early can be burst much later.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `intervals`) |
