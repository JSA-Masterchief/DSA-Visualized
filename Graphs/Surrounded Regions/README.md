# Surrounded Regions

**Graphs · Medium**

Rather than testing each region for enclosure, invert the question: flood from the <strong>border</strong> to mark what escapes. Everything left unmarked is, by definition, surrounded.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(R·C)** time and recursion. Inverting the question is the whole idea — testing each region directly means re-walking it while tracking whether any cell touched an edge.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
