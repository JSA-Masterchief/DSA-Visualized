// Search in Rotated Sorted Array
// https://leetcode.com/problems/search-in-rotated-sorted-array/
//
// The array was sorted, then rotated. Split at mid and one half is always
// still sorted - check whether the target lies inside that sorted half, and
// throw away whichever half cannot contain it. Still O(log n).
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> a = {12, 15, 19, 22, 27, 31, 1, 3, 7, 8};
    const int target = 3;
    Trace T;

    int lo = 0, hi = (int)a.size() - 1, found = -1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        T.add(obj({{"action", str("setBounds")}, {"left", num(lo)}, {"mid", num(mid)}, {"right", num(hi)},
                   {"note", str("left " + to_string(lo) + ", right " + to_string(hi) + ", mid " +
                                to_string(mid) + " -> " + to_string(a[mid]))}}));
        if (a[mid] == target) {
            T.add(obj({{"action", str("found")}, {"index", num(mid)},
                       {"note", str("found " + to_string(target) + " at index " + to_string(mid))}}));
            found = mid;
            break;
        }
        if (a[lo] <= a[mid]) {
            T.add(obj({{"action", str("compare")}, {"indices", arrI(two(lo, mid))},
                       {"note", str("the left half " + to_string(a[lo]) + ".." + to_string(a[mid]) +
                                    " is sorted")}}));
            if (a[lo] <= target && target < a[mid]) {
                T.add(obj({{"action", str("discard")}, {"range", arrI(two(mid, hi))},
                           {"note", str(to_string(target) + " sits inside that sorted half - drop the right")}}));
                hi = mid - 1;
            } else {
                T.add(obj({{"action", str("discard")}, {"range", arrI(two(lo, mid))},
                           {"note", str(to_string(target) + " is not in that half - drop the left")}}));
                lo = mid + 1;
            }
        } else {
            T.add(obj({{"action", str("compare")}, {"indices", arrI(two(mid, hi))},
                       {"note", str("the right half " + to_string(a[mid]) + ".." + to_string(a[hi]) +
                                    " is sorted")}}));
            if (a[mid] < target && target <= a[hi]) {
                T.add(obj({{"action", str("discard")}, {"range", arrI(two(lo, mid))},
                           {"note", str(to_string(target) + " sits inside that sorted half - drop the left")}}));
                lo = mid + 1;
            } else {
                T.add(obj({{"action", str("discard")}, {"range", arrI(two(mid, hi))},
                           {"note", str(to_string(target) + " is not in that half - drop the right")}}));
                hi = mid - 1;
            }
        }
    }
    if (found < 0)
        T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>())},
                   {"note", str("range is empty - " + to_string(target) + " is not here")}}));

    T.dump(cout, obj({{"array", arrI(a)}}), {{"target", num(target)}, {"foundAt", num(found)}});
}
