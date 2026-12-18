# Breadth-First Search (BFS)

Explore a graph one "ring" at a time, outward from a source node. A FIFO queue
does the bookkeeping:

1. Enqueue the source and mark it seen.
2. While the queue isn't empty: dequeue `u`, visit it, and enqueue every
   neighbour not yet seen (marking them seen as you enqueue).

Because the queue returns nodes in the order they were discovered, BFS visits
all nodes at distance 1 before any at distance 2, and so on — which is why it
finds **shortest paths in an unweighted graph**.

- **Time:** O(V + E) — every node and edge examined once.
- **Space:** O(V) — the queue and the seen-set.

Key detail: mark a node seen when you **enqueue** it, not when you dequeue it,
or it can land in the queue twice.

`solution.cpp` prints a queue/visited snapshot per visited node to `steps.json`;
the page draws the graph and replays the traversal.
