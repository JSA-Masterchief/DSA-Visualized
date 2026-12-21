# Insert and Search

**Tries · Medium**

A prefix tree: words that share a prefix share nodes. Lookup costs O(length of the word) and never depends on how many words are stored. A `*` marks the end of a real word.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(L)** time per insert or search, independent of the number of stored words. **O(total characters)** space, reduced by shared prefixes.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
