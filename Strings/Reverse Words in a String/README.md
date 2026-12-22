# Reverse Words in a String

**Strings · Medium**

Reverse the whole string, then reverse each word back. The first pass puts the words in the right order but spells each backwards; the second fixes the spelling without disturbing the order.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time in two passes, **O(1)** space on a mutable buffer. Splitting into a vector of words is what would cost the extra O(n).

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
