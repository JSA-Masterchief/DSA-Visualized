# Reverse Bits

**Bit Manipulation · Easy**

Pull the lowest bit off the input and push it onto the bottom of the result, shifting the result up each round. After n rounds the first bit taken has risen to the top - a reversal.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(w)** for a w-bit word, **O(1)** space. Divide-and-conquer masks can do it in O(log w) swaps.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `bits`) |
