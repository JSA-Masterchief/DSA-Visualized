# Bubble Sort

Repeatedly step through the array, comparing adjacent pairs and swapping any
that are out of order. After each full pass the largest remaining element has
"bubbled" to its final position at the end, so the sorted region grows by one
from the right each pass.

- **Time:** O(n²) — n passes, up to n comparisons each.
- **Space:** O(1) — sorts in place.
- **Stable:** yes (equal elements keep their relative order).
- **Early exit:** if a whole pass makes no swaps, the array is already sorted.

Nobody uses bubble sort in production, but it is the clearest possible first
answer to "what does sorting actually do?" — which is why it lives here.

`solution.cpp` solves it and prints the exact compare/swap/lock trace as
`steps.json`; the page just replays that, so the animation can never disagree
with the code.
