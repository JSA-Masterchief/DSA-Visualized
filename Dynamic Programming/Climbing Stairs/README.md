# Climbing Stairs

You can take 1 or 2 steps at a time. How many distinct ways to reach step `n`?

The last move onto step `i` was either a 1-step from `i-1` or a 2-step from
`i-2`, so the count splits cleanly:

```
dp[i] = dp[i-1] + dp[i-2],   with dp[0] = dp[1] = 1
```

That recurrence is the Fibonacci sequence. The naive recursion recomputes the
same subproblems exponentially many times; **dynamic programming** solves each
`dp[i]` once, bottom-up, and reuses it — turning O(2ⁿ) into O(n).

- **Time:** O(n).
- **Space:** O(1) — only the previous two values are ever needed, so you can
  drop the array and keep two variables.

This is the gateway DP problem: once "store and reuse subproblem answers"
clicks here, the same pattern powers coin change, house robber, edit distance
and the rest. `solution.cpp` prints the table-filling trace to `steps.json`.
