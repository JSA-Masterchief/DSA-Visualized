# Best Time to Buy and Sell Stock II

**Dynamic Programming · Medium**

Unlimited transactions, so every upward step between consecutive days can be captured independently. The answer is simply the sum of all the rises — no buy and sell days need identifying.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(1)** space. Holding through a climb 1→5→6 earns 5, and so does trading each step (4 + 1) — which is why summing the rises is exact, not an approximation.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
