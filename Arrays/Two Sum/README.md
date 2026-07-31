# Two Sum

link: https://leetcode.com/problems/two-sum/
difficulty: easy
tags: array, hash map

## the problem

given an array and a target, return the indices of the two numbers that add
up to it. only one valid answer, can't reuse the same element twice.

```
nums = [2, 7, 11, 15], target = 9
answer -> [0, 1]   (2 + 7 = 9)
```

## how I thought about it

brute force is check every pair, O(n^2), obviously works but slow.

the thing that clicked for me: instead of asking "what number do I need to
find later", flip it to "have I already seen the number I need". so as I
walk the array once, before I even store the current number, I check if its
complement is already in the map. if it is, done. if not, store the current
number and move on.

that "check before insert" order matters — if I inserted first, `nums[i]`
could accidentally match itself when target is exactly double the value.

## dry run

nums = [2, 7, 11, 15], target = 9

| i | nums[i] | need (9 - nums[i]) | in map? | |
|---|---|---|---|---|
| 0 | 2 | 7 | no | store 2 -> 0 |
| 1 | 7 | 2 | yes, at index 0 | return [0, 1] |

## animation

`index.html` — plays exactly the two steps above. small hash map panel on
the side shows what's currently stored.

## solution

`solution.cpp`. `solve()` is the actual answer, `solveAndTrace()` is the
same thing but prints out steps for the animation.

## complexity

time: O(n) — one pass, hash map ops are O(1) average
space: O(n) — map can hold up to n-1 entries right before it finds the pair

## takeaway

this is basically the pattern for a bunch of "find a pair/pattern in one
pass" problems — trade a second loop for O(n) extra memory by remembering
what you've seen.
