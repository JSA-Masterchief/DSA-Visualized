# Car Pooling

**Greedy · Medium**

A difference array over the route: `+passengers` where a trip starts, `−passengers` where it ends. Sweeping the running total gives the occupancy everywhere without simulating each kilometre.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(trips + range)** time, **O(range)** space. The drop goes *at* the drop-off stop, not after it — which is what lets one trip ending at a stop and another starting there share the seat.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
