# Counting Bits

**Bit Manipulation · Easy**

Rather than counting each number from scratch, reuse the answer for `n &gt;&gt; 1`: shifting right drops the last bit, so `bits(n) = bits(n/2) + (n &amp; 1)`.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time and space. Counting each number independently would be O(n log n).

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
