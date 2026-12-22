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
**242 problems across 24 topics.** Each links to its folder.

| Topic | # | Problems |
|---|---|---|
| **Arrays** | 28 | [Best Time to Buy and Sell Stock](Arrays/Best%20Time%20to%20Buy%20and%20Sell%20Stock/), [Binary Search](Arrays/Binary%20Search/), [Find All Numbers Disappeared in an Array](Arrays/Find%20All%20Numbers%20Disappeared%20in%20an%20Array/), [Find Minimum in Rotated Sorted Array](Arrays/Find%20Minimum%20in%20Rotated%20Sorted%20Array/), [Find Peak Element](Arrays/Find%20Peak%20Element/), [First Missing Positive](Arrays/First%20Missing%20Positive/), [Game of Life](Arrays/Game%20of%20Life/), [Insert Delete GetRandom O(1)](Arrays/Insert%20Delete%20GetRandom%20O(1)/), [Koko Eating Bananas](Arrays/Koko%20Eating%20Bananas/), [Majority Element](Arrays/Majority%20Element/), [Maximum Subarray](Arrays/Maximum%20Subarray/), [Merge Sorted Array](Arrays/Merge%20Sorted%20Array/), [Move Zeroes](Arrays/Move%20Zeroes/), [Next Permutation](Arrays/Next%20Permutation/), [Pascal's Triangle](Arrays/Pascal's%20Triangle/), [Plus One](Arrays/Plus%20One/), [Product of Array Except Self](Arrays/Product%20of%20Array%20Except%20Self/), [Remove Element](Arrays/Remove%20Element/), [Rotate Array](Arrays/Rotate%20Array/), [Rotate Image](Arrays/Rotate%20Image/), [Search a 2D Matrix](Arrays/Search%20a%202D%20Matrix/), [Search in Rotated Sorted Array](Arrays/Search%20in%20Rotated%20Sorted%20Array/), [Set Matrix Zeroes](Arrays/Set%20Matrix%20Zeroes/), [Spiral Matrix](Arrays/Spiral%20Matrix/), [Squares of a Sorted Array](Arrays/Squares%20of%20a%20Sorted%20Array/), [Summary Ranges](Arrays/Summary%20Ranges/), [Two Sum](Arrays/Two%20Sum/), [Valid Mountain Array](Arrays/Valid%20Mountain%20Array/) |
| **Strings** | 14 | [Add Binary](Strings/Add%20Binary/), [Find the Index of the First Occurrence](Strings/Find%20the%20Index%20of%20the%20First%20Occurrence/), [Group Shifted Strings](Strings/Group%20Shifted%20Strings/), [Is Subsequence](Strings/Is%20Subsequence/), [Longest Common Prefix](Strings/Longest%20Common%20Prefix/), [Longest Palindrome](Strings/Longest%20Palindrome/), [Longest Palindromic Substring](Strings/Longest%20Palindromic%20Substring/), [Palindromic Substrings](Strings/Palindromic%20Substrings/), [Reverse String](Strings/Reverse%20String/), [Reverse Words in a String](Strings/Reverse%20Words%20in%20a%20String/), [Roman to Integer](Strings/Roman%20to%20Integer/), [String Compression](Strings/String%20Compression/), [Valid Anagram](Strings/Valid%20Anagram/), [Zigzag Conversion](Strings/Zigzag%20Conversion/) |
| **Linked Lists** | 14 | [Add Two Numbers](Linked%20Lists/Add%20Two%20Numbers/), [Intersection of Two Linked Lists](Linked%20Lists/Intersection%20of%20Two%20Linked%20Lists/), [Linked List Cycle](Linked%20Lists/Linked%20List%20Cycle/), [Merge Two Sorted Lists](Linked%20Lists/Merge%20Two%20Sorted%20Lists/), [Middle of the Linked List](Linked%20Lists/Middle%20of%20the%20Linked%20List/), [Odd Even Linked List](Linked%20Lists/Odd%20Even%20Linked%20List/), [Palindrome Linked List](Linked%20Lists/Palindrome%20Linked%20List/), [Partition List](Linked%20Lists/Partition%20List/), [Remove Duplicates from Sorted List](Linked%20Lists/Remove%20Duplicates%20from%20Sorted%20List/), [Remove Nth Node From End](Linked%20Lists/Remove%20Nth%20Node%20From%20End/), [Reorder List](Linked%20Lists/Reorder%20List/), [Reverse Linked List](Linked%20Lists/Reverse%20Linked%20List/), [Rotate List](Linked%20Lists/Rotate%20List/), [Swap Nodes in Pairs](Linked%20Lists/Swap%20Nodes%20in%20Pairs/) |
| **Stacks** | 13 | [Asteroid Collision](Stacks/Asteroid%20Collision/), [Backspace String Compare](Stacks/Backspace%20String%20Compare/), [Basic Calculator II](Stacks/Basic%20Calculator%20II/), [Daily Temperatures](Stacks/Daily%20Temperatures/), [Decode String](Stacks/Decode%20String/), [Evaluate Reverse Polish Notation](Stacks/Evaluate%20Reverse%20Polish%20Notation/), [Largest Rectangle in Histogram](Stacks/Largest%20Rectangle%20in%20Histogram/), [Min Stack](Stacks/Min%20Stack/), [Next Greater Element](Stacks/Next%20Greater%20Element/), [Online Stock Span](Stacks/Online%20Stock%20Span/), [Remove K Digits](Stacks/Remove%20K%20Digits/), [Simplify Path](Stacks/Simplify%20Path/), [Valid Parentheses](Stacks/Valid%20Parentheses/) |
| **Queues** | 7 | [Design Circular Queue](Queues/Design%20Circular%20Queue/), [First Unique Character in a String](Queues/First%20Unique%20Character%20in%20a%20String/), [Implement Queue using Stacks](Queues/Implement%20Queue%20using%20Stacks/), [Moving Average from Data Stream](Queues/Moving%20Average%20from%20Data%20Stream/), [Number of Recent Calls](Queues/Number%20of%20Recent%20Calls/), [Sliding Window Maximum](Queues/Sliding%20Window%20Maximum/), [Task Scheduler](Queues/Task%20Scheduler/) |
| **Hash Maps** | 10 | [4Sum II](Hash%20Maps/4Sum%20II/), [Contains Duplicate](Hash%20Maps/Contains%20Duplicate/), [Group Anagrams](Hash%20Maps/Group%20Anagrams/), [Happy Number](Hash%20Maps/Happy%20Number/), [Isomorphic Strings](Hash%20Maps/Isomorphic%20Strings/), [LRU Cache](Hash%20Maps/LRU%20Cache/), [Longest Consecutive Sequence](Hash%20Maps/Longest%20Consecutive%20Sequence/), [Top K Frequent Elements](Hash%20Maps/Top%20K%20Frequent%20Elements/), [Valid Sudoku](Hash%20Maps/Valid%20Sudoku/), [Word Pattern](Hash%20Maps/Word%20Pattern/) |
| **Sliding Window** | 10 | [Find All Anagrams in a String](Sliding%20Window/Find%20All%20Anagrams%20in%20a%20String/), [Fruit Into Baskets](Sliding%20Window/Fruit%20Into%20Baskets/), [Longest Repeating Character Replacement](Sliding%20Window/Longest%20Repeating%20Character%20Replacement/), [Longest Substring Without Repeating Characters](Sliding%20Window/Longest%20Substring%20Without%20Repeating%20Characters/), [Longest Substring with At Most K Distinct](Sliding%20Window/Longest%20Substring%20with%20At%20Most%20K%20Distinct/), [Max Consecutive Ones III](Sliding%20Window/Max%20Consecutive%20Ones%20III/), [Maximum Sum Subarray](Sliding%20Window/Maximum%20Sum%20Subarray/), [Minimum Size Subarray Sum](Sliding%20Window/Minimum%20Size%20Subarray%20Sum/), [Minimum Window Substring](Sliding%20Window/Minimum%20Window%20Substring/), [Permutation in String](Sliding%20Window/Permutation%20in%20String/) |
| **Two Pointers** | 11 | [3Sum](Two%20Pointers/3Sum/), [3Sum Closest](Two%20Pointers/3Sum%20Closest/), [4Sum](Two%20Pointers/4Sum/), [Container With Most Water](Two%20Pointers/Container%20With%20Most%20Water/), [Partition Labels](Two%20Pointers/Partition%20Labels/), [Remove Duplicates from Sorted Array](Two%20Pointers/Remove%20Duplicates%20from%20Sorted%20Array/), [Remove Duplicates from Sorted Array II](Two%20Pointers/Remove%20Duplicates%20from%20Sorted%20Array%20II/), [Sort Array By Parity](Two%20Pointers/Sort%20Array%20By%20Parity/), [Trapping Rain Water](Two%20Pointers/Trapping%20Rain%20Water/), [Two Sum II](Two%20Pointers/Two%20Sum%20II/), [Valid Palindrome](Two%20Pointers/Valid%20Palindrome/) |
| **Prefix Sum** | 6 | [Contiguous Array](Prefix%20Sum/Contiguous%20Array/), [Find Pivot Index](Prefix%20Sum/Find%20Pivot%20Index/), [Maximum Size Subarray Sum Equals k](Prefix%20Sum/Maximum%20Size%20Subarray%20Sum%20Equals%20k/), [Range Sum Query 2D](Prefix%20Sum/Range%20Sum%20Query%202D/), [Range Sum Query Immutable](Prefix%20Sum/Range%20Sum%20Query%20Immutable/), [Subarray Sum Equals K](Prefix%20Sum/Subarray%20Sum%20Equals%20K/) |
| **Sorting** | 11 | [Bubble Sort](Sorting/Bubble%20Sort/), [Counting Sort](Sorting/Counting%20Sort/), [H-Index](Sorting/H-Index/), [Insertion Sort](Sorting/Insertion%20Sort/), [Largest Number](Sorting/Largest%20Number/), [Meeting Rooms II](Sorting/Meeting%20Rooms%20II/), [Merge Sort](Sorting/Merge%20Sort/), [Quick Sort](Sorting/Quick%20Sort/), [Selection Sort](Sorting/Selection%20Sort/), [Sort Colors](Sorting/Sort%20Colors/), [Wiggle Sort](Sorting/Wiggle%20Sort/) |
| **Recursion** | 6 | [Binary Tree Paths](Recursion/Binary%20Tree%20Paths/), [Fibonacci Call Tree](Recursion/Fibonacci%20Call%20Tree/), [K-th Symbol in Grammar](Recursion/K-th%20Symbol%20in%20Grammar/), [Letter Combinations of a Phone Number](Recursion/Letter%20Combinations%20of%20a%20Phone%20Number/), [Pow(x, n)](Recursion/Pow(x,%20n)/), [Tower of Hanoi](Recursion/Tower%20of%20Hanoi/) |
| **Backtracking** | 9 | [Combination Sum](Backtracking/Combination%20Sum/), [Combination Sum II](Backtracking/Combination%20Sum%20II/), [Generate Parentheses](Backtracking/Generate%20Parentheses/), [N-Queens](Backtracking/N-Queens/), [Palindrome Partitioning](Backtracking/Palindrome%20Partitioning/), [Permutations](Backtracking/Permutations/), [Subsets](Backtracking/Subsets/), [Sudoku Solver](Backtracking/Sudoku%20Solver/), [Word Search](Backtracking/Word%20Search/) |
| **Trees** | 13 | [Balanced Binary Tree](Trees/Balanced%20Binary%20Tree/), [Construct Binary Tree from Preorder and Inorder](Trees/Construct%20Binary%20Tree%20from%20Preorder%20and%20Inorder/), [Diameter of Binary Tree](Trees/Diameter%20of%20Binary%20Tree/), [Inorder Traversal](Trees/Inorder%20Traversal/), [Invert Binary Tree](Trees/Invert%20Binary%20Tree/), [Level Order Traversal](Trees/Level%20Order%20Traversal/), [Lowest Common Ancestor of a Binary Tree](Trees/Lowest%20Common%20Ancestor%20of%20a%20Binary%20Tree/), [Maximum Depth](Trees/Maximum%20Depth/), [Path Sum](Trees/Path%20Sum/), [Right Side View](Trees/Right%20Side%20View/), [Same Tree](Trees/Same%20Tree/), [Serialize and Deserialize Binary Tree](Trees/Serialize%20and%20Deserialize%20Binary%20Tree/), [Symmetric Tree](Trees/Symmetric%20Tree/) |
| **BST** | 8 | [Convert Sorted Array to BST](BST/Convert%20Sorted%20Array%20to%20BST/), [Delete Node in a BST](BST/Delete%20Node%20in%20a%20BST/), [Insert into a BST](BST/Insert%20into%20a%20BST/), [Kth Smallest Element](BST/Kth%20Smallest%20Element/), [Lowest Common Ancestor](BST/Lowest%20Common%20Ancestor/), [Range Sum of BST](BST/Range%20Sum%20of%20BST/), [Search in a BST](BST/Search%20in%20a%20BST/), [Validate BST](BST/Validate%20BST/) |
| **Heaps** | 7 | [Build Max Heap](Heaps/Build%20Max%20Heap/), [Find Median from Data Stream](Heaps/Find%20Median%20from%20Data%20Stream/), [Heap Sort](Heaps/Heap%20Sort/), [K Closest Points to Origin](Heaps/K%20Closest%20Points%20to%20Origin/), [Kth Largest Element](Heaps/Kth%20Largest%20Element/), [Merge K Sorted Lists](Heaps/Merge%20K%20Sorted%20Lists/), [Reorganize String](Heaps/Reorganize%20String/) |
| **Graphs** | 13 | [Bellman-Ford](Graphs/Bellman-Ford/), [Breadth-First Search](Graphs/Breadth-First%20Search/), [Clone Graph](Graphs/Clone%20Graph/), [Course Schedule](Graphs/Course%20Schedule/), [Depth-First Search](Graphs/Depth-First%20Search/), [Dijkstra Shortest Path](Graphs/Dijkstra%20Shortest%20Path/), [Flood Fill](Graphs/Flood%20Fill/), [Number of Islands](Graphs/Number%20of%20Islands/), [Pacific Atlantic Water Flow](Graphs/Pacific%20Atlantic%20Water%20Flow/), [Rotting Oranges](Graphs/Rotting%20Oranges/), [Surrounded Regions](Graphs/Surrounded%20Regions/), [Topological Sort](Graphs/Topological%20Sort/), [Word Ladder](Graphs/Word%20Ladder/) |
| **Tries** | 5 | [Autocomplete](Tries/Autocomplete/), [Design Add and Search Words](Tries/Design%20Add%20and%20Search%20Words/), [Insert and Search](Tries/Insert%20and%20Search/), [Longest Word in Dictionary](Tries/Longest%20Word%20in%20Dictionary/), [Word Search II](Tries/Word%20Search%20II/) |
| **Dynamic Programming** | 22 | [0-1 Knapsack](Dynamic%20Programming/0-1%20Knapsack/), [Best Time to Buy and Sell Stock II](Dynamic%20Programming/Best%20Time%20to%20Buy%20and%20Sell%20Stock%20II/), [Climbing Stairs](Dynamic%20Programming/Climbing%20Stairs/), [Coin Change](Dynamic%20Programming/Coin%20Change/), [Decode Ways](Dynamic%20Programming/Decode%20Ways/), [Edit Distance](Dynamic%20Programming/Edit%20Distance/), [House Robber](Dynamic%20Programming/House%20Robber/), [Jump Game II](Dynamic%20Programming/Jump%20Game%20II/), [Longest Common Subsequence](Dynamic%20Programming/Longest%20Common%20Subsequence/), [Longest Increasing Subsequence](Dynamic%20Programming/Longest%20Increasing%20Subsequence/), [Longest Palindromic Subsequence](Dynamic%20Programming/Longest%20Palindromic%20Subsequence/), [Longest Palindromic Substring DP](Dynamic%20Programming/Longest%20Palindromic%20Substring%20DP/), [Maximum Product Subarray](Dynamic%20Programming/Maximum%20Product%20Subarray/), [Min Cost Climbing Stairs](Dynamic%20Programming/Min%20Cost%20Climbing%20Stairs/), [Minimum Path Sum](Dynamic%20Programming/Minimum%20Path%20Sum/), [Partition Equal Subset Sum](Dynamic%20Programming/Partition%20Equal%20Subset%20Sum/), [Perfect Squares](Dynamic%20Programming/Perfect%20Squares/), [Target Sum](Dynamic%20Programming/Target%20Sum/), [Triangle](Dynamic%20Programming/Triangle/), [Unique Paths](Dynamic%20Programming/Unique%20Paths/), [Unique Paths II](Dynamic%20Programming/Unique%20Paths%20II/), [Word Break](Dynamic%20Programming/Word%20Break/) |
| **Greedy** | 10 | [Boats to Save People](Greedy/Boats%20to%20Save%20People/), [Candy](Greedy/Candy/), [Car Pooling](Greedy/Car%20Pooling/), [Gas Station](Greedy/Gas%20Station/), [Insert Interval](Greedy/Insert%20Interval/), [Jump Game](Greedy/Jump%20Game/), [Merge Intervals](Greedy/Merge%20Intervals/), [Minimum Number of Arrows](Greedy/Minimum%20Number%20of%20Arrows/), [Non-overlapping Intervals](Greedy/Non-overlapping%20Intervals/), [Queue Reconstruction by Height](Greedy/Queue%20Reconstruction%20by%20Height/) |
| **Bit Manipulation** | 8 | [Bitwise AND of Numbers Range](Bit%20Manipulation/Bitwise%20AND%20of%20Numbers%20Range/), [Counting Bits](Bit%20Manipulation/Counting%20Bits/), [Missing Number](Bit%20Manipulation/Missing%20Number/), [Number of 1 Bits](Bit%20Manipulation/Number%20of%201%20Bits/), [Power of Two](Bit%20Manipulation/Power%20of%20Two/), [Reverse Bits](Bit%20Manipulation/Reverse%20Bits/), [Single Number](Bit%20Manipulation/Single%20Number/), [Sum of Two Integers](Bit%20Manipulation/Sum%20of%20Two%20Integers/) |
| **Segment Trees** | 4 | [Lazy Propagation](Segment%20Trees/Lazy%20Propagation/), [Range Max Query](Segment%20Trees/Range%20Max%20Query/), [Range Minimum Query](Segment%20Trees/Range%20Minimum%20Query/), [Range Sum Query](Segment%20Trees/Range%20Sum%20Query/) |
| **Fenwick Tree** | 4 | [Count Inversions](Fenwick%20Tree/Count%20Inversions/), [Count of Smaller Numbers After Self](Fenwick%20Tree/Count%20of%20Smaller%20Numbers%20After%20Self/), [Prefix Sums](Fenwick%20Tree/Prefix%20Sums/), [Range Update Point Query](Fenwick%20Tree/Range%20Update%20Point%20Query/) |
| **Union Find** | 5 | [Accounts Merge](Union%20Find/Accounts%20Merge/), [Connected Components](Union%20Find/Connected%20Components/), [Number of Provinces](Union%20Find/Number%20of%20Provinces/), [Redundant Connection](Union%20Find/Redundant%20Connection/), [Satisfiability of Equality Equations](Union%20Find/Satisfiability%20of%20Equality%20Equations/) |
| **Geometry** | 4 | [Convex Hull](Geometry/Convex%20Hull/), [Line Segment Intersection](Geometry/Line%20Segment%20Intersection/), [Max Points on a Line](Geometry/Max%20Points%20on%20a%20Line/), [Polygon Area](Geometry/Polygon%20Area/) |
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
│   ├── build.py               ← compiles a solution and writes its steps.json
│   ├── gen_page.py            ← generates a problem page from specs/problems.json
│   ├── add_specs.py           ← merges a batch of specs into specs/problems.json
│   ├── gen_manifest.py        ← rebuilds the manifest by scanning the repo
│   ├── gen_readme.py          ← rebuilds the table above
│   ├── verify_traces.py       ← recompiles every solution, checks it matches steps.json
│   └── check_marks.py         ← every mark class a problem emits is styled for its renderer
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
2. Build it: `python tools/build.py "<Topic>/<Problem>"`. Nothing else may
   write `steps.json` — that is what keeps the picture tied to the code.
3. Add an entry to `specs/problems.json` (or a batch file plus
   `python tools/add_specs.py batch.json`), then:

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
bash tests/run-checks.sh      # renders every page, asserts on geometry
python tools/verify_traces.py # recompiles every solution, diffs against steps.json
python tools/check_marks.py   # every mark a problem emits is styled for its renderer
```

`run-checks.sh` takes a `FILTER` glob (`FILTER='./Arrays/*' bash tests/run-checks.sh`)
so a batch can be checked without sweeping all of them.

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

`check_marks.py` covers the blind spot the geometry check has: a mark class
with no matching CSS rule is silently ignored by the browser, so the page
renders as if the algorithm never noticed anything. It found sixteen of
those, including Dijkstra and Course Schedule highlighting their chosen
edges into the void.

## Stack

No build step and no framework. Plain HTML/CSS/JS, [anime.js](https://animejs.com/)
for easing, and C++17 for the solutions. Everything is static, so GitHub Pages
serves it as-is.
