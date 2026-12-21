# Contains Duplicate

**Hash Maps · Easy**

Walk the array once, remembering every value in a hash set. The first value already in the set is a duplicate — no sorting, no nested loop.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time — one pass, O(1) set lookups. **O(n)** space for the set. Sorting first would be O(n log n) time but O(1) space.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
