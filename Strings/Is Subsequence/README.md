# Is Subsequence

**Strings · Easy**

Two pointers that only move forward. The needle pointer advances only on a match; if it reaches the end, every character was found in order.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(|t|)** time, **O(1)** space. Greedy is safe: if a later occurrence works, the earliest one works too, since it leaves strictly more of `t` for the rest.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
