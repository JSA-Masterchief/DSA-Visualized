# Squares of a Sorted Array

**Arrays · Easy**

The largest square sits at one end or the other, never in the middle. Two pointers close in from outside while the output is filled <em>from the back</em>, which keeps it linear instead of sorting.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time versus **O(n log n)** for squaring then sorting. **O(n)** space for the output.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
