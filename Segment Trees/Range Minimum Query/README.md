# Range Minimum Query

**Segment Trees · Hard**

Same shape as the range-sum tree, but each node stores the minimum of its range. That is the point of a segment tree: any associative operation works, and a query still touches O(log n) nodes.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** build, **O(log n)** query and point update, **O(n)** space. A sparse table answers static RMQ in O(1) but cannot handle updates.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
