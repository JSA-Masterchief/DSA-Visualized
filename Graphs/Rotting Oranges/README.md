# Rotting Oranges

**Graphs · Medium**

Rot spreads to all four neighbours at once, which is exactly BFS from several sources simultaneously. Seeding the queue with every rotten orange makes the round number the elapsed minutes.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(R·C)** time and space. Running a separate BFS from each rotten orange would be far slower and give the wrong notion of time.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
