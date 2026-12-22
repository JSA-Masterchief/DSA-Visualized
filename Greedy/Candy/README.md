# Candy

**Greedy · Hard**

Two sweeps. Left to right enforces "a higher rating than your left neighbour means more sweets"; right to left enforces the same against the right neighbour, taking the <em>max</em> so the first pass survives.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** in two passes, **O(n)** space. The second pass takes a max rather than assigning — assigning would satisfy the right-hand rule while silently breaking the left-hand one.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
