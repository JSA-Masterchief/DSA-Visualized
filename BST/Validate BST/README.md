# Validate BST

**BST · Medium**

Checking only node &gt; left child and node &lt; right child is the classic wrong answer. Every node has to fit a `(low, high)` range inherited from its ancestors, which narrows on the way down.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(h)** space. The local-comparison version passes this very tree and is wrong: a value can sit on the correct side of its parent and the wrong side of its grandparent.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
