// Two Sum II - Input Array Is Sorted
// https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/
//
// Because the array is sorted, a pointer at each end is enough: if the sum
// is too big only the right end can shrink it, and if it is too small only
// the left end can grow it. No hash map and no extra memory.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> a = {2, 3, 5, 8, 11, 15};
    const int target = 13;
    Trace T;

    int l = 0, r = (int)a.size() - 1;
    while (l < r) {
        int s = a[l] + a[r];
        T.add(obj({{"action", str("setBounds")}, {"left", num(l)}, {"right", num(r)},
                   {"note", str(to_string(a[l]) + " + " + to_string(a[r]) + " = " + to_string(s) +
                                ", target is " + to_string(target))}}));
        if (s == target) {
            T.add(obj({{"action", str("foundPair")}, {"indices", arrI(two(l, r))},
                       {"note", str("exact match - indices " + to_string(l) + " and " + to_string(r))}}));
            break;
        }
        if (s < target) {
            T.add(obj({{"action", str("compare")}, {"indices", arrI(one(l))},
                       {"note", str("too small - only moving the left pointer up can help")}}));
            ++l;
        } else {
            T.add(obj({{"action", str("compare")}, {"indices", arrI(one(r))},
                       {"note", str("too big - only moving the right pointer down can help")}}));
            --r;
        }
    }
    T.dump(cout, obj({{"array", arrI(a)}}),
           {{"target", num(target)}, {"answer", arrI(two(l, r))}});
}
