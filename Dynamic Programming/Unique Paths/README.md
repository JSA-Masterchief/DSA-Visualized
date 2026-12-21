# Unique Paths

**Dynamic Programming · Medium**

Moving only right or down, the ways to reach a square are the ways to reach the one above plus the one to the left. The top row and left column are all 1.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(R·C)** time and space. It is also just the binomial coefficient C(R+C-2, R-1), computable in O(min(R,C)).

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
