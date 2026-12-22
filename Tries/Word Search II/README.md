# Word Search II

**Tries · Hard**

Backtracking over the board guided by a trie of all the words at once. The moment the current prefix leaves the trie, that whole branch of the board search is abandoned.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(R·C·4^L)** worst case, but the trie prunes nearly all of it; **O(total characters)** space. Clearing a word's flag after a hit stops it being reported from two starting cells.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
