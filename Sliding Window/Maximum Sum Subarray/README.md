# Maximum Sum Subarray (size k)

Find the length-`k` contiguous block with the largest sum.

The naive approach re-sums every block from scratch: O(n·k). The sliding
window keeps a **running sum** and updates it in O(1) as it moves:

```
sum += a[entering] - a[leaving]
```

So the whole pass is O(n), O(1) extra space. Track the best sum (and where it
started) as the window slides.

This is the fixed-size window. The same idea with a *growing/shrinking* window
(move `right` to expand, `left` to shrink while a condition holds) solves
variable-size problems like "longest substring without repeats".

`solution.cpp` prints each window position with its running sum and best-so-far
to `steps.json`; the page replays it and mirrors the numbers in the side panel.
