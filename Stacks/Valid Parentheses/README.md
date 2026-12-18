# Valid Parentheses

Given a string of `()[]{}`, decide whether every bracket is correctly opened
and closed in the right order.

A stack is the perfect fit, because the rule is "the **most recent** unmatched
opener must be the first to close" — last in, first out.

1. Opener → push it.
2. Closer → the top of the stack must be its matching opener. Pop and check.
   If the stack is empty or the top doesn't match, it's invalid.
3. At the end, the stack must be empty (no openers left dangling).

- **Time:** O(n) — each character is pushed/popped at most once.
- **Space:** O(n) — worst case all openers (`(((((`).

`solution.cpp` prints a push/pop trace with a full stack snapshot per step to
`steps.json`; the page rebuilds the stack from each snapshot.
