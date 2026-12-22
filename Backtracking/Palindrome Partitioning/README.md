# Palindrome Partitioning

**Backtracking · Medium**

At each position try every prefix that is a palindrome, cut there, and recurse on the rest. A prefix that is <em>not</em> a palindrome prunes the entire subtree below it.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n·2ⁿ)** worst case — there can be that many partitions — with **O(n)** recursion depth. The palindrome test can be memoised into an n×n table, dropping each check from O(n) to O(1).

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
