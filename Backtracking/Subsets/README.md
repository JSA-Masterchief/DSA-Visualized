# Subsets

**Backtracking · Medium**

Every element is either in or out, so the search is a binary decision tree of depth n with 2ⁿ leaves. Each leaf is one subset - the tree below is the actual recursion.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n·2ⁿ)** time and space - there are 2ⁿ subsets and each takes O(n) to write out.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
