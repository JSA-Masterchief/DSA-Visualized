# Plus One

**Arrays · Easy**

Add one to a number held one digit per slot. Walk from the right: a `9` rolls over to `0` and carries, anything else increments and stops.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** in the all-nines worst case, **O(1)** typically. **O(1)** space unless the array has to grow by one.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
