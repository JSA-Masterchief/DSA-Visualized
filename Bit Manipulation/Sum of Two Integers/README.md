# Sum of Two Integers

**Bit Manipulation · Medium**

Addition without `+`. XOR adds each column while ignoring carries; AND finds exactly the columns that <em>do</em> carry, shifted left one place. Feed both back in until nothing carries.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(number of bits)** — each round clears at least one carry position — and **O(1)** space. Unsigned throughout: left-shifting a negative signed int is undefined behaviour, which is how this one usually breaks.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `bits`) |
