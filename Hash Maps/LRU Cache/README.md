# LRU Cache

**Hash Maps · Medium**

A hash map from key to node, plus a doubly linked list in recency order. The map gives O(1) lookup, the list gives O(1) move-to-front and drop-the-back — neither structure can do both alone.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(1)** per `get` and `put`, **O(capacity)** space. A map alone cannot answer "which key is oldest"; a list alone cannot find a key in O(1). The pairing is the whole design.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
