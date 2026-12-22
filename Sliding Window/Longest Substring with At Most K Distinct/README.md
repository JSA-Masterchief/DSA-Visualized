# Longest Substring with At Most K Distinct

**Sliding Window · Medium**

Grow the right edge freely; when the window holds more than `k` distinct characters, walk the left edge in until one character is gone entirely.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time — the left edge only moves forward — and **O(k)** space. Erasing the map entry at count 0 is what keeps the distinct count honest.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
