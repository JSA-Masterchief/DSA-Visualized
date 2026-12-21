# Word Search

**Backtracking · Medium**

Depth-first from every cell, marking squares used on the way in and <em>unmarking</em> them on the way out. Without that undo a failed branch would permanently block cells another path still needs.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(R·C·4^L)** worst case, **O(L)** stack. The unmark step is the entire difference between backtracking and a plain visited set.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
