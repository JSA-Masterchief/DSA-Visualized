# Implement Queue using Stacks

**Queues · Easy**

A stack is last-in-first-out, a queue is first-in-first-out. Pouring one stack into another reverses it, so an in stack takes pushes and an out stack serves pops.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(1)** amortised per operation. A single pour costs O(n), but each element is moved at most once in its lifetime.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
