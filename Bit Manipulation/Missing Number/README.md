# Missing Number

**Bit Manipulation · Easy**

XOR every index and every value together. Each number that is present appears twice and cancels itself, since `x ^ x = 0` — so what survives is the one index with no matching value.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(1)** space. The `n(n+1)/2 − sum` formula also works and reads more easily, but it can overflow; XOR cannot.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `bits`) |
