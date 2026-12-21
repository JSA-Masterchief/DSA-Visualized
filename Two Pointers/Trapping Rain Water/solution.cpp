// Trapping Rain Water
// https://leetcode.com/problems/trapping-rain-water/
//
// Water above a bar is limited by the tallest wall on each side, whichever
// is shorter. Two pointers walk inwards tracking the best wall seen from
// each end; whichever side is shorter is the binding one, so its water can
// be settled immediately. O(n) time, O(1) space - no prefix arrays.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> h = {0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1};
    Trace T;

    int l = 0, r = (int)h.size() - 1, lMax = 0, rMax = 0, water = 0;
    while (l < r) {
        T.add(obj({{"action", str("setBounds")}, {"left", num(l)}, {"right", num(r)},
                   {"note", str("left wall best " + to_string(lMax) + ", right wall best " +
                                to_string(rMax) + ", trapped so far " + to_string(water))}}));
        if (h[l] < h[r]) {
            if (h[l] >= lMax) {
                lMax = h[l];
                T.add(obj({{"action", str("compare")}, {"indices", arrI(one(l))},
                           {"note", str("bar " + to_string(h[l]) + " is a new tallest wall on the left")}}));
            } else {
                water += lMax - h[l];
                T.add(obj({{"action", str("lock")}, {"indices", arrI(one(l))},
                           {"note", str("bar " + to_string(h[l]) + " sits under a wall of " +
                                        to_string(lMax) + " - traps " + to_string(lMax - h[l]) +
                                        " (total " + to_string(water) + ")")}}));
            }
            ++l;
        } else {
            if (h[r] >= rMax) {
                rMax = h[r];
                T.add(obj({{"action", str("compare")}, {"indices", arrI(one(r))},
                           {"note", str("bar " + to_string(h[r]) + " is a new tallest wall on the right")}}));
            } else {
                water += rMax - h[r];
                T.add(obj({{"action", str("lock")}, {"indices", arrI(one(r))},
                           {"note", str("bar " + to_string(h[r]) + " sits under a wall of " +
                                        to_string(rMax) + " - traps " + to_string(rMax - h[r]) +
                                        " (total " + to_string(water) + ")")}}));
            }
            --r;
        }
    }
    T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>())},
               {"note", str("total trapped water: " + to_string(water))}}));

    T.dump(cout, obj({{"array", arrI(h)}}), {{"water", num(water)}});
}
