# Reverse Linked List

Reverse a singly linked list in one pass, in place. The iterative solution
keeps three pointers and flips one link at a time:

```cpp
ListNode* prev = nullptr;
while (curr) {
    ListNode* next = curr->next; // 1. save the rest of the list
    curr->next = prev;           // 2. flip this link backwards
    prev = curr;                 // 3. slide the window forward
    curr = next;
}
return prev; // new head
```

The order matters: you must save `next` **before** overwriting `curr->next`,
or you lose the rest of the list. When `curr` falls off the end, `prev` is the
new head.

- **Time:** O(n) — one pass.
- **Space:** O(1) — three pointers, no copy.

In the visualiser the nodes stay in place and the arrows turn around, which is
the mental model worth keeping. `solution.cpp` prints the pointer trace to
`steps.json`.
