# Online Stock Span

**Stacks · Medium**

How many consecutive days back did the price stay at or below today's? A decreasing stack lets each popped day <em>donate its own span</em>, so history is never rescanned.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** amortised across all calls, **O(n)** space. Absorbing the popped day's span is the trick — otherwise you re-walk days already summarised.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
