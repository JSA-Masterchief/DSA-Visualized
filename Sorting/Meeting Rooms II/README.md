# Meeting Rooms II

**Sorting · Medium**

Rooms needed = the most meetings overlapping at any one instant. Sort the starts and the ends <em>separately</em> and sweep: a start takes a room, an end frees one, and the peak is the answer.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n log n)** for the two sorts, **O(n)** space. The starts and ends are deliberately mismatched — a start is never paired with its own end; the sweep only counts how many boundaries of each kind have passed.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `intervals`) |
