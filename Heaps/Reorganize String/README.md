# Reorganize String

**Heaps · Medium**

Always place the most frequent character that is not the one just placed. If any character occurs more than `⌈n/2⌉` times, no arrangement exists at all.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n log k)** with a real heap, **O(k)** space. Greedy works because taking the commonest available character keeps the remaining counts as balanced as possible.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
