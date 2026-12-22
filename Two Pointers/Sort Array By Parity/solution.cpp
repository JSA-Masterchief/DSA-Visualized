// Sort Array By Parity
// https://leetcode.com/problems/sort-array-by-parity/
//
// A left pointer looking for an odd value and a right pointer looking for an
// even one; when both have found what they are looking for, swap. One pass,
// no extra array - the same partition step quicksort uses.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

void solve(vector<int>& a) {
    int l = 0, r = (int)a.size() - 1;
    while (l < r) {
        if (a[l] % 2 == 0) { ++l; continue; }
        if (a[r] % 2 == 1) { --r; continue; }
        swap(a[l], a[r]); ++l; --r;
    }
}

int main() {
    vector<int> a;
    int raw[] = {3, 1, 2, 4, 7, 6, 5, 8};
    for (int i = 0; i < 8; ++i) a.push_back(raw[i]);
    vector<int> orig = a;

    int l = 0, r = (int)a.size() - 1;
    T.add(obj({{"action", str("setBounds")}, {"left", num(l)}, {"right", num(r)},
               {"note", str("left looks for an odd value, right looks for an even one")}}));
    while (l < r) {
        if (a[l] % 2 == 0) {
            T.add(obj({{"action", str("compare")}, {"indices", arrI(one(l))},
                       {"note", str(to_string(a[l]) + " is even and already on the left - advance")}}));
            ++l;
        } else if (a[r] % 2 == 1) {
            T.add(obj({{"action", str("compare")}, {"indices", arrI(one(r))},
                       {"note", str(to_string(a[r]) + " is odd and already on the right - retreat")}}));
            --r;
        } else {
            T.add(obj({{"action", str("compare")}, {"indices", arrI(two(l, r))},
                       {"note", str(to_string(a[l]) + " is odd on the left and " + to_string(a[r]) +
                                   " is even on the right - both are in the wrong half")}}));
            swap(a[l], a[r]);
            T.add(obj({{"action", str("swap")}, {"indices", arrI(two(l, r))},
                       {"note", str("swap them")}}));
            ++l; --r;
        }
        T.add(obj({{"action", str("setBounds")}, {"left", num(l)}, {"right", num(r)},
                   {"note", str("pointers now at " + to_string(l) + " and " + to_string(r))}}));
    }
    T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>(0))},
               {"note", str("the pointers met - everything even is left of everything odd")}}));

    vector<int> chk = orig; solve(chk);
    cerr << "answer:"; for (size_t i = 0; i < chk.size(); ++i) cerr << " " << chk[i]; cerr << endl;
    T.dump(cout, obj({{"array", arrI(orig)}}));
    return 0;
}

/*
time:  O(n)
space: O(1)

notes to self:
the relative order inside each half is not preserved and the problem does
not ask for it - a stable version needs an output array.
*/
