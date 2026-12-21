# Group Anagrams

**Hash Maps · Medium**

Anagrams share the same letters, so sorting a word gives every anagram of it the same key. One hash map from sorted key to bucket groups the whole list in a single pass.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n·k log k)** time for n words of length k (the sort per word), **O(n·k)** space. Counting letters instead of sorting makes the key O(k).

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
