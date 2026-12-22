# Design Add and Search Words

**Tries · Medium**

A trie where `.` matches any single letter. That turns a lookup into a small search: at a dot every child must be tried, and the first branch reaching the end wins.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(L)** for a literal word, **O(26^d · L)** worst case with d wildcards, **O(total characters)** space. A query with no dots costs exactly as much as an ordinary trie lookup.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
