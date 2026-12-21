# Reverse Linked List

**Linked Lists · Easy**

Three pointers — `prev`, `curr`, `next` — walk the list once, flipping each link to point backwards. The nodes never move; only the arrows between them turn around, and the ∅ follows the real tail.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time — one pass. **O(1)** extra space — three pointers, no copies.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `list`) |
