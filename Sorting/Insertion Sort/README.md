# Insertion Sort

**Sorting · Easy**

Take each element and slide it back past everything larger, the way you sort a hand of cards. Quadratic in general, but close to linear on nearly-sorted input.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n²)** worst case, **O(n)** best case, **O(1)** space, and **stable**. Real library sorts fall back to it for small runs for exactly that reason.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
