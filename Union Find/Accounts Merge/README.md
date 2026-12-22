# Accounts Merge

**Union Find · Medium**

Two accounts belong to the same person when they share any email, so union each account with the ones it overlaps. The groups that come out are the merged identities.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(A·L)** to find the shared addresses, then near-linear unions. A shared *name* merges nothing — only a shared email does, and two different people may share a name. That is the trap.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `graph`) |
