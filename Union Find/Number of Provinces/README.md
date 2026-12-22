# Number of Provinces

**Union Find · Medium**

Union every connected pair; the number of provinces is the number of roots left. Union by size keeps the trees shallow, so `find` is effectively constant time.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

Near **O(M)** with union by size — the inverse-Ackermann factor never exceeds 5 for any realistic input — and **O(N)** space. Attaching the *smaller* tree under the larger is what bounds the depth.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `graph`) |
