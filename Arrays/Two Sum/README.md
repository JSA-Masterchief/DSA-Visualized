# Two Sum

**Link:** https://leetcode.com/problems/two-sum/
**Difficulty:** Easy
**Tags:** Array, Hash Map

---

## Problem

Given an array of integers `nums` and an integer `target`, return the indices
of the two numbers that add up to `target`. Assume exactly one solution
exists, and you can't use the same element twice.

```
nums = [2, 7, 11, 15], target = 9
→ [0, 1]   (2 + 7 = 9)
```

---

## Intuition

Brute force checks every pair: for each element, scan the rest of the array
for its complement. That's O(n²).

The trick: instead of searching forward for the complement, remember what
you've already seen. As you walk the array once, ask "have I already seen
`target - nums[i]`?" *before* storing the current element. If yes, you're
done. If no, store the current value and keep going.

This flips the direction of the search — from "look ahead" to "look back at
what I've recorded" — which is what turns it into a single O(n) pass.

---

## Dry Run

`nums = [2, 7, 11, 15]`, `target = 9`, map starts empty.

| i | nums[i] | complement (9 - nums[i]) | in map? | action |
|---|---------|---------------------------|---------|--------|
| 0 | 2       | 7                         | no      | store `2 → 0` |
| 1 | 7       | 2                         | **yes** (index 0) | return `[0, 1]` |

---

## Animation

Open `index.html` in a browser (or via GitHub Pages). It plays back exactly
these two steps: visiting index 0 and storing it, then visiting index 1 and
immediately finding its complement already in the map.

---

## C++ Solution

See `solution.cpp` — `solve()` is the plain version, `solveAndTrace()` is the
same logic instrumented to emit `steps.json`.

---

## Time Complexity

O(n) — single pass, O(1) average-case hash map operations.

## Space Complexity

O(n) — the map can hold up to n-1 entries before the pair is found.

---

## What I Learned

Checking the map *before* inserting the current element is what prevents
using the same index twice — if you inserted first, `nums[i]` could match
against itself when `target == 2 * nums[i]`.
