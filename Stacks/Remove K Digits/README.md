# Remove K Digits

**Stacks · Medium**

To make the smallest number, drop a digit whenever it is larger than the one after it — that peak is exactly what inflates the value. A monotonic stack does it in one pass.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time — each digit is pushed once and popped at most once — and **O(n)** space. If removals remain at the end the kept digits are already ascending, so the leftovers come off the *back*.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
