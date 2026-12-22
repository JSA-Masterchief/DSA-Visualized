# Decode String

**Stacks · Medium**

`k[encoded]` nests, so the state before a `[` must be remembered: push the string built so far <em>and</em> the repeat count, start fresh inside, and on `]` pop them back and splice the repeated piece in.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(length of the output)** time, **O(nesting depth)** space. The prefix and the count have to be saved *together* — they are both part of the suspended state.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
