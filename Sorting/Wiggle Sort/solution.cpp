// Wiggle Sort
// https://leetcode.com/problems/wiggle-sort/
//
// Want a[0] <= a[1] >= a[2] <= a[3] ... A single pass fixes it: wherever the
// local rule is broken, swapping the pair repairs it, and that swap can
// never break the pair before it.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

void solve(vector<int>& a) {
    for (size_t i = 1; i < a.size(); ++i) {
        bool wantUp = (i % 2 == 1);
        if ((wantUp && a[i - 1] > a[i]) || (!wantUp && a[i - 1] < a[i])) swap(a[i - 1], a[i]);
    }
}

int main() {
    vector<int> a;
    int input[] = {3, 5, 2, 1, 6, 4, 7};
    for (int i = 0; i < 7; ++i) a.push_back(input[i]);
    vector<int> orig = a;

    T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>(0))},
               {"note", str("target shape: a0 <= a1 >= a2 <= a3 ... - odd indices are peaks")}}));
    for (size_t i = 1; i < a.size(); ++i) {
        bool wantUp = (i % 2 == 1);
        bool broken = (wantUp && a[i - 1] > a[i]) || (!wantUp && a[i - 1] < a[i]);
        T.add(obj({{"action", str("compare")}, {"indices", arrI(two((int)i - 1, (int)i))},
                   {"note", str("index " + to_string(i) + " should be a " +
                               (wantUp ? "peak" : "valley") + ": " + to_string(a[i - 1]) +
                               (wantUp ? " <= " : " >= ") + to_string(a[i]) + "? " +
                               (broken ? "no" : "yes"))}}));
        if (broken) {
            swap(a[i - 1], a[i]);
            T.add(obj({{"action", str("swap")}, {"indices", arrI(two((int)i - 1, (int)i))},
                       {"note", str("swap them - and this cannot break the pair to the left, because the value moving left is on the correct side of it already")}}));
        }
    }
    T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>(0))},
               {"note", str("the whole array now wiggles, in one pass and no sorting")}}));

    vector<int> chk = orig; solve(chk);
    cerr << "answer:"; for (size_t i = 0; i < chk.size(); ++i) cerr << " " << chk[i]; cerr << endl;
    T.dump(cout, obj({{"array", arrI(orig)}}));
    return 0;
}

/*
time:  O(n) - no sort needed
space: O(1)

notes to self:
the reason the greedy swap is safe: if a[i-1] has to move right, it is
because it is too big for a valley (or too small for a peak), and that makes
it exactly the value the previous comparison wanted on its other side.
*/
