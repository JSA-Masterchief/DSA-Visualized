# Asteroid Collision

**Stacks · Medium**

Only a right-mover already on the stack can be hit by an incoming left-mover. Each new asteroid either destroys stack tops, dies against one, or is pushed.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time — each asteroid is pushed and popped at most once — and **O(n)** space. Two left-movers never collide, hence the `top > 0 && x < 0` guard.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
