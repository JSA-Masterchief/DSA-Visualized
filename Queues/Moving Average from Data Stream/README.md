# Moving Average from Data Stream

**Queues · Easy**

Keep a running sum and a queue of the last `k` values. Each arrival adds to the sum and, once the window is full, the value falling off the back is subtracted — so no re-summing per query.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(1)** per value, **O(k)** space. Before the window is full the divisor is the current size, not `k` — that is the off-by-one the problem is really testing.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
