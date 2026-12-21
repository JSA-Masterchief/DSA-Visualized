# Maximum Subarray

**Arrays · Medium**

At every index the only question is whether to extend the running subarray or start fresh here. Kadane's algorithm keeps one running sum and one best - no nested loops.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(1)** space. The brute force over all subarrays is O(n²); the insight is that a prefix with a negative sum can never help what follows it.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
