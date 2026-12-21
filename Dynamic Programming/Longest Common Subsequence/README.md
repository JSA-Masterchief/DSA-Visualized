# Longest Common Subsequence

**Dynamic Programming · Medium**

Matching characters extend the diagonal answer by one; otherwise take the better of dropping a character from either string. The bottom-right cell is the answer.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n·m)** time and space; the space drops to **O(min(n,m))** if you keep only the previous row.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
