# Word Ladder

**Graphs · Hard**

A shortest-path problem in disguise: words are nodes, and two are adjacent when they differ in exactly one letter. BFS finds the shortest chain because every edge costs the same.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(N·L²)** to build the adjacency and **O(V + E)** for the BFS. DFS would wander — with equal edge costs, the first time BFS reaches a word is already by a shortest chain.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `graph`) |
