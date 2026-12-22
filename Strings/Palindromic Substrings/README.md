# Palindromic Substrings

**Strings · Medium**

Expand around every centre. There are `2n−1` of them — each character, and each gap between two — and from each the pointers walk outwards while the characters still mirror.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n²)** time, **O(1)** space. The `l = c/2, r = l + c%2` trick folds the odd and even centres into one loop.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
