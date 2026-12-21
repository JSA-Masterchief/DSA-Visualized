# Daily Temperatures

**Stacks · Medium**

Keep a stack of days still waiting for a warmer one, with temperatures decreasing down the stack. A hotter day resolves every colder day sitting above it.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time amortised, **O(n)** space. The naive scan-forward-from-each-day is O(n²).

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
