# Isomorphic Strings

**Hash Maps · Easy**

A one-to-one mapping must hold in <em>both</em> directions. Keeping only `s → t` wrongly accepts `badc → baba`, because two source letters are allowed to collapse onto one target.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(alphabet)** space. The reverse map is not optional — that is the entire difficulty of this problem.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
