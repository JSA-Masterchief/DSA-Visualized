# Fruit Into Baskets

**Sliding Window · Medium**

"Longest subarray with at most 2 distinct values" wearing a costume. The window counts each fruit type; when a third appears, the left edge walks in until one type is gone entirely.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(1)** space — the map never holds more than three entries. Erasing an entry when its count hits zero is what keeps `size()` meaningful.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
