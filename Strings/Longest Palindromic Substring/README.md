# Longest Palindromic Substring

**Strings · Medium**

Every palindrome has a centre - a character, or the gap between two. Try all `2n-1` centres and push outwards while the characters match.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n²)** time, **O(1)** space. The DP solution is also O(n²) but needs O(n²) memory; Manacher's gets it to O(n).

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
