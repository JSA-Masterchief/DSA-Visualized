# Target Sum

**Dynamic Programming · Medium**

Every number takes a `+` or a `−`. Counting the assignments that hit the target is a subset-sum count in disguise: if the positives sum to `P`, then `P − (total − P) = target`, so `P = (total + target) / 2`.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n · P)** time and space, reducible to O(P). If `total + target` is odd, or `|target| > total`, there is no answer at all — the subset sum would be fractional or out of range.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
