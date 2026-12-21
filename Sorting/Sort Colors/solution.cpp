// Sort Colors (Dutch national flag)
// https://leetcode.com/problems/sort-colors/
//
// Three values, one pass, no counting. Two boundaries track where the 0s
// end and the 2s begin; a middle pointer walks forward swapping each value
// to the correct side. Note that after swapping a 2 the pointer does not
// advance - the value it received has not been looked at yet.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> a = {2, 0, 2, 1, 1, 0};
    vector<int> original = a;
    Trace T;

    int low = 0, mid = 0, high = (int)a.size() - 1;
    while (mid <= high) {
        T.add(obj({{"action", str("setBounds")}, {"left", num(low)}, {"mid", num(mid)}, {"right", num(high)},
                   {"note", str("low " + to_string(low) + ", mid " + to_string(mid) + ", high " +
                                to_string(high) + " - looking at " + to_string(a[mid]))}}));
        if (a[mid] == 0) {
            if (low != mid) {
                swap(a[low], a[mid]);
                T.add(obj({{"action", str("swap")}, {"indices", arrI(two(low, mid))},
                           {"note", str("0 belongs at the front - swap it to " + to_string(low))}}));
            }
            T.add(obj({{"action", str("lock")}, {"indices", arrI(one(low))},
                       {"note", str("position " + to_string(low) + " is settled")}}));
            ++low; ++mid;
        } else if (a[mid] == 2) {
            swap(a[mid], a[high]);
            T.add(obj({{"action", str("swap")}, {"indices", arrI(two(mid, high))},
                       {"note", str("2 belongs at the back - swap it to " + to_string(high) +
                                    ". mid stays put: the value it just received is unseen")}}));
            T.add(obj({{"action", str("lock")}, {"indices", arrI(one(high))},
                       {"note", str("position " + to_string(high) + " is settled")}}));
            --high;
        } else {
            T.add(obj({{"action", str("visit")}, {"index", num(mid)},
                       {"note", str("1 is already in the middle region - just step over it")}}));
            ++mid;
        }
    }
    T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>())},
               {"note", str("one pass, no extra memory - sorted")}}));

    T.dump(cout, obj({{"array", arrI(original)}}), {{"sorted", arrI(a)}});
}
