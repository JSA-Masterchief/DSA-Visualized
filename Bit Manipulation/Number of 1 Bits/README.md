# Number of 1 Bits

**Bit Manipulation · Easy**

`n & (n - 1)` clears the lowest set bit: subtracting 1 flips that bit to 0 and fills below it with 1s, so the AND wipes the tail. The loop runs once per set bit.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(s)** where s is the number of set bits - better than the O(32) shift-and-test loop when few bits are set.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `bits`) |
