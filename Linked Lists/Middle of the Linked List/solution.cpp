// Middle of the Linked List
// https://leetcode.com/problems/middle-of-the-linked-list/
//
// Same two-speed trick as cycle detection, used for a different purpose:
// when the fast pointer reaches the end, the slow one is exactly halfway.
// One pass, and no need to count the length first.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> vals = {1, 2, 3, 4, 5, 6, 7};
    const int n = (int)vals.size();
    Trace T;

    vector<int> nxt(n);
    for (int i = 0; i < n; ++i) nxt[i] = (i + 1 < n) ? i + 1 : -1;

    int slow = 0, fast = 0;
    auto frame = [&](const string& note) {
        T.add(obj({{"next", arrI(nxt)}, {"head", num(0)},
                   {"marks", marks({{"is-slow", one(slow)}, {"is-fast", one(fast)}})},
                   {"panels", obj({{"slow", num(vals[slow])},
                                   {"fast", fast >= 0 ? num(vals[fast]) : str("null")}})},
                   {"note", str(note)}}));
    };
    frame("slow and fast both start at the head");
    while (fast != -1 && nxt[fast] != -1) {
        slow = nxt[slow];
        fast = nxt[nxt[fast]];
        frame("slow -> " + to_string(vals[slow]) + ", fast -> " +
              (fast == -1 ? string("null") : to_string(vals[fast])));
    }
    T.add(obj({{"next", arrI(nxt)}, {"head", num(0)},
               {"marks", marks({{"is-current", one(slow)}})},
               {"panels", obj({{"middle", num(vals[slow])}})},
               {"note", str("fast ran out, so slow is the middle: " + to_string(vals[slow]))}}));

    T.dump(cout, obj({{"vals", arrI(vals)}}), {{"middle", num(vals[slow])}});
}
