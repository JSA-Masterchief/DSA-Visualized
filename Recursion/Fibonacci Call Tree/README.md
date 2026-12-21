# Fibonacci Call Tree

**Recursion · Easy**

The naive recursion drawn as the call tree it actually builds. A node lights up when entered and turns green with its answer when it returns. The repeated subtrees are the whole argument for memoisation.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(φⁿ)** time (φ ≈ 1.618) — the tree roughly doubles each level. **O(n)** space for the call stack. Memoising collapses it to O(n) time.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
