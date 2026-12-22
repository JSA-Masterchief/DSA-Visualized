# String Compression

**Strings · Medium**

Run-length encode in place. A read pointer measures each run; a write pointer lays down the character followed by the run length <em>in digits</em> — and nothing at all when the run is 1.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(1)** space — the write pointer can never overtake the read pointer. A count of 12 costs two cells, not one; that is the classic bug.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
