# Autocomplete

**Tries · Medium**

Walking the prefix costs only its own length. Whatever hangs below the node you land on is every stored word with that prefix, so suggestions are a prefix walk plus a small traversal.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(L)** to walk a prefix of length L, independent of how many words are stored, plus O(size of the answer) to collect them.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
