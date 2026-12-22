// Reorder List
// https://leetcode.com/problems/reorder-list/
//
// L0 -> Ln -> L1 -> Ln-1 -> ... Three phases, all in place: split at the
// middle, reverse the back half, then zip the two halves together one node
// at a time.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static vector<int> vals, nxt;
static int head;

static string nameOf(int i) { return i >= 0 ? to_string(vals[i]) : string("null"); }

static void frame(const vector<int>& cur, const vector<int>& slow, const vector<int>& fast,
                  const vector<int>& hot, const string& phase, const string& note) {
    T.add(obj({{"next", arrI(nxt)}, {"head", num(head)},
               {"marks", marks({{"is-current", cur}, {"is-slow", slow}, {"is-fast", fast}})},
               {"linkMarks", marks({{"is-active", hot}})},
               {"panels", obj({{"phase", str(phase)}})},
               {"note", str(note)}}));
}

int main() {
    vals.clear();
    for (int v = 1; v <= 6; ++v) vals.push_back(v);
    int n = (int)vals.size();
    nxt.assign(n, -1);
    for (int i = 0; i + 1 < n; ++i) nxt[i] = i + 1;
    head = 0;

    // 1. middle
    int slow = 0, fast = 0;
    frame(vector<int>(), one(slow), one(fast), vector<int>(), "split",
          "slow and fast pointers find where to cut the list in two");
    while (nxt[fast] >= 0 && nxt[nxt[fast]] >= 0) {
        slow = nxt[slow];
        fast = nxt[nxt[fast]];
        frame(vector<int>(), one(slow), one(fast), vector<int>(), "split",
              "slow at " + nameOf(slow) + ", fast at " + nameOf(fast));
    }
    int second = nxt[slow];
    nxt[slow] = -1;
    frame(vector<int>(), one(slow), one(second), one(slow), "split",
          "cut after " + nameOf(slow) + " - the back half starts at " + nameOf(second));

    // 2. reverse the back half
    int prev = -1, cur = second;
    while (cur >= 0) {
        int t = nxt[cur];
        nxt[cur] = prev;
        frame(one(cur), vector<int>(), vector<int>(), one(cur), "reverse back half",
              "flip " + nameOf(cur) + " to point at " + nameOf(prev));
        prev = cur; cur = t;
    }
    int back = prev;
    frame(one(back), vector<int>(), vector<int>(), vector<int>(), "reverse back half",
          "back half now runs " + nameOf(back) + " first");

    // 3. zip
    int p = head, q = back;
    while (q >= 0) {
        int pn = nxt[p], qn = nxt[q];
        nxt[p] = q;
        frame(two(p, q), vector<int>(), vector<int>(), one(p), "zip",
              nameOf(p) + " -> " + nameOf(q) + " (front node, then back node)");
        if (pn < 0) break;
        nxt[q] = pn;
        frame(two(p, q), vector<int>(), vector<int>(), one(q), "zip",
              nameOf(q) + " -> " + nameOf(pn) + " (back to the front half)");
        p = pn; q = qn;
    }
    frame(vector<int>(), vector<int>(), vector<int>(), vector<int>(), "done",
          "the halves are interleaved: first, last, second, second-last ...");

    vector<int> order; int c = head; int guard = 0;
    while (c >= 0 && guard++ < 100) { order.push_back(vals[c]); c = nxt[c]; }
    cerr << "answer:"; for (size_t i = 0; i < order.size(); ++i) cerr << " " << order[i]; cerr << endl;
    T.dump(cout, obj({{"vals", arrI(vals)}}));
    return 0;
}

/*
time:  O(n)
space: O(1)

notes to self:
the cut (slow->next = null) has to happen, or the zip walks into the half it
has already consumed and loops forever.
*/
