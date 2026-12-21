# Generate Parentheses

**Backtracking · Medium**

Build the string one bracket at a time under two rules: open while opens remain, close only while closes trail opens. Those rules make every leaf valid, so nothing is ever generated and discarded.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(4ⁿ/√n)** - the nth Catalan number of results. The constraints prune invalid prefixes rather than filtering at the end.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
