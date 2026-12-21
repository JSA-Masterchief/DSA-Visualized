# 3Sum

**Two Pointers · Medium**

Sort first. Fix one number, then two pointers sweep the rest for a pair that cancels it. Sorting also makes duplicates adjacent so they can be skipped cleanly.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n²)** time, **O(1)** extra space. The brute force over all triples is O(n³).

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
