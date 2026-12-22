# Merge K Sorted Lists

**Heaps · Hard**

A min-heap holding one candidate per list. The smallest head overall is always on top; take it and push that list's next value in its place.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n log k)** for n values across k lists, **O(k)** space. The heap holds k entries, not n — that is the whole saving over concatenate-then-sort at O(n log n).

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
