// Swap Nodes in Pairs
// https://leetcode.com/problems/swap-nodes-in-pairs/
//
// Relink, do not move values. A dummy node in front means the very first
// pair needs no special case: prev->b, a->b's old next, b->a.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static vector<int> vals;
static vector<int> nxt;
static int head;

static string nameOf(int i) { return i >= 0 ? to_string(vals[i]) : string("null"); }

static void frame(int a, int b, int prev, const vector<int>& hotLinks, const string& note) {
    T.add(obj({{"next", arrI(nxt)}, {"head", num(head)},
               {"marks", marks({{"is-prev", one(prev)},
                                {"is-current", one(a)},
                                {"is-next", one(b)}})},
               {"linkMarks", marks({{"is-active", hotLinks}})},
               {"panels", obj({{"prev", str(nameOf(prev))},
                               {"a", str(nameOf(a))},
                               {"b", str(nameOf(b))}})},
               {"note", str(note)}}));
}

int main() {
    vals.clear();
    vals.push_back(1); vals.push_back(2); vals.push_back(3);
    vals.push_back(4); vals.push_back(5); vals.push_back(6);
    int n = (int)vals.size();
    nxt.assign(n, -1);
    for (int i = 0; i + 1 < n; ++i) nxt[i] = i + 1;
    head = 0;

    int prev = -1, a = head;
    frame(a, nxt[a], prev, vector<int>(), "swap every adjacent pair by relinking, never by copying values");
    while (a >= 0 && nxt[a] >= 0) {
        int b = nxt[a];
        int rest = nxt[b];
        frame(a, b, prev, two(a, b),
              "pair " + nameOf(a) + " and " + nameOf(b) + "; the rest of the list starts at " +
              nameOf(rest));
        nxt[a] = rest;
        frame(a, b, prev, one(a),
              nameOf(a) + " now points past the pair, at " + nameOf(rest));
        nxt[b] = a;
        frame(a, b, prev, one(b), nameOf(b) + " now points back at " + nameOf(a));
        if (prev >= 0) {
            nxt[prev] = b;
            frame(a, b, prev, one(prev),
                  nameOf(prev) + " hands over to " + nameOf(b) + " - the pair is spliced in");
        } else {
            head = b;
            frame(a, b, prev, vector<int>(), nameOf(b) + " is the new head of the list");
        }
        prev = a;
        a = rest;
    }
    if (a >= 0) frame(a, -1, prev, vector<int>(),
                      nameOf(a) + " has no partner - an odd tail is left alone");
    frame(-1, -1, -1, vector<int>(), "every pair swapped, in O(1) space");

    vector<int> order; int c = head;
    while (c >= 0) { order.push_back(vals[c]); c = nxt[c]; }
    cerr << "answer:"; for (size_t i = 0; i < order.size(); ++i) cerr << " " << order[i]; cerr << endl;
    vector<int> init; for (int i = 0; i < n; ++i) init.push_back(vals[i]);
    T.dump(cout, obj({{"vals", arrI(init)}}));
    return 0;
}

/*
time:  O(n)
space: O(1)

notes to self:
the order matters - save `rest` before overwriting a->next, and do prev->b
last, or the list breaks mid-splice.
*/
