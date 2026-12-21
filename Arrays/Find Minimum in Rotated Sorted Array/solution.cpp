// Find Minimum in Rotated Sorted Array
// https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/
//
// Compare the middle with the RIGHT end, not the left. If mid is greater
// than the right element the rotation point must be after mid, otherwise
// mid could itself be the minimum. Comparing against the left end is
// ambiguous when the array is not rotated at all.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> a = {11, 13, 15, 17, 1, 3, 5, 7};
    Trace T;

    int lo = 0, hi = (int)a.size() - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        T.add(obj({{"action", str("setBounds")}, {"left", num(lo)}, {"mid", num(mid)}, {"right", num(hi)},
                   {"note", str("compare mid " + to_string(a[mid]) + " with the right end " +
                                to_string(a[hi]))}}));
        if (a[mid] > a[hi]) {
            T.add(obj({{"action", str("discard")}, {"range", arrI(two(lo, mid))},
                       {"note", str(to_string(a[mid]) + " > " + to_string(a[hi]) +
                                    " so the array still rises here - the minimum is to the right")}}));
            lo = mid + 1;
        } else {
            T.add(obj({{"action", str("discard")}, {"range", arrI(two(mid + 1, hi))},
                       {"note", str(to_string(a[mid]) + " <= " + to_string(a[hi]) +
                                    " so mid could be the minimum - keep it, drop the right")}}));
            hi = mid;
        }
    }
    T.add(obj({{"action", str("found")}, {"index", num(lo)},
               {"note", str("minimum is " + to_string(a[lo]) + " at index " + to_string(lo))}}));

    T.dump(cout, obj({{"array", arrI(a)}}), {{"minimum", num(a[lo])}, {"index", num(lo)}});
}
