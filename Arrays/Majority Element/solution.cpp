// Majority Element (Boyer-Moore voting)
// https://leetcode.com/problems/majority-element/
//
// Keep a candidate and a counter. A matching value votes for it, anything
// else votes against. If a value really occupies more than half the array,
// it cannot be cancelled out, so whatever survives is the answer - found
// in one pass with a single variable.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> a = {2, 2, 1, 1, 1, 2, 1, 1};
    const int n = (int)a.size();
    Trace T;

    int cand = a[0], count = 0;
    for (int i = 0; i < n; ++i) {
        if (count == 0) {
            cand = a[i];
            count = 1;
            T.add(obj({{"action", str("found")}, {"index", num(i)},
                       {"note", str("count hit zero - adopt " + to_string(a[i]) +
                                    " as the new candidate")}}));
        } else if (a[i] == cand) {
            ++count;
            T.add(obj({{"action", str("visit")}, {"index", num(i)},
                       {"note", str(to_string(a[i]) + " matches the candidate - count rises to " +
                                    to_string(count))}}));
        } else {
            --count;
            T.add(obj({{"action", str("compare")}, {"indices", arrI(one(i))},
                       {"note", str(to_string(a[i]) + " opposes candidate " + to_string(cand) +
                                    " - they cancel, count falls to " + to_string(count))}}));
        }
    }
    int check = 0;
    vector<int> hits;
    for (int i = 0; i < n; ++i) if (a[i] == cand) { ++check; hits.push_back(i); }
    T.add(obj({{"action", str("lock")}, {"indices", arrI(hits)},
               {"note", str("survivor is " + to_string(cand) + ", appearing " + to_string(check) +
                            " of " + to_string(n) + " times - a true majority")}}));

    T.dump(cout, obj({{"array", arrI(a)}}), {{"majority", num(cand)}, {"count", num(check)}});
}
