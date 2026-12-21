# DSA Visualized

Doing DSA daily and actually keeping track of it this time. One problem at a
time, a real C++ solution, and instead of just a solved LeetCode problem I
generate an animation of the logic so I (and hopefully other people) can see
what the algorithm is doing instead of only reading code.

**Live site:** https://jsa-masterchief.github.io/DSA-Visualized/

**74 problems across all 24 topics.**

## The one rule: the C++ prints the animation

Every solution is a real program that *prints its own animation trace* to
`steps.json`. The page only replays that trace — it never re-implements the
algorithm in JavaScript. So the picture cannot drift away from the code: if
the C++ is wrong, the animation is visibly wrong too.

```bash
cd "Trees/Inorder Traversal"
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

Each frame is **full state**, not a delta — a linked-list frame carries every
node's `next` pointer, a heap frame carries the whole array. That is what
makes step-back and scrubbing exact replays rather than guesses.

### Solved so far

<!-- problems:start -->
**112 problems across 24 topics.** Each links to its folder.

| Topic | # | Problems |
|---|---|---|
| **Arrays** | 14 | [Best Time to Buy and Sell Stock](Arrays/Best%20Time%20to%20Buy%20and%20Sell%20Stock/), [Binary Search](Arrays/Binary%20Search/), [Find Minimum in Rotated Sorted Array](Arrays/Find%20Minimum%20in%20Rotated%20Sorted%20Array/), [Koko Eating Bananas](Arrays/Koko%20Eating%20Bananas/), [Majority Element](Arrays/Majority%20Element/), [Maximum Subarray](Arrays/Maximum%20Subarray/), [Merge Sorted Array](Arrays/Merge%20Sorted%20Array/), [Product of Array Except Self](Arrays/Product%20of%20Array%20Except%20Self/), [Rotate Array](Arrays/Rotate%20Array/), [Search a 2D Matrix](Arrays/Search%20a%202D%20Matrix/), [Search in Rotated Sorted Array](Arrays/Search%20in%20Rotated%20Sorted%20Array/), [Set Matrix Zeroes](Arrays/Set%20Matrix%20Zeroes/), [Spiral Matrix](Arrays/Spiral%20Matrix/), [Two Sum](Arrays/Two%20Sum/) |
| **Strings** | 3 | [Longest Palindromic Substring](Strings/Longest%20Palindromic%20Substring/), [Reverse String](Strings/Reverse%20String/), [Valid Anagram](Strings/Valid%20Anagram/) |
| **Linked Lists** | 5 | [Linked List Cycle](Linked%20Lists/Linked%20List%20Cycle/), [Merge Two Sorted Lists](Linked%20Lists/Merge%20Two%20Sorted%20Lists/), [Middle of the Linked List](Linked%20Lists/Middle%20of%20the%20Linked%20List/), [Remove Nth Node From End](Linked%20Lists/Remove%20Nth%20Node%20From%20End/), [Reverse Linked List](Linked%20Lists/Reverse%20Linked%20List/) |
| **Stacks** | 5 | [Daily Temperatures](Stacks/Daily%20Temperatures/), [Evaluate Reverse Polish Notation](Stacks/Evaluate%20Reverse%20Polish%20Notation/), [Largest Rectangle in Histogram](Stacks/Largest%20Rectangle%20in%20Histogram/), [Min Stack](Stacks/Min%20Stack/), [Valid Parentheses](Stacks/Valid%20Parentheses/) |
| **Queues** | 2 | [Implement Queue using Stacks](Queues/Implement%20Queue%20using%20Stacks/), [Sliding Window Maximum](Queues/Sliding%20Window%20Maximum/) |
| **Hash Maps** | 4 | [Contains Duplicate](Hash%20Maps/Contains%20Duplicate/), [Group Anagrams](Hash%20Maps/Group%20Anagrams/), [Longest Consecutive Sequence](Hash%20Maps/Longest%20Consecutive%20Sequence/), [Top K Frequent Elements](Hash%20Maps/Top%20K%20Frequent%20Elements/) |
| **Sliding Window** | 5 | [Longest Repeating Character Replacement](Sliding%20Window/Longest%20Repeating%20Character%20Replacement/), [Longest Substring Without Repeating Characters](Sliding%20Window/Longest%20Substring%20Without%20Repeating%20Characters/), [Maximum Sum Subarray](Sliding%20Window/Maximum%20Sum%20Subarray/), [Minimum Size Subarray Sum](Sliding%20Window/Minimum%20Size%20Subarray%20Sum/), [Permutation in String](Sliding%20Window/Permutation%20in%20String/) |
| **Two Pointers** | 6 | [3Sum](Two%20Pointers/3Sum/), [Container With Most Water](Two%20Pointers/Container%20With%20Most%20Water/), [Remove Duplicates from Sorted Array](Two%20Pointers/Remove%20Duplicates%20from%20Sorted%20Array/), [Trapping Rain Water](Two%20Pointers/Trapping%20Rain%20Water/), [Two Sum II](Two%20Pointers/Two%20Sum%20II/), [Valid Palindrome](Two%20Pointers/Valid%20Palindrome/) |
| **Prefix Sum** | 2 | [Find Pivot Index](Prefix%20Sum/Find%20Pivot%20Index/), [Subarray Sum Equals K](Prefix%20Sum/Subarray%20Sum%20Equals%20K/) |
| **Sorting** | 6 | [Bubble Sort](Sorting/Bubble%20Sort/), [Insertion Sort](Sorting/Insertion%20Sort/), [Merge Sort](Sorting/Merge%20Sort/), [Quick Sort](Sorting/Quick%20Sort/), [Selection Sort](Sorting/Selection%20Sort/), [Sort Colors](Sorting/Sort%20Colors/) |
| **Recursion** | 2 | [Fibonacci Call Tree](Recursion/Fibonacci%20Call%20Tree/), [Tower of Hanoi](Recursion/Tower%20of%20Hanoi/) |
| **Backtracking** | 6 | [Combination Sum](Backtracking/Combination%20Sum/), [Generate Parentheses](Backtracking/Generate%20Parentheses/), [N-Queens](Backtracking/N-Queens/), [Permutations](Backtracking/Permutations/), [Subsets](Backtracking/Subsets/), [Word Search](Backtracking/Word%20Search/) |
| **Trees** | 7 | [Balanced Binary Tree](Trees/Balanced%20Binary%20Tree/), [Diameter of Binary Tree](Trees/Diameter%20of%20Binary%20Tree/), [Inorder Traversal](Trees/Inorder%20Traversal/), [Invert Binary Tree](Trees/Invert%20Binary%20Tree/), [Level Order Traversal](Trees/Level%20Order%20Traversal/), [Maximum Depth](Trees/Maximum%20Depth/), [Right Side View](Trees/Right%20Side%20View/) |
| **BST** | 4 | [Kth Smallest Element](BST/Kth%20Smallest%20Element/), [Lowest Common Ancestor](BST/Lowest%20Common%20Ancestor/), [Search in a BST](BST/Search%20in%20a%20BST/), [Validate BST](BST/Validate%20BST/) |
| **Heaps** | 3 | [Build Max Heap](Heaps/Build%20Max%20Heap/), [Heap Sort](Heaps/Heap%20Sort/), [Kth Largest Element](Heaps/Kth%20Largest%20Element/) |
| **Graphs** | 7 | [Breadth-First Search](Graphs/Breadth-First%20Search/), [Clone Graph](Graphs/Clone%20Graph/), [Course Schedule](Graphs/Course%20Schedule/), [Depth-First Search](Graphs/Depth-First%20Search/), [Dijkstra Shortest Path](Graphs/Dijkstra%20Shortest%20Path/), [Number of Islands](Graphs/Number%20of%20Islands/), [Rotting Oranges](Graphs/Rotting%20Oranges/) |
| **Tries** | 2 | [Autocomplete](Tries/Autocomplete/), [Insert and Search](Tries/Insert%20and%20Search/) |
| **Dynamic Programming** | 12 | [0-1 Knapsack](Dynamic%20Programming/0-1%20Knapsack/), [Climbing Stairs](Dynamic%20Programming/Climbing%20Stairs/), [Coin Change](Dynamic%20Programming/Coin%20Change/), [Edit Distance](Dynamic%20Programming/Edit%20Distance/), [House Robber](Dynamic%20Programming/House%20Robber/), [Longest Common Subsequence](Dynamic%20Programming/Longest%20Common%20Subsequence/), [Longest Increasing Subsequence](Dynamic%20Programming/Longest%20Increasing%20Subsequence/), [Maximum Product Subarray](Dynamic%20Programming/Maximum%20Product%20Subarray/), [Min Cost Climbing Stairs](Dynamic%20Programming/Min%20Cost%20Climbing%20Stairs/), [Partition Equal Subset Sum](Dynamic%20Programming/Partition%20Equal%20Subset%20Sum/), [Unique Paths](Dynamic%20Programming/Unique%20Paths/), [Word Break](Dynamic%20Programming/Word%20Break/) |
| **Greedy** | 5 | [Gas Station](Greedy/Gas%20Station/), [Insert Interval](Greedy/Insert%20Interval/), [Jump Game](Greedy/Jump%20Game/), [Merge Intervals](Greedy/Merge%20Intervals/), [Non-overlapping Intervals](Greedy/Non-overlapping%20Intervals/) |
| **Bit Manipulation** | 4 | [Counting Bits](Bit%20Manipulation/Counting%20Bits/), [Number of 1 Bits](Bit%20Manipulation/Number%20of%201%20Bits/), [Reverse Bits](Bit%20Manipulation/Reverse%20Bits/), [Single Number](Bit%20Manipulation/Single%20Number/) |
| **Segment Trees** | 2 | [Range Minimum Query](Segment%20Trees/Range%20Minimum%20Query/), [Range Sum Query](Segment%20Trees/Range%20Sum%20Query/) |
| **Fenwick Tree** | 2 | [Count Inversions](Fenwick%20Tree/Count%20Inversions/), [Prefix Sums](Fenwick%20Tree/Prefix%20Sums/) |
| **Union Find** | 2 | [Connected Components](Union%20Find/Connected%20Components/), [Redundant Connection](Union%20Find/Redundant%20Connection/) |
| **Geometry** | 2 | [Convex Hull](Geometry/Convex%20Hull/), [Polygon Area](Geometry/Polygon%20Area/) |
<!-- problems:end -->

## How it's organized

By topic, not by difficulty or platform, since that's how I actually revise
before interviews.

```
DSA-Visualized/
├── index.html                 ← home, pick a topic
├── assets/
│   ├── manifest.json          ← generated by tools/gen_manifest.py
│   └── site.css / site.js     ← home + topic listing pages, topic glyphs
├── engine/
│   ├── animation-engine.js    ← step sequencer + array renderer
│   ├── renderers.js           ← list / stack / tree / graph / table / bits / points / intervals
│   └── engine.css             ← one stylesheet for every problem page
├── tools/
│   ├── trace.hpp              ← the JSON writer the C++ solutions share
│   ├── gen_page.py            ← generates a problem page from specs/problems.json
│   ├── gen_manifest.py        ← rebuilds the manifest by scanning the repo
│   ├── gen_readme.py          ← rebuilds the table above
│   └── verify_traces.py       ← recompiles every solution, checks it matches steps.json
├── tests/
│   ├── geometry-check.html    ← headless assertions (see below)
│   └── run-checks.sh          ← runs them over every page
└── <Topic>/<Problem>/
    ├── solution.cpp           ← the algorithm + the trace printer
    ├── steps.json             ← frames, produced by solution.cpp
    ├── index.html             ← generated page
    └── README.md              ← the idea and the complexity
```

## Adding a problem

1. Write `solution.cpp` so it prints `{ "init": ..., "steps": [...] }`.
   `tools/trace.hpp` has the small JSON writer the solutions share.
2. Run it: `g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json`.
3. Add an entry to `specs/problems.json`, then:

```bash
python tools/gen_page.py specs/problems.json   # writes index.html + README.md
python tools/gen_manifest.py                   # re-scans and updates the manifest
python tools/gen_readme.py                     # rebuilds the table above
```

Pages are generated rather than hand-written because hand-written ones drifted
apart and each copy grew its own bugs.

## Testing

The visualisations are checked by rendering them in headless Chrome and
asserting on real geometry, not by eyeballing:

```bash
python -m http.server 8777 &
bash tests/run-checks.sh      # renders all 74 pages, asserts on geometry
python tools/verify_traces.py # recompiles all 74 solutions, diffs against steps.json
```

For every page it steps through all frames, then steps back and resets, and
asserts that each pointer arrow lines up with the centre of the box it names,
that no stale pointer rows are left behind, and that nothing overflows the
stage. It runs with reduced motion forced so transitions settle instantly.

This caught the bugs that prompted the rewrite: arrows positioned in the wrong
coordinate space (`offsetLeft` is relative to `<body>`, the arrows live inside
`.pointer-row`), ghost pointer rows piling up on every reset, and — the big
one — handlers that `await`ed an animation promise, so a throttled
`requestAnimationFrame` froze the whole visualisation mid-step. State is now
applied synchronously and animation is decoration on top.

## Stack

No build step and no framework. Plain HTML/CSS/JS, [anime.js](https://animejs.com/)
for easing, and C++17 for the solutions. Everything is static, so GitHub Pages
serves it as-is.
