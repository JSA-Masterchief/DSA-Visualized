# Koko Eating Bananas

**Arrays · Medium**

The search space is not the array - it is the <em>answer</em>. Eating speed is monotone: if a speed finishes in time so does every higher one, so binary search the speed and test each candidate by simulation.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n log maxPile)**. The pattern - binary searching a monotone predicate rather than a sorted array - covers a whole family of problems.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
