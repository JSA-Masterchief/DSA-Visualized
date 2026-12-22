# Queue Reconstruction by Height

**Greedy · Medium**

Place the tallest first: for them, "`k` people at least as tall in front" counts only people already placed, so inserting at index `k` is exactly right. Shorter people inserted later never disturb that count.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n²)** with a vector insert, **O(n log n)** with an order-statistic tree. The two-level sort matters — among equal heights the smaller `k` must go first, or a later insert pushes an earlier person out of place.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
