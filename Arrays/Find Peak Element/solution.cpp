// Find Peak Element
// https://leetcode.com/problems/find-peak-element/
//
// Binary search without a sorted array. If a[mid] < a[mid+1] the slope is
// going up, and a peak must exist somewhere to the right; otherwise one
// exists at mid or to its left. The range always holds a peak, so it cannot
// miss.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int solve(const vector<int>& a) {
    int lo = 0, hi = (int)a.size() - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < a[mid + 1]) lo = mid + 1; else hi = mid;
    }
    return lo;
}

int main() {
    vector<int> a = {1, 2, 1, 3, 5, 6, 4};

    int lo = 0, hi = (int)a.size() - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        T.add(obj({{"action", str("setBounds")}, {"left", num(lo)}, {"mid", num(mid)},
                   {"right", num(hi)},
                   {"note", str("range [" + to_string(lo) + ", " + to_string(hi) +
                               "], mid = " + to_string(mid))}}));
        T.add(obj({{"action", str("compare")}, {"indices", arrI(two(mid, mid + 1))},
                   {"note", str(to_string(a[mid]) + " vs " + to_string(a[mid + 1]) +
                               (a[mid] < a[mid + 1] ? " - uphill, a peak lies to the right"
                                                    : " - downhill, a peak lies at mid or left"))}}));
        if (a[mid] < a[mid + 1]) {
            T.add(obj({{"action", str("discard")}, {"range", arrI(two(lo, mid))},
                       {"note", str("drop indices " + to_string(lo) + ".." + to_string(mid))}}));
            lo = mid + 1;
        } else {
            T.add(obj({{"action", str("discard")}, {"range", arrI(two(mid + 1, hi))},
                       {"note", str("drop indices " + to_string(mid + 1) + ".." + to_string(hi))}}));
            hi = mid;
        }
    }
    T.add(obj({{"action", str("found")}, {"index", num(lo)},
               {"note", str("one element left - index " + to_string(lo) + " (value " +
                           to_string(a[lo]) + ") is a peak")}}));

    cerr << "answer: index " << solve(a) << endl;
    T.dump(cout, obj({{"array", arrI(a)}}), {{"answer", num(lo)}});
    return 0;
}

/*
time:  O(log n)
space: O(1)

notes to self:
the loop is lo < hi (not <=) and hi = mid (not mid-1) - with hi = mid-1 the
peak itself can be discarded.
*/
