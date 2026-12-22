# First Missing Positive

**Arrays · Hard**

The answer is always in `1..n+1`, so the array itself can be the hash table: swap value `v` into index `v-1`, then the first slot that disagrees with its index is the answer.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time — every swap puts one value in its final home, so the inner loop runs at most n times in total — and **O(1)** space, which is the point of the problem.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
