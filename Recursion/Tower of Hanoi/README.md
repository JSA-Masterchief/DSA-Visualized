# Tower of Hanoi

**Recursion · Medium**

Move n disks from A to C, never putting a larger disk on a smaller one. The recursion is the entire solution: move n-1 out of the way, move the big disk, move the n-1 back.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(2ⁿ)** moves, and that is optimal - each of the 2ⁿ-1 moves is forced. **O(n)** stack depth.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
