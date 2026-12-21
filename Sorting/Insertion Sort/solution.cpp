// Insertion Sort
// Take each element and slide it backwards past everything larger, the way
// you sort a hand of cards. Quadratic in general, but close to linear on
// nearly-sorted input - which is why real sorts fall back to it for small
// or almost-ordered runs.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> a = {12, 4, 9, 2, 7};
    vector<int> original = a;
    const int n = (int)a.size();
    Trace T;

    T.add(obj({{"action", str("lock")}, {"indices", arrI(one(0))},
               {"note", str("the first element alone is trivially sorted")}}));
    for (int i = 1; i < n; ++i) {
        T.add(obj({{"action", str("visit")}, {"index", num(i)},
                   {"note", str("insert " + to_string(a[i]) + " into the sorted left part")}}));
        int j = i;
        while (j > 0 && a[j - 1] > a[j]) {
            T.add(obj({{"action", str("compare")}, {"indices", arrI(two(j - 1, j))},
                       {"note", str(to_string(a[j - 1]) + " > " + to_string(a[j]) +
                                    " - slide it right")}}));
            swap(a[j - 1], a[j]);
            T.add(obj({{"action", str("swap")}, {"indices", arrI(two(j - 1, j))},
                       {"note", str("moved " + to_string(a[j]) + " back one place")}}));
            --j;
        }
        if (j > 0)
            T.add(obj({{"action", str("compare")}, {"indices", arrI(two(j - 1, j))},
                       {"note", str(to_string(a[j - 1]) + " <= " + to_string(a[j]) +
                                    " - it has landed")}}));
        vector<int> sorted;
        for (int k = 0; k <= i; ++k) sorted.push_back(k);
        T.add(obj({{"action", str("lock")}, {"indices", arrI(sorted)},
                   {"note", str("the first " + to_string(i + 1) + " are now in order")}}));
    }
    T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>())},
               {"note", str("sorted - and on nearly-ordered input the inner loop barely runs")}}));

    T.dump(cout, obj({{"array", arrI(original)}}), {{"sorted", arrI(a)}});
}
