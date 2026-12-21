// Merge Sorted Array
// https://leetcode.com/problems/merge-sorted-array/
//
// nums1 has room at the end for nums2. Filling from the FRONT would
// overwrite values not yet read, so fill from the BACK instead - the tail
// of nums1 is exactly the free space, so nothing is ever clobbered.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> A = {1, 4, 7, 0, 0, 0};   // 0s are the spare room
    vector<int> B = {2, 5, 6};
    const int m = 3, n = 3;
    vector<int> original = A;
    Trace T;

    int i = m - 1, j = n - 1, k = m + n - 1;
    T.add(obj({{"action", str("setBounds")}, {"left", num(i)}, {"right", num(k)},
               {"note", str("read from the end of each list, write to the end of nums1")}}));
    while (j >= 0) {
        if (i >= 0 && A[i] > B[j]) {
            T.add(obj({{"action", str("compare")}, {"indices", arrI(one(i))},
                       {"note", str("nums1[" + to_string(i) + "] = " + to_string(A[i]) +
                                    " beats nums2[" + to_string(j) + "] = " + to_string(B[j]))}}));
            A[k] = A[i];
            T.add(obj({{"action", str("setValue")}, {"index", num(k)}, {"value", num(A[i])},
                       {"note", str("write " + to_string(A[i]) + " at position " + to_string(k))}}));
            --i;
        } else {
            T.add(obj({{"action", str("visit")}, {"index", num(k)},
                       {"note", str("nums2[" + to_string(j) + "] = " + to_string(B[j]) +
                                    " is the larger - take it")}}));
            A[k] = B[j];
            T.add(obj({{"action", str("setValue")}, {"index", num(k)}, {"value", num(B[j])},
                       {"note", str("write " + to_string(B[j]) + " at position " + to_string(k))}}));
            --j;
        }
        --k;
    }
    T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>())},
               {"note", str("merged in place - writing backwards meant nothing was overwritten")}}));

    T.dump(cout, obj({{"array", arrI(original)}}),
           {{"nums2", arrI(B)}, {"merged", arrI(A)}});
}
