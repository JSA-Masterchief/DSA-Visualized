# Number of Recent Calls

**Queues · Easy**

A queue of timestamps. Each ping arrives later than the last, so everything that has fallen out of the 3000 ms window is always at the <em>front</em> — drop from there and the answer is the queue's size.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

Amortised **O(1)** per ping — each timestamp is pushed once and popped at most once — and **O(pings in the window)** space. The window is inclusive, so the eviction test is `< t − 3000`, not `≤`.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
