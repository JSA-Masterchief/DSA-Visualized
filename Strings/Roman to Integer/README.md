# Roman to Integer

**Strings · Easy**

Read left to right. A numeral smaller than the one after it is a subtractive pair (IV, IX, XL…) so it counts <em>negative</em>; otherwise it adds. One rule covers every valid numeral.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(1)** space. No lookup table of the six subtractive pairs is needed — "smaller than the next one" is exactly what defines them.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
