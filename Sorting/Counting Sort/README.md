# Counting Sort

**Sorting · Medium**

No comparisons at all. Count how many of each value exist, turn the counts into running positions, then place each element straight into its slot — walking the input <em>backwards</em>, which is what makes it stable.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n + k)** time and space, beating the Ω(n log n) comparison bound by not comparing. The placement loop runs backwards: forwards still sorts, but equal elements come out reversed, which breaks radix sort.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
