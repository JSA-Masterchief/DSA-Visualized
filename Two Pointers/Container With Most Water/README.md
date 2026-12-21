# Container With Most Water

**Two Pointers · Medium**

Start with the widest pair and walk inwards. Water is limited by the shorter wall, so moving the taller one in can only lose area - move the shorter one and nothing is missed.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(1)** space. The proof is the exchange argument: the shorter wall caps the area, so it can never be part of a better pair at a smaller width.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
