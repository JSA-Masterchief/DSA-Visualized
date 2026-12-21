# Single Number

**Bit Manipulation · Easy**

Every value appears twice except one. Because `x ^ x == 0` and `x ^ 0 == x`, XOR-ing the whole array cancels the pairs and leaves the loner — watch the bits annihilate.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(1)** space. XOR is associative and commutative, so order doesn't matter.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `bits`) |
