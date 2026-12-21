# Largest Rectangle in Histogram

**Stacks · Hard**

A bar's rectangle stretches while its neighbours are at least as tall. Keep a stack of increasing bars; a shorter bar gives every taller one on the stack its right edge, so each rectangle can be settled then.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time amortised, **O(n)** space. Checking every pair of boundaries is O(n²).

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
