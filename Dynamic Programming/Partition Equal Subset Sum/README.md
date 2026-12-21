# Partition Equal Subset Sum

**Dynamic Programming · Medium**

An odd total rules it out immediately. Otherwise it is a 0/1 knapsack asking whether some subset hits exactly half. Sweeping capacity <em>downwards</em> is what stops one item being used twice.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n·sum)** time, **O(sum)** space. Sweeping the capacity upwards would turn it into the unbounded knapsack by mistake.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
