# Merge Two Sorted Lists

**Linked Lists · Easy**

Walk both lists at once, always taking the smaller head. A dummy node in front removes the special case for the very first append - which is where this one usually breaks.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n + m)** time, **O(1)** space if the nodes are relinked rather than copied.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
