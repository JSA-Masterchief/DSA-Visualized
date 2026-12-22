# Longest Palindrome

**Strings · Easy**

Nothing is actually arranged. Every even count is usable in full, every odd count contributes `count−1`, and if any odd count existed at all, one lone character may sit in the middle.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(1)** space (fixed alphabet). Only one odd character can take the centre no matter how many have odd counts — hence a single +1.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
