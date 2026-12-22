# Simplify Path

**Stacks · Medium**

Split on `/`. An empty piece or `.` changes nothing, `..` pops a directory if there is one, anything else is pushed. The canonical path is the stack rejoined.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time and space. `..` at the root is a no-op rather than an error, and the result never carries a trailing slash unless it is just `/`.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
