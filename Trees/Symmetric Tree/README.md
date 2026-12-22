# Symmetric Tree

**Trees · Easy**

Not "is the tree equal to itself". Compare the two halves as <strong>mirrors</strong>: left's left against right's right, and left's right against right's left.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(height)** space. The crossed recursion is the whole problem — comparing left-left to right-left tests equality, not symmetry.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
