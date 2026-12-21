# Min Cost Climbing Stairs

**Dynamic Programming · Easy**

Reaching step i costs the cheaper of arriving from i-1 or i-2, plus what that step charged. You may start on either of the first two steps, and the top is one past the last.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(1)** space achievable. The off-by-one that bites is forgetting the top is index n, not n-1.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
