# Find the Index of the First Occurrence

**Strings · Easy**

Knuth–Morris–Pratt. The failure table records, for each prefix of the needle, how much of it is also a suffix of itself — so a mismatch slides the needle forward without the haystack pointer ever moving back.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(|h| + |p|)** time, **O(|p|)** space. The haystack pointer only moves forward, and total fallback is bounded by total advance — that is the whole gain over the naïve O(|h|·|p|) scan.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
