# Largest Number

**Sorting · Medium**

Sort by a custom rule: `a` comes before `b` when `a+b` reads larger than `b+a` as a string. That comparison is what makes 9 beat 30 and 34 beat 3.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n log n)** comparisons each costing O(digits), **O(n)** space. `a+b > b+a` is transitive, so it is a valid strict weak ordering; the all-zeros case needs its own check or the output is a string of zeros.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
