# Basic Calculator II

**Stacks · Medium**

No parentheses, so no recursion — only precedence. Push each number, but apply `*` and `/` immediately against the stack top. What remains is a plain sum.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time and space. The operator applied at position *i* is the one *before* the number, so a sentinel `+` at the end is needed to flush the last term.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
