# Backspace String Compare

**Stacks · Easy**

`#` is a backspace. Build each string with a stack — push a letter, pop on `#` — and compare the results.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(|a| + |b|)** time, **O(|a| + |b|)** space here. An **O(1)**-space version exists: scan both from the right counting pending backspaces. A backspace on an empty buffer is a no-op.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
