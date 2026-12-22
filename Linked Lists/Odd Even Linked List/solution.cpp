// Odd Even Linked List
// https://leetcode.com/problems/odd-even-linked-list/
//
// Build two chains at once - odd positions and even positions - out of the
// nodes already there, then join the tail of the odd chain to the head of
// the even one. Both are woven in a single pass.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static vector<int> vals, nxt;
static int head;

static string nameOf(int i) { return i >= 0 ? to_string(vals[i]) : string("null"); }

static void frame(int odd, int even, int evenHead, const vector<int>& hot, const string& note) {
    T.add(obj({{"next", arrI(nxt)}, {"head", num(head)},
               {"marks", marks({{"is-current", one(odd)},
                                {"is-next", one(even)},
                                {"is-prev", one(evenHead)}})},
               {"linkMarks", marks({{"is-active", hot}})},
               {"panels", obj({{"odd tail", str(nameOf(odd))},
                               {"even tail", str(nameOf(even))},
                               {"even head", str(nameOf(evenHead))}})},
               {"note", str(note)}}));
}

int main() {
    vals.clear();
    for (int v = 1; v <= 7; ++v) vals.push_back(v * 10);
    int n = (int)vals.size();
    nxt.assign(n, -1);
    for (int i = 0; i + 1 < n; ++i) nxt[i] = i + 1;
    head = 0;

    int odd = 0, even = nxt[0], evenHead = even;
    frame(odd, even, evenHead, vector<int>(),
          "weave two chains: positions 1,3,5... and positions 2,4,6...");
    while (even >= 0 && nxt[even] >= 0) {
        int nextOdd = nxt[even];
        nxt[odd] = nextOdd;
        frame(odd, even, evenHead, one(odd),
              nameOf(odd) + " skips over " + nameOf(even) + " to " + nameOf(nextOdd));
        odd = nextOdd;
        int nextEven = nxt[odd];
        nxt[even] = nextEven;
        frame(odd, even, evenHead, one(even),
              nameOf(even) + " skips over " + nameOf(odd) + " to " + nameOf(nextEven));
        even = nextEven;
    }
    nxt[odd] = evenHead;
    frame(odd, even, evenHead, one(odd),
          "join the odd chain's tail " + nameOf(odd) + " to the even chain's head " +
          nameOf(evenHead));
    frame(-1, -1, -1, vector<int>(), "odd positions first, even positions after, order preserved in each");

    vector<int> order; int c = head;
    while (c >= 0) { order.push_back(vals[c]); c = nxt[c]; }
    cerr << "answer:"; for (size_t i = 0; i < order.size(); ++i) cerr << " " << order[i]; cerr << endl;
    T.dump(cout, obj({{"vals", arrI(vals)}}));
    return 0;
}

/*
time:  O(n) - one pass
space: O(1)

notes to self:
this is about node positions, not node values. Also the even chain's head has
to be saved before the weaving starts, since nothing points at it afterwards.
*/
