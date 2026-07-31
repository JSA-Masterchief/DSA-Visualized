# DSA Visualized

One problem a day: a C++ solution, a written explanation, and an animation of
the actual logic — driven by a single reusable engine instead of a hand-built
animation per problem.

## Structure

```
DSA-Visualized/
├── engine/
│   ├── animation-engine.js     ← the only file that knows about anime.js
│   └── engine.css              ← shared styling for every problem page
│
├── Arrays/
│   ├── Two Sum/
│   │   ├── solution.cpp        ← plain solve() + instrumented solveAndTrace()
│   │   ├── steps.json          ← the trace solveAndTrace() prints
│   │   ├── index.html          ← plays the trace back with controls
│   │   └── README.md           ← problem, intuition, dry run, complexity, takeaways
│   └── Binary Search/
│       └── (same four files)
│
├── Strings/ Linked Lists/ Stacks/ Queues/ Hash Maps/ Sliding Window/
├── Two Pointers/ Prefix Sum/ Sorting/ Recursion/ Backtracking/
├── Trees/ BST/ Heaps/ Graphs/ Tries/ Dynamic Programming/ Greedy/
├── Bit Manipulation/ Segment Trees/ Fenwick Tree/ Union Find/ Geometry/
│   (empty topic folders, ready for you to fill in as you go)
│
└── .gitignore
```

Organized by **concept**, not by platform or difficulty — that's what makes
the repo worth revisiting later instead of just being a pile of solved
problems.

## The two-layer split

1. **Algorithm engine (brain)** — your C++ solution, instrumented to also
   print a JSON trace of what it did: `visit`, `compare`, `swap`, `discard`,
   `insertMap`, `found`, `foundPair`... See `solveAndTrace()` in any
   `solution.cpp`.
2. **Visualization (artist)** — `engine/animation-engine.js` reads that trace
   and drives anime.js. It has no idea what Two Sum or Binary Search *are* —
   it just knows how to animate a `compare` or a `swap`. That's what lets
   every future sorting problem reuse the same `swap` handler, every future
   hash-map problem reuse `visit`/`insertMap`, etc.

## Adding a new problem

1. Pick the topic folder (or create one), then `Topic/Problem Name/`.
2. Write `solution.cpp` with a plain `solve()` and a traced
   `solveAndTrace()` that emits step JSON (copy `Arrays/Two Sum/solution.cpp`
   as a template — it's the simplest one).
3. Run it (`g++ -O2 -o solution solution.cpp && ./solution > steps.json`),
   and mirror the same array/steps inline in `index.html` (copy
   `Arrays/Two Sum/index.html` and swap the `DATA` object — this keeps the
   page working from a plain double-click with no fetch/CORS setup).
4. If the algorithm needs an action the engine doesn't handle yet (e.g. a
   graph's `visit-edge`), add one `_handle_<action>` method to
   `animation-engine.js`. The engine keeps growing; you never start an
   animation from scratch.
5. Fill in `README.md`: problem link, intuition, dry run, time/space
   complexity, and — most valuable — **what you learned**.

## Roadmap

Arrays → Strings → Linked Lists → Stacks/Queues → Hash Maps → Binary Search →
Sliding Window → Two Pointers → Prefix Sum → Sorting → Recursion →
Backtracking → Trees → BST → Heaps → Graphs → Tries → Dynamic Programming →
Greedy → Bit Manipulation → Segment Trees → Fenwick Tree → Union Find →
Geometry

## Publishing to GitHub Pages

Settings → Pages → deploy from the `main` branch, root folder. Every
`Topic/Problem/index.html` becomes a shareable, interactive URL like:

```
https://<username>.github.io/DSA-Visualized/Arrays/Two%20Sum/
```

No build step — it's plain HTML/CSS/JS.
