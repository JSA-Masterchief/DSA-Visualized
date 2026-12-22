// Intersection of Two Linked Lists
// https://leetcode.com/problems/intersection-of-two-linked-lists/
//
// Two walkers, each switching to the other list when it runs out. Both end
// up having walked lenA + lenB nodes, so they arrive at the junction at the
// same moment - no lengths measured, no extra memory.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int main() {
    // A: 4 -> 1 -> [8 -> 4 -> 5]        (shared tail in brackets)
    // B: 5 -> 6 -> 1 -> [8 -> 4 -> 5]
    vector<int> vals;
    vals.push_back(4); vals.push_back(1);                       // 0,1  A head
    vals.push_back(5); vals.push_back(6); vals.push_back(1);    // 2,3,4 B head
    vals.push_back(8); vals.push_back(4); vals.push_back(5);    // 5,6,7 shared
    int headA = 0, headB = 2, junction = 5;
    int n = (int)vals.size();

    vector<int> nxt(n, -1);
    nxt[0] = 1; nxt[1] = 5;
    nxt[2] = 3; nxt[3] = 4; nxt[4] = 5;
    nxt[5] = 6; nxt[6] = 7;

    auto nameOf = [&](int i) { return i >= 0 ? to_string(vals[i]) : string("null"); };
    int switches = 0;
    auto frame = [&](int pa, int pb, const string& note) {
        T.add(obj({{"next", arrI(nxt)}, {"head", num(headA)},
                   {"marks", marks({{"is-slow", one(pa)}, {"is-fast", one(pb)}})},
                   {"panels", obj({{"walker A", str(nameOf(pa))},
                                   {"walker B", str(nameOf(pb))},
                                   {"list swaps", num(switches)}})},
                   {"note", str(note)}}));
    };

    frame(headA, headB,
          "A has 2 private nodes, B has 3, and they share a 3-node tail - but neither walker knows that");
    int pa = headA, pb = headB;
    while (pa != pb) {
        int na = (pa < 0) ? headB : nxt[pa];
        int nb = (pb < 0) ? headA : nxt[pb];
        string note;
        if (pa >= 0 && nxt[pa] < 0) { note = "A's walker hit the end - send it to B's head"; ++switches; }
        else if (pb >= 0 && nxt[pb] < 0) { note = "B's walker hit the end - send it to A's head"; ++switches; }
        else note = "both walkers step forward";
        pa = na; pb = nb;
        frame(pa, pb, note + " (A at " + nameOf(pa) + ", B at " + nameOf(pb) + ")");
    }
    frame(pa, pb, pa >= 0
          ? "both walkers are on the same node - the lists join at " + nameOf(pa)
          : "both reached null together - the lists never intersect");

    cerr << "answer: node index " << pa << " (expected " << junction << ")" << endl;
    T.dump(cout, obj({{"vals", arrI(vals)}}), {{"answer", num(pa)}});
    return 0;
}

/*
time:  O(m + n)
space: O(1)

notes to self:
each walker covers exactly lenA + lenB nodes before the lists are exhausted,
so if there is no intersection they both land on null at the same step and
the loop still terminates.
*/
