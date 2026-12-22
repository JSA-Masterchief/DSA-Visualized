# Next Greater Element

**Stacks · Medium**

A monotonic stack of indices still waiting for an answer. Each new value resolves everything smaller than it that is waiting. Two laps over the array handle the circular wraparound.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time — each index is pushed once and popped once across both laps — and **O(n)** space. The second lap must not push, or indices wait forever.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
