// Valid Mountain Array
// https://leetcode.com/problems/valid-mountain-array/
//
// Climb from the left while strictly increasing, then climb from the right
// while strictly increasing inwards. It is a mountain exactly when both walks
// stop at the same index, and that index is neither end.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

bool solve(const vector<int>& a) {
    int n = (int)a.size(), i = 0, j = n - 1;
    while (i + 1 < n && a[i] < a[i + 1]) ++i;
    while (j - 1 >= 0 && a[j] < a[j - 1]) --j;
    return i > 0 && j < n - 1 && i == j;
}

int main() {
    vector<int> a = {1, 3, 5, 7, 6, 4, 2};
    int n = (int)a.size();

    int i = 0, j = n - 1;
    T.add(obj({{"action", str("setBounds")}, {"left", num(i)}, {"right", num(j)},
               {"note", str("walk up from both ends and see if the two walks meet")}}));
    while (i + 1 < n && a[i] < a[i + 1]) {
        T.add(obj({{"action", str("compare")}, {"indices", arrI(two(i, i + 1))},
                   {"note", str(to_string(a[i]) + " < " + to_string(a[i + 1]) +
                               " - still climbing from the left")}}));
        ++i;
        T.add(obj({{"action", str("setBounds")}, {"left", num(i)}, {"right", num(j)},
                   {"note", str("left walker is at index " + to_string(i))}}));
    }
    T.add(obj({{"action", str("visit")}, {"index", num(i)},
               {"note", str("left walk stops at index " + to_string(i))}}));
    while (j - 1 >= 0 && a[j] < a[j - 1]) {
        T.add(obj({{"action", str("compare")}, {"indices", arrI(two(j - 1, j))},
                   {"note", str(to_string(a[j]) + " < " + to_string(a[j - 1]) +
                               " - still climbing from the right")}}));
        --j;
        T.add(obj({{"action", str("setBounds")}, {"left", num(i)}, {"right", num(j)},
                   {"note", str("right walker is at index " + to_string(j))}}));
    }
    T.add(obj({{"action", str("visit")}, {"index", num(j)},
               {"note", str("right walk stops at index " + to_string(j))}}));
    bool ok = i > 0 && j < n - 1 && i == j;
    if (ok) {
        T.add(obj({{"action", str("found")}, {"index", num(i)},
                   {"note", str("both stopped at index " + to_string(i) +
                               ", and it is not an end - valid mountain")}}));
    } else {
        T.add(obj({{"action", str("lock")}, {"indices", arrI(two(i, j))},
                   {"note", str("the walks disagree (or the peak is at an end) - not a mountain")}}));
    }

    cerr << "answer: " << (solve(a) ? "true" : "false") << endl;
    T.dump(cout, obj({{"array", arrI(a)}}), {{"answer", boolean(ok)}});
    return 0;
}

/*
time:  O(n)
space: O(1)

notes to self:
the i > 0 and j < n-1 checks matter: a strictly increasing array makes both
walks stop at the same place, but it has no downhill side.
*/
