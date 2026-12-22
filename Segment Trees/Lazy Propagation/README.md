# Lazy Propagation

**Segment Trees · Hard**

Adding to a whole range would be O(n) if every leaf were touched. Instead a fully covered node records a pending "+v for everyone below me" and stops; the debt is pushed down only when a later query needs to look inside.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(log n)** per range update and per range query, **O(n)** space. A node's own sum is updated immediately — only its *children's* updates are deferred; forgetting that makes queries read stale sums.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
