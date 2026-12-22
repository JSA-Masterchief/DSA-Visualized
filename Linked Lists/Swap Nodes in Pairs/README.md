# Swap Nodes in Pairs

**Linked Lists · Medium**

Relink, don't move values. A dummy in front removes the special case for the first pair: `prev→b`, `a→b`'s old next, `b→a`.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(1)** space. Order matters: save the rest of the list before overwriting `a→next`, and rewire `prev→b` last, or the list breaks mid-splice.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `list`) |
