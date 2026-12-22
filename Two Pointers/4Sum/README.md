# 4Sum

**Two Pointers · Medium**

Sort, fix the outer two indices, and let two pointers close in on the remaining pair. Sorting is what makes both the pointer sweep and the duplicate-skipping possible.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n³)** time after the sort, **O(1)** extra space. The sum needs 64 bits — four values near `INT_MAX` overflow an `int`, and that is a real test case.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
