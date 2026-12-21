# Min Stack

**Stacks · Medium**

`getMin()` has to be O(1), so the minimum cannot be searched for. A second stack records what the minimum was at each depth, and popping restores the previous one for free.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(1)** for push, pop, top and getMin. **O(n)** extra space for the history of minima.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
