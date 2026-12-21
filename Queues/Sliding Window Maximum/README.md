# Sliding Window Maximum

**Queues · Hard**

A monotonic deque holds indices whose values strictly decrease, so the front is always the window's maximum. Each index is pushed and popped at most once, making the sweep O(n) rather than O(n·k).

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time — amortised, since every index enters and leaves the deque exactly once. **O(k)** space for the deque.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
