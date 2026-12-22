# Reorder List

**Linked Lists · Medium**

`L0 → Ln → L1 → Ln₋₁ → …` in three in-place phases: split at the middle, reverse the back half, then zip the two halves together a node at a time.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(1)** space. The cut after `slow` is mandatory — without it the zip walks back into the half it already consumed and never terminates.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `list`) |
