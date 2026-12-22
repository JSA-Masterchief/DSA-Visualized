# Decode Ways

**Dynamic Programming · Medium**

`dp[i]` = ways to decode the first `i` characters. The i-th character stands alone unless it is `'0'`, and pairs with the previous one when that pair reads 10–26. Fibonacci with two validity conditions.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(1)** space keeping two values. `"06"` is not a valid pair — the leading zero makes it a different string from `"6"` — which is why the range is 10–26, not 1–26.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
