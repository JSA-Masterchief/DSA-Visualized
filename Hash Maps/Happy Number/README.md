# Happy Number

**Hash Maps · Easy**

Replace the number with the sum of the squares of its digits and repeat. It either reaches `1` or enters a cycle, and a set of seen values detects the cycle.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(log n)** per step over a short chain — values collapse below 243 quickly, so only finitely many states exist. **O(1)** space with Floyd's cycle detection. Every unhappy number falls into the same cycle: 4 16 37 58 89 145 42 20.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
