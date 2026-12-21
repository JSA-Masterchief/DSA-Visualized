# Subarray Sum Equals K

**Prefix Sum · Medium**

Since `sum(i..j) = prefix[j] − prefix[i−1]`, counting subarrays that sum to k reduces to asking how many earlier prefixes equal `prefix[j] − k`. A hash map answers that in O(1).

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(n)** space. The brute force over all subarrays is O(n²); prefix sums plus a map remove the inner loop.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
