# Prefix Sums

**Fenwick Tree · Hard**

A binary indexed tree. Slot `i` stores the sum of the `i &amp; -i` values ending at `i`, so update and query both walk the set bits of the index — all in one flat array.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(log n)** per update and per prefix query — each step clears one set bit. **O(n)** space, with a much smaller constant than a segment tree.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
