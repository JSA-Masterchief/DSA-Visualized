# Maximum Product Subarray

**Dynamic Programming · Medium**

Kadane's does not transfer directly: a large <em>negative</em> product becomes the best one the moment another negative arrives. So track the running maximum and minimum together, swapping them when the value is negative.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(1)** space. Tracking only the maximum silently fails on inputs with an even number of negatives.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
