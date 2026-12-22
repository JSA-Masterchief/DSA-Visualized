# Pow(x, n)

**Recursion · Medium**

Fast exponentiation. `x^n = (x^(n/2))²` for even `n` and `x · x^(n−1)` for odd, so the exponent <em>halves</em> instead of decrementing — O(log n) multiplications, not O(n).

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(log n)** time, **O(1)** space iteratively. Negating `n` overflows at `LLONG_MIN`, so the sign is handled through an unsigned magnitude rather than `-n`.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
