// Remove Duplicates from Sorted Array II
// https://leetcode.com/problems/remove-duplicates-from-sorted-array-ii/
//
// At most two copies of each value. Because the array is sorted, the test
// is purely local: keep a[i] when the slot two places back in the OUTPUT
// is different from it.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int solve(vector<int>& a) {
    int k = 0;
    for (size_t i = 0; i < a.size(); ++i)
        if (k < 2 || a[i] != a[k - 2]) a[k++] = a[i];
    return k;
}

int main() {
    vector<int> a;
    int input[] = {1, 1, 1, 2, 2, 3, 3, 3, 3, 4};
    for (int i = 0; i < 10; ++i) a.push_back(input[i]);
    vector<int> orig = a;
    int n = (int)a.size();

    int k = 0;
    T.add(obj({{"action", str("visit")}, {"index", num(0)},
               {"note", str("keep at most two of each value; k counts what has been written")}}));
    for (int i = 0; i < n; ++i) {
        if (k < 2) {
            T.add(obj({{"action", str("compare")}, {"indices", arrI(one(i))},
                       {"note", str("fewer than two values written so far - " + to_string(a[i]) +
                                   " is always safe to keep")}}));
        } else {
            T.add(obj({{"action", str("compare")}, {"indices", arrI(two(k - 2, i))},
                       {"note", str("compare a[" + to_string(i) + "] = " + to_string(a[i]) +
                                   " with the output slot two back, which holds " + to_string(a[k - 2]) +
                                   (a[i] != a[k - 2] ? " - different, so keep it"
                                                     : " - the same, so this would be a third copy"))}}));
        }
        if (k < 2 || a[i] != a[k - 2]) {
            int v = a[i];
            a[k] = v;
            T.add(obj({{"action", str("setValue")}, {"index", num(k)}, {"value", num(v)},
                       {"note", str("write " + to_string(v) + " at index " + to_string(k))}}));
            ++k;
        }
    }
    T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>(0))},
               {"note", str("k = " + to_string(k) + " - the first " + to_string(k) +
                           " slots hold at most two of each value")}}));

    vector<int> chk = orig;
    cerr << "answer: k = " << solve(chk) << endl;
    T.dump(cout, obj({{"array", arrI(orig)}}), {{"k", num(k)}});
    return 0;
}

/*
time:  O(n)
space: O(1)

notes to self:
the comparison is against the OUTPUT (a[k-2]), not the input (a[i-2]). Using
the input breaks as soon as anything has been dropped.
*/
