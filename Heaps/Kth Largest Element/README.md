# Kth Largest Element

**Heaps · Medium**

A min-heap of size k holds the k biggest values seen. Its root is the smallest of those, so any value beating the root replaces it - and any value that does not can never be in the top k.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n log k)** time, **O(k)** space - better than sorting everything when k is small. Quickselect gets O(n) average.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
