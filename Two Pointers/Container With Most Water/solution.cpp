// Container With Most Water
// https://leetcode.com/problems/container-with-most-water/
//
// Start with the widest pair and walk inwards. Water is limited by the
// shorter wall, so moving the taller one in can only ever lose area -
// move the shorter one and nothing is missed. O(n) instead of O(n^2).
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> h = {1, 8, 6, 2, 5, 4, 8, 3, 7};
    Trace T;

    int l = 0, r = (int)h.size() - 1, best = 0, bl = 0, br = 0;
    while (l < r) {
        int area = (r - l) * min(h[l], h[r]);
        T.add(obj({{"action", str("setBounds")}, {"left", num(l)}, {"right", num(r)},
                   {"note", str("width " + to_string(r - l) + " x height " +
                                to_string(min(h[l], h[r])) + " = " + to_string(area))}}));
        if (area > best) {
            best = area; bl = l; br = r;
            T.add(obj({{"action", str("window")}, {"left", num(l)}, {"right", num(r)},
                       {"note", str("biggest so far: " + to_string(best))}}));
        }
        if (h[l] < h[r]) {
            T.add(obj({{"action", str("compare")}, {"indices", arrI(one(l))},
                       {"note", str("left wall " + to_string(h[l]) + " is shorter - move it in")}}));
            ++l;
        } else {
            T.add(obj({{"action", str("compare")}, {"indices", arrI(one(r))},
                       {"note", str("right wall " + to_string(h[r]) + " is shorter (or equal) - move it in")}}));
            --r;
        }
    }
    T.add(obj({{"action", str("window")}, {"left", num(bl)}, {"right", num(br)},
               {"note", str("most water is between walls " + to_string(bl) + " and " +
                            to_string(br) + ": " + to_string(best))}}));
    T.add(obj({{"action", str("lock")}, {"indices", arrI(two(bl, br))},
               {"note", str("answer: " + to_string(best))}}));

    T.dump(cout, obj({{"array", arrI(h)}}), {{"answer", num(best)}});
}
