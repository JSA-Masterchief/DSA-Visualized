# Add Binary

**Strings · Easy**

Schoolbook addition in base 2. Walk both strings from the right adding digit + digit + carry; the output bit is the sum mod 2 and the new carry is the sum / 2.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(max(|a|,|b|))** time and space. The loop condition must include `carry`, or `1 + 1` comes out as `0`.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `bits`) |
