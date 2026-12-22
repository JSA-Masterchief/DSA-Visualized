# Zigzag Conversion

**Strings · Medium**

No geometry required. Walk the string once with a current row and a direction that flips at the top and bottom, appending each character to its row's buffer. Reading the rows in order is the answer.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time and space. `rows == 1` has to be special-cased, or the direction never flips and the row index runs off the end.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
