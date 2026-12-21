// Remove Duplicates from Sorted Array
// https://leetcode.com/problems/remove-duplicates-from-sorted-array/
//
// A read pointer scans everything; a write pointer trails behind marking
// where the next unique value belongs. Duplicates are adjacent because the
// array is sorted, so one comparison against the last kept value is enough.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> a = {1, 1, 2, 2, 2, 3, 4, 4};
    vector<int> original = a;
    const int n = (int)a.size();
    Trace T;

    int write = 1;
    T.add(obj({{"action", str("setBounds")}, {"left", num(0)}, {"right", num(1)},
               {"note", str("first element is always kept - write pointer starts at 1")}}));
    for (int read = 1; read < n; ++read) {
        T.add(obj({{"action", str("setBounds")}, {"left", num(write)}, {"right", num(read)},
                   {"note", str("read " + to_string(a[read]) + " at index " + to_string(read) +
                                ", last kept is " + to_string(a[write - 1]))}}));
        if (a[read] != a[write - 1]) {
            a[write] = a[read];
            T.add(obj({{"action", str("setValue")}, {"index", num(write)}, {"value", num(a[read])},
                       {"note", str("new value - write it at position " + to_string(write))}}));
            T.add(obj({{"action", str("lock")}, {"indices", arrI(one(write))},
                       {"note", str("kept " + to_string(a[write]) + " (" + to_string(write + 1) +
                                    " unique so far)")}}));
            ++write;
        } else {
            T.add(obj({{"action", str("discard")}, {"range", arrI(two(read, read))},
                       {"note", str(to_string(a[read]) + " repeats the last kept value - skip it")}}));
        }
    }
    vector<int> kept;
    for (int i = 0; i < write; ++i) kept.push_back(i);
    T.add(obj({{"action", str("lock")}, {"indices", arrI(kept)},
               {"note", str("the first " + to_string(write) +
                            " positions hold the unique values; the tail is leftover junk")}}));

    vector<int> res(a.begin(), a.begin() + write);
    T.dump(cout, obj({{"array", arrI(original)}}),
           {{"uniqueCount", num(write)}, {"result", arrI(res)}});
}
