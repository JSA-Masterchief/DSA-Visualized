# Evaluate Reverse Polish Notation

**Stacks · Medium**

Postfix needs no brackets and no precedence. Push numbers; on an operator pop two, apply, push the result. Order matters for `-` and `/`: the first value popped is the right-hand operand.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time and space. Infix needs the shunting-yard algorithm to handle precedence; postfix needs none of it.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
