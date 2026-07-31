# Binary Search

link: https://leetcode.com/problems/binary-search/
difficulty: easy
tags: array, binary search

## the problem

sorted array, find the index of a target value. if it's not there, return -1.

```
nums = [1,3,7,8,12,15,19,22,27,31], target = 15
answer -> 5
```

## how I thought about it

the array's sorted, so I don't need to check every element. keep a left and
right boundary, look at the middle. if the middle is too small, the answer
(if it exists) has to be to the right, so throw away the entire left half.
if it's too big, throw away the right half. repeat until found or the
boundaries cross.

the annoying bug I've hit before: writing `mid = (left + right) / 2`. on a
big enough array that can overflow. `mid = left + (right - left) / 2` avoids
it and does the same thing.

## dry run

nums = [1,3,7,8,12,15,19,22,27,31], target = 15

| left | right | mid | nums[mid] | |
|---|---|---|---|---|
| 0 | 9 | 4 | 12 | too small, search right |
| 5 | 9 | 7 | 22 | too big, search left |
| 5 | 6 | 5 | 15 | found, return 5 |

## animation

`index.html` — L / M / R arrows walk across the array each step, and the
discarded half fades out.

## solution

`solution.cpp`. `solve()` is the normal version, `solveAndTrace()` prints
the steps that drive the animation.

## complexity

time: O(log n) — search space halves every step
space: O(1) — just three pointers

## takeaway

the whole thing works because the answer, if it exists, always stays inside
`[left, right]`. every step just shrinks that range without ever throwing
away a part that could still contain it.
