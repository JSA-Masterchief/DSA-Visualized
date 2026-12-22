# 3Sum Closest

**Two Pointers · Medium**

Sort, fix one index, move two pointers inwards. Each step compares the sum against the best so far, and whether the sum is under or over the target decides which pointer moves.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n²)** after an **O(n log n)** sort, **O(1)** space. Seed `best` with a real triple — `INT_MAX` makes the distance calculation overflow.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
