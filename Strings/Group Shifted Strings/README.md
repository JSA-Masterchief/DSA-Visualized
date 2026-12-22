# Group Shifted Strings

**Strings · Medium**

Two strings belong together when one is a rotation of the other through the alphabet. Shifting each word so it starts at `'a'` turns that into plain string equality, which a map groups directly.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(total characters)** time and space. The `+26` before the modulo matters — without it a letter before the first produces a negative index and a garbage character.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
