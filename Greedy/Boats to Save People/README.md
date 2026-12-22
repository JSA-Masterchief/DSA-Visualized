# Boats to Save People

**Greedy · Medium**

Sort, then pair the lightest with the heaviest. If they fit together both go; otherwise the heaviest goes alone — nobody lighter could have helped, since they would still leave the heaviest behind.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n log n)** for the sort, **O(1)** space. The exchange argument: the heaviest must travel in *some* boat, and pairing them with the lightest who fits is never worse.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
