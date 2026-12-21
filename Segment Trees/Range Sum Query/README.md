# Range Sum Query

**Segment Trees · Hard**

Build the tree bottom-up so every node holds the sum of its range. A query then takes only the nodes sitting entirely inside the range — O(log n) nodes instead of summing the whole span.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** build, **O(log n)** range query and point update, **O(n)** space. A prefix-sum array beats it on queries but cannot handle updates.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
