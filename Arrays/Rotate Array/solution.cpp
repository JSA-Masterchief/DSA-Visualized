// Rotate Array
// https://leetcode.com/problems/rotate-array/
//
// Rotating by k with no extra array: reverse the whole thing, then reverse
// the first k and the rest separately. The double reversal puts every
// element exactly where a rotation would.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static vector<int> a;
static Trace T;

static void reverseRange(int l, int r, const string& what) {
    T.add(obj({{"action", str("window")}, {"left", num(l)}, {"right", num(r)},
               {"note", str("reverse " + what + " - indices " + to_string(l) + ".." + to_string(r))}}));
    while (l < r) {
        swap(a[l], a[r]);
        T.add(obj({{"action", str("swap")}, {"indices", arrI(two(l, r))},
                   {"note", str("swap positions " + to_string(l) + " and " + to_string(r))}}));
        ++l; --r;
    }
}

int main() {
    int init[] = {1, 2, 3, 4, 5, 6, 7};
    for (int i = 0; i < 7; ++i) a.push_back(init[i]);
    vector<int> original = a;
    const int n = (int)a.size(), k = 3;

    T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>())},
               {"note", str("rotate right by " + to_string(k) + " using three reversals, no extra array")}}));
    reverseRange(0, n - 1, "the whole array");
    reverseRange(0, k - 1, "the first " + to_string(k));
    reverseRange(k, n - 1, "the remaining " + to_string(n - k));
    T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>())},
               {"note", str("rotated in place - O(n) time, O(1) space")}}));

    T.dump(cout, obj({{"array", arrI(original)}}), {{"k", num(k)}, {"rotated", arrI(a)}});
}
