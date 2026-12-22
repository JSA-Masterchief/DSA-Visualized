# Pacific Atlantic Water Flow

**Graphs · Medium**

Do not ask "where does this cell drain to" — that re-walks the grid from every cell. Flood <em>inwards</em> from each ocean, <strong>uphill</strong>, marking what can reach it. A cell in both floods drains to both.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(R·C)** — two floods, each visiting every cell once. Running it downhill from every cell instead is **O((R·C)²)**.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
