// Linked List Cycle (Floyd's tortoise and hare)
// https://leetcode.com/problems/linked-list-cycle/
//
// Two pointers move at different speeds. If the list ends, the fast one
// falls off and there is no cycle. If there is a cycle, the fast pointer
// laps the slow one and they land on the same node - all in O(1) memory.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    // 0 -> 1 -> 2 -> 3 -> 4 -> 5 -> back to 2
    vector<int> nxt = {1, 2, 3, 4, 5, 2};
    const int n = (int)nxt.size();
    Trace T;

    int slow = 0, fast = 0, step = 0;
    bool cycle = false;
    auto frame = [&](const string& note) {
        T.add(obj({{"marks", marks({{"is-current", one(slow)}, {"is-target", one(fast)}})},
                   {"panels", obj({{"slow", num(slow)}, {"fast", num(fast)},
                                   {"moves", num(step)}})},
                   {"note", str(note)}}));
    };
    frame("both pointers start at the head");
    while (true) {
        if (nxt[fast] < 0 || nxt[nxt[fast]] < 0) { frame("fast reached the end - no cycle"); break; }
        slow = nxt[slow];
        fast = nxt[nxt[fast]];
        ++step;
        frame("slow moves 1 to node " + to_string(slow) + ", fast moves 2 to node " + to_string(fast));
        if (slow == fast) {
            cycle = true;
            T.add(obj({{"marks", marks({{"is-visited", one(slow)}})},
                       {"panels", obj({{"slow", num(slow)}, {"fast", num(fast)}, {"moves", num(step)}})},
                       {"note", str("they met at node " + to_string(slow) + " - there is a cycle")}}));
            break;
        }
    }

    // lay the nodes out in a ring so the back edge is actually visible
    vector<int> xs(n), ys(n);
    for (int i = 0; i < n; ++i) {
        if (i < 2) { xs[i] = 40 + i * 70; ys[i] = 110; }
        else {
            double ang = -3.14159 / 2 + (i - 2) * (2 * 3.14159 / (n - 2));
            xs[i] = (int)(255 + 70 * cos(ang));
            ys[i] = (int)(110 + 70 * sin(ang));
        }
    }
    vector<string> edges;
    for (int i = 0; i < n; ++i)
        if (nxt[i] >= 0) edges.push_back(arrI(two(i, nxt[i])));

    T.dump(cout, obj({{"n", num(n)}, {"width", num(400)}, {"height", num(220)},
                      {"x", arrI(xs)}, {"y", arrI(ys)}, {"edges", raw(edges)}}),
           {{"hasCycle", boolean(cycle)}});
}
