# Bitwise AND of Numbers Range

**Bit Manipulation · Medium**

ANDing every number from `left` to `right` is just their common binary prefix: any bit where the two ends differ must flip somewhere inside, and a flip means some number has a `0` there.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(number of bits)** time, **O(1)** space. There is no loop over the range itself — it can span billions of values, which is the entire point of the problem.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `bits`) |
