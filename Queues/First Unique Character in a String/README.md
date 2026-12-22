# First Unique Character in a String

**Queues · Easy**

Count every character first, then scan again for the first index whose count is `1`. Two linear passes beat any attempt to decide on the fly, because uniqueness is unknowable until the end.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** in two passes, **O(1)** space. The second pass walks the *string*, not the count table — the answer is the earliest index, not the smallest letter.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
