# Letter Combinations of a Phone Number

**Recursion · Medium**

One level of recursion per digit. At each level every letter that digit can produce is tried in turn, and the leaves of the recursion tree are exactly the answers.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(4ⁿ·n)** time — at most four letters per digit, and each leaf builds a string of length n — with **O(n)** recursion depth. 7 and 9 have four letters; empty input returns an empty list, not a list holding the empty string.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
