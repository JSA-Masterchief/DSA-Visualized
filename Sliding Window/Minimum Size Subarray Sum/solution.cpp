// Minimum Size Subarray Sum
// https://leetcode.com/problems/minimum-size-subarray-sum/
//
// Grow the window on the right until the sum reaches the target, then
// shrink from the left while it still does, recording the shortest. Both
// edges only move forward, so despite the nested loop this is O(n).
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> a = {2, 3, 1, 2, 4, 3};
    const int target = 7, n = (int)a.size();
    Trace T;

    int left = 0, sum = 0, best = INT_MAX, bl = 0, br = 0;
    for (int r = 0; r < n; ++r) {
        sum += a[r];
        T.add(obj({{"action", str("window")}, {"left", num(left)}, {"right", num(r)},
                   {"note", str("add " + to_string(a[r]) + " - window sum is " + to_string(sum))}}));
        while (sum >= target) {
            if (r - left + 1 < best) {
                best = r - left + 1; bl = left; br = r;
                T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>())},
                           {"note", str("sum " + to_string(sum) + " reaches " + to_string(target) +
                                        " with only " + to_string(best) + " elements - new best")}}));
            }
            sum -= a[left];
            ++left;
            if (left <= r)
                T.add(obj({{"action", str("window")}, {"left", num(left)}, {"right", num(r)},
                           {"note", str("shrink from the left - sum drops to " + to_string(sum))}}));
            else
                T.add(obj({{"action", str("visit")}, {"index", num(r)},
                           {"note", str("window is empty again - sum " + to_string(sum))}}));
        }
    }
    vector<int> span;
    for (int i = bl; i <= br; ++i) span.push_back(i);
    T.add(obj({{"action", str("window")}, {"left", num(bl)}, {"right", num(br)},
               {"note", str("shortest subarray summing to at least " + to_string(target) +
                            " is indices " + to_string(bl) + ".." + to_string(br))}}));
    T.add(obj({{"action", str("lock")}, {"indices", arrI(span)},
               {"note", str("answer: length " + to_string(best))}}));

    T.dump(cout, obj({{"array", arrI(a)}}),
           {{"target", num(target)}, {"answer", num(best == INT_MAX ? 0 : best)}});
}
