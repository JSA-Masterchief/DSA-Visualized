// Remove Nth Node From End of List
// https://leetcode.com/problems/remove-nth-node-from-end-of-list/
//
// Send one pointer n steps ahead, then advance both together. When the
// leader falls off the end the trailer is sitting just before the node to
// remove - one pass, without ever counting the length.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> vals = {1, 2, 3, 4, 5};
    const int n = (int)vals.size(), N = 2;
    Trace T;

    vector<int> nxt(n);
    for (int i = 0; i < n; ++i) nxt[i] = (i + 1 < n) ? i + 1 : -1;

    auto frame = [&](int lead, int trail, const string& note) {
        T.add(obj({{"next", arrI(nxt)}, {"head", num(0)},
                   {"marks", marks({{"is-fast", one(lead)}, {"is-slow", one(trail)}})},
                   {"panels", obj({{"lead", lead >= 0 ? num(vals[lead]) : str("past the end")},
                                   {"trail", trail >= 0 ? num(vals[trail]) : str("before head")}})},
                   {"note", str(note)}}));
    };

    int lead = 0, trail = -1;   // -1 is the dummy node before the head
    frame(lead, trail, "remove the " + to_string(N) + "nd node from the end, in one pass");
    for (int k = 0; k < N; ++k) {
        lead = nxt[lead];
        frame(lead, trail, "move the lead pointer ahead - gap is now " + to_string(k + 1));
    }
    frame(lead, trail, "the gap is exactly " + to_string(N) + " - now move both together");
    while (lead != -1) {
        lead = nxt[lead];
        trail = (trail == -1) ? 0 : nxt[trail];
        frame(lead, trail, "step both - trail is at " + to_string(vals[trail]));
    }
    int victim = (trail == -1) ? 0 : nxt[trail];
    T.add(obj({{"next", arrI(nxt)}, {"head", num(0)},
               {"marks", marks({{"is-current", one(victim)}, {"is-slow", one(trail)}})},
               {"panels", obj({{"removing", num(vals[victim])}})},
               {"note", str("lead fell off the end, so the node after trail (" +
                            to_string(vals[victim]) + ") is the one to remove")}}));
    if (trail == -1) { /* removing the head */ }
    else nxt[trail] = nxt[victim];
    nxt[victim] = -1;
    T.add(obj({{"next", arrI(nxt)}, {"head", num(0)},
               {"marks", marks({{"is-prev", one(trail)}})},
               {"panels", obj({{"removed", num(vals[victim])}})},
               {"note", str("link routed past it - " + to_string(vals[victim]) + " is gone")}}));

    T.dump(cout, obj({{"vals", arrI(vals)}}), {{"n", num(N)}, {"removed", num(vals[victim])}});
}
