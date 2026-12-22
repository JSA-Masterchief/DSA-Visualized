# Lowest Common Ancestor of a Binary Tree

**Trees · Medium**

No BST ordering to exploit. Each node reports upward "I found one of them" if it <em>is</em> a target or either subtree found one. The first node where <strong>both</strong> sides report success is the answer.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** in one pass, **O(height)** recursion. A node that *is* p returns immediately without searching below — correct even when q is a descendant of p, since p is then the answer.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
