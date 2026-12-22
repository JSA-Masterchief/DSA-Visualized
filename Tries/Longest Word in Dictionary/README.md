# Longest Word in Dictionary

**Tries · Medium**

A word qualifies only if <em>every one of its prefixes</em> is also a word — which in a trie is "a root path where every node is marked". A DFS that refuses to pass an unmarked node answers it directly.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(total characters)** time and space. Ties go to the lexicographically smaller word, which is why the comparison is length first, then the string.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
