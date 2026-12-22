// Palindrome Linked List
// https://leetcode.com/problems/palindrome-linked-list/
//
// Three phases in O(1) space: find the middle with slow/fast pointers,
// reverse the second half in place, then walk the two halves in step. The
// list is a palindrome exactly when every compared pair matches.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static vector<int> vals, nxt;
static int head;

static string nameOf(int i) { return i >= 0 ? to_string(vals[i]) : string("null"); }

static void frame(const vector<int>& cur, const vector<int>& slow, const vector<int>& fast,
                  const string& phase, const string& note) {
    T.add(obj({{"next", arrI(nxt)}, {"head", num(head)},
               {"marks", marks({{"is-current", cur}, {"is-slow", slow}, {"is-fast", fast}})},
               {"panels", obj({{"phase", str(phase)}})},
               {"note", str(note)}}));
}

int main() {
    vals.clear();
    vals.push_back(1); vals.push_back(2); vals.push_back(3);
    vals.push_back(3); vals.push_back(2); vals.push_back(1);
    int n = (int)vals.size();
    nxt.assign(n, -1);
    for (int i = 0; i + 1 < n; ++i) nxt[i] = i + 1;
    head = 0;

    // phase 1 - middle
    int slow = 0, fast = 0;
    frame(vector<int>(), one(slow), one(fast), "find the middle",
          "slow moves one node, fast moves two - fast hits the end at twice the speed");
    while (fast >= 0 && nxt[fast] >= 0) {
        slow = nxt[slow];
        fast = nxt[nxt[fast]];
        frame(vector<int>(), one(slow), one(fast), "find the middle",
              "slow at " + nameOf(slow) + ", fast at " + nameOf(fast));
    }
    frame(vector<int>(), one(slow), vector<int>(), "find the middle",
          "the second half starts at " + nameOf(slow));

    // phase 2 - reverse the second half
    int prev = -1, cur = slow;
    while (cur >= 0) {
        int t = nxt[cur];
        nxt[cur] = prev;
        frame(one(cur), one(prev), vector<int>(), "reverse the back half",
              "flip " + nameOf(cur) + " to point back at " + nameOf(prev));
        prev = cur; cur = t;
    }
    int back = prev;
    frame(one(back), vector<int>(), vector<int>(), "reverse the back half",
          "the back half now runs backwards from " + nameOf(back));

    // phase 3 - compare
    int p = head, q = back;
    bool ok = true;
    while (p >= 0 && q >= 0 && ok) {
        bool same = (vals[p] == vals[q]);
        frame(two(p, q), vector<int>(), vector<int>(), "compare",
              nameOf(p) + " vs " + nameOf(q) + (same ? " - match" : " - mismatch, not a palindrome"));
        if (!same) { ok = false; break; }
        p = nxt[p]; q = nxt[q];
        if (p == q || p < 0 || q < 0) break;
    }
    frame(vector<int>(), vector<int>(), vector<int>(), ok ? "palindrome" : "not a palindrome",
          ok ? "the halves mirrored all the way to the middle - true" : "a pair disagreed - false");

    cerr << "answer: " << (ok ? "true" : "false") << endl;
    T.dump(cout, obj({{"vals", arrI(vals)}}), {{"answer", boolean(ok)}});
    return 0;
}

/*
time:  O(n)
space: O(1) - the point of the exercise; copying into a vector would be O(n)

notes to self:
the two halves meet in the middle, so the comparison loop must stop when the
pointers touch, not when one runs off the end.
*/
