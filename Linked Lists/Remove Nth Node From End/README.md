# Remove Nth Node From End

**Linked Lists · Medium**

Send one pointer n steps ahead, then advance both together. When the leader falls off the end the trailer sits just before the node to remove - one pass, without ever counting the length.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time in a single pass. Counting the length first then walking again is also O(n) but takes two passes.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `list`) |
