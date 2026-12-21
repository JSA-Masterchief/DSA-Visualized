// 3Sum
// https://leetcode.com/problems/3sum/
//
// Sort first. Fix one number, then two pointers sweep the rest looking for
// a pair that cancels it. Sorting also makes duplicates adjacent, so they
// can be skipped cleanly. O(n^2) overall.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> a = {-4, -1, -1, 0, 1, 2};   // already sorted for the animation
    const int n = (int)a.size();
    Trace T;

    vector<string> found;
    for (int i = 0; i < n - 2; ++i) {
        if (i > 0 && a[i] == a[i - 1]) {
            T.add(obj({{"action", str("compare")}, {"indices", arrI(one(i))},
                       {"note", str("a[" + to_string(i) + "] repeats the previous value - skip it")}}));
            continue;
        }
        T.add(obj({{"action", str("visit")}, {"index", num(i)},
                   {"note", str("fix " + to_string(a[i]) + " - now look for a pair summing to " +
                                to_string(-a[i]))}}));
        int l = i + 1, r = n - 1;
        while (l < r) {
            int s = a[i] + a[l] + a[r];
            T.add(obj({{"action", str("setBounds")}, {"left", num(l)}, {"right", num(r)},
                       {"note", str(to_string(a[i]) + " + " + to_string(a[l]) + " + " +
                                    to_string(a[r]) + " = " + to_string(s))}}));
            if (s == 0) {
                found.push_back("[" + to_string(a[i]) + "," + to_string(a[l]) + "," + to_string(a[r]) + "]");
                vector<int> trip; trip.push_back(i); trip.push_back(l); trip.push_back(r);
                T.add(obj({{"action", str("foundPair")}, {"indices", arrI(trip)},
                           {"note", str("sums to zero - triplet found")}}));
                ++l; --r;
                while (l < r && a[l] == a[l - 1]) ++l;
            } else if (s < 0) {
                T.add(obj({{"action", str("compare")}, {"indices", arrI(one(l))},
                           {"note", str("too small - move the left pointer up")}}));
                ++l;
            } else {
                T.add(obj({{"action", str("compare")}, {"indices", arrI(one(r))},
                           {"note", str("too big - move the right pointer down")}}));
                --r;
            }
        }
    }
    T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>())},
               {"note", str("done - " + to_string(found.size()) + " unique triplet(s)")}}));

    T.dump(cout, obj({{"array", arrI(a)}}), {{"triplets", arrS(found)}});
}
