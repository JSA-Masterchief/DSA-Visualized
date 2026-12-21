// Selection Sort
// Scan the unsorted part for the smallest value and swap it into place.
// Always O(n^2) comparisons even on sorted input, but it makes the fewest
// possible swaps - n-1 - which matters when a write is far more expensive
// than a read.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> a = {29, 10, 14, 37, 13};
    vector<int> original = a;
    const int n = (int)a.size();
    Trace T;
    int swaps = 0;

    for (int i = 0; i < n - 1; ++i) {
        int best = i;
        T.add(obj({{"action", str("setBounds")}, {"left", num(i)}, {"mid", num(best)}, {"right", num(n - 1)},
                   {"note", str("find the smallest in positions " + to_string(i) + ".." +
                                to_string(n - 1) + "; assume " + to_string(a[i]) + " for now")}}));
        for (int j = i + 1; j < n; ++j) {
            T.add(obj({{"action", str("compare")}, {"indices", arrI(two(best, j))},
                       {"note", str(to_string(a[j]) + " vs current smallest " + to_string(a[best]))}}));
            if (a[j] < a[best]) {
                best = j;
                T.add(obj({{"action", str("setBounds")}, {"left", num(i)}, {"mid", num(best)}, {"right", num(n - 1)},
                           {"note", str(to_string(a[best]) + " is the new smallest")}}));
            }
        }
        if (best != i) {
            swap(a[i], a[best]);
            ++swaps;
            T.add(obj({{"action", str("swap")}, {"indices", arrI(two(i, best))},
                       {"note", str("swap it into position " + to_string(i) +
                                    " (swap number " + to_string(swaps) + ")")}}));
        }
        T.add(obj({{"action", str("lock")}, {"indices", arrI(one(i))},
                   {"note", str("position " + to_string(i) + " is final")}}));
    }
    T.add(obj({{"action", str("lock")}, {"indices", arrI(one(n - 1))},
               {"note", str("sorted with only " + to_string(swaps) +
                            " swaps - the fewest writes of any simple sort")}}));

    T.dump(cout, obj({{"array", arrI(original)}}), {{"sorted", arrI(a)}, {"swaps", num(swaps)}});
}
