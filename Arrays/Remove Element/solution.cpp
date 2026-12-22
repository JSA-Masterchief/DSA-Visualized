// Remove Element
// https://leetcode.com/problems/remove-element/
//
// Overwrite in place: a write pointer collects everything that is not the
// target, so the first k slots end up holding exactly the keepers. Nothing
// past k matters, which is what lets this be O(1) space.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int solve(vector<int>& a, int val) {
    int k = 0;
    for (int i = 0; i < (int)a.size(); ++i)
        if (a[i] != val) a[k++] = a[i];
    return k;
}

int main() {
    vector<int> a = {3, 2, 2, 3, 4, 2, 5};
    vector<int> orig = a;
    int val = 2;

    T.add(obj({{"action", str("visit")}, {"index", num(0)},
               {"note", str("remove every " + to_string(val) +
                           "; k counts how many keepers have been written")}}));
    int k = 0;
    for (int i = 0; i < (int)a.size(); ++i) {
        T.add(obj({{"action", str("compare")}, {"indices", arrI(one(i))},
                   {"note", str("a[" + to_string(i) + "] = " + to_string(a[i]) +
                               (a[i] == val ? " equals the target - skip it"
                                            : " is a keeper"))}}));
        if (a[i] != val) {
            int v = a[i];
            a[k] = v;
            T.add(obj({{"action", str("setValue")}, {"index", num(k)}, {"value", num(v)},
                       {"note", str("write " + to_string(v) + " into slot " + to_string(k))}}));
            ++k;
            T.add(obj({{"action", str("lock")}, {"indices", arrI(one(k - 1))},
                       {"note", str("k is now " + to_string(k))}}));
        }
    }
    T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>(0))},
               {"note", str("k = " + to_string(k) + " - the first " + to_string(k) +
                           " slots are the answer, the rest is ignored")}}));

    vector<int> chk = orig;
    cerr << "answer: k = " << solve(chk, val) << endl;
    T.dump(cout, obj({{"array", arrI(orig)}}), {{"k", num(k)}});
    return 0;
}

/*
time:  O(n)
space: O(1)

notes to self:
the tail is deliberately left as garbage - the problem only grades a[0..k).
*/
