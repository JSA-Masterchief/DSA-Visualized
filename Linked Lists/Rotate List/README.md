# Rotate List

**Linked Lists · Medium**

Close the list into a ring, then cut it open in the right place. Rotating by `k` equals rotating by `k mod n`, so the new tail is `n − k mod n` steps from the head.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(1)** space. `k` may exceed the length, so the mod is required; and `k mod n == 0` must be handled, or the ring never gets reopened.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `list`) |
