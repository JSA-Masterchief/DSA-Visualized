# Task Scheduler

**Queues · Medium**

The most frequent task dictates the schedule's shape: it creates `max−1` gaps of length `n` that the other tasks fill. The answer is that skeleton's length, or simply the task count when there is more work than gap space.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(total tasks)** to simulate, **O(1)** for the formula. The `max()` matters: with many distinct tasks the gaps overflow and there is no idling at all.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
