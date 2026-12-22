# Odd Even Linked List

**Linked Lists · Medium**

Weave two chains at once — odd <em>positions</em> and even positions — out of the nodes already there, then join the odd tail to the even head. One pass, no allocation.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(1)** space. This is about positions, not values — and the even chain's head must be saved first, since nothing points at it once weaving starts.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `list`) |
