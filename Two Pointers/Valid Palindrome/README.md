# Valid Palindrome

A string is a palindrome if it reads the same forwards and backwards. The
two-pointer check avoids building a reversed copy:

1. Put `l` at the start and `r` at the end.
2. If `s[l] != s[r]`, it is **not** a palindrome — stop.
3. Otherwise step `l` right and `r` left, and repeat while `l < r`.
4. If the pointers meet or cross, every mirrored pair matched → palindrome.

- **Time:** O(n) — each character is looked at once.
- **Space:** O(1) — just two indices.

The real version also skips non-alphanumerics and lowercases as it goes; this
demo uses a clean lowercase string to keep the picture about the pointers.

`solution.cpp` prints the compare trace to `steps.json`, which the page replays.
