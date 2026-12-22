# Word Pattern

**Hash Maps · Easy**

A bijection between pattern letters and words, so <em>both</em> directions must hold. Letter→word alone wrongly accepts `"abba"` against `"dog dog dog dog"`.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(total characters)** time, **O(distinct words)** space. This is Isomorphic Strings with words in place of letters — and the same trap: one map is not enough.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
