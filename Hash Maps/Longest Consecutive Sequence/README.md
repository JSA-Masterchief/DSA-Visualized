# Longest Consecutive Sequence

**Hash Maps · Medium**

Put everything in a set, then only start counting from a value whose predecessor is absent - that is a true run start. Each value is walked at most once overall, so it is O(n) without sorting.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(n)** space. Without the predecessor check every element would re-walk its run and the total would be O(n²).

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
