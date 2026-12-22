# Satisfiability of Equality Equations

**Union Find · Medium**

Process every `==` first, merging variables into groups. Then each `!=` is a one-line check: if its two sides landed in the same group, the system contradicts itself.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

Near-linear in the number of equations, **O(variables)** space. The two passes cannot be interleaved — checking a `!=` before all the `==` are merged can pass something a later merge contradicts.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `graph`) |
