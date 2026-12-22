# Longest Common Prefix

**Strings · Easy**

Compare column by column. Every word must agree on column `c`, and the moment one disagrees — or runs out of characters — the prefix ends there.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(total characters)** worst case, **O(1)** extra space. Scanning by column means the first disagreement anywhere ends the search — no string has to be read to its end.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
