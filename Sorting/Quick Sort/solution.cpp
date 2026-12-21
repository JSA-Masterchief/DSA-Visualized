// Quick Sort (Lomuto partition)
// https://leetcode.com/problems/sort-an-array/
//
// Pick a pivot, push everything smaller to its left, then recurse on each
// side. After a partition the pivot is already in its final position, so it
// never moves again. O(n log n) on average, in place.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static vector<int> a;
static Trace T;

static int partition(int lo, int hi) {
    int pivot = a[hi];
    T.add(obj({{"action", str("setBounds")}, {"left", num(lo)}, {"mid", num(hi)}, {"right", num(hi)},
               {"note", str("pivot is the last element of [" + to_string(lo) + ".." + to_string(hi) +
                            "]: " + to_string(pivot))}}));
    int i = lo;
    for (int j = lo; j < hi; ++j) {
        T.add(obj({{"action", str("compare")}, {"indices", arrI(two(j, hi))},
                   {"note", str(to_string(a[j]) + " vs pivot " + to_string(pivot))}}));
        if (a[j] < pivot) {
            if (i != j) {
                swap(a[i], a[j]);
                T.add(obj({{"action", str("swap")}, {"indices", arrI(two(i, j))},
                           {"note", str("smaller than the pivot - swap it into the left region")}}));
            } else {
                T.add(obj({{"action", str("visit")}, {"index", num(i)},
                           {"note", str("smaller than the pivot - already in the right place")}}));
            }
            ++i;
        }
    }
    swap(a[i], a[hi]);
    T.add(obj({{"action", str("swap")}, {"indices", arrI(two(i, hi))},
               {"note", str("drop the pivot into position " + to_string(i))}}));
    T.add(obj({{"action", str("lock")}, {"indices", arrI(one(i))},
               {"note", str(to_string(pivot) + " is now in its final place and never moves again")}}));
    return i;
}

static void qsort(int lo, int hi) {
    if (lo >= hi) {
        if (lo == hi)
            T.add(obj({{"action", str("lock")}, {"indices", arrI(one(lo))},
                       {"note", str("a single element is sorted by definition")}}));
        return;
    }
    T.add(obj({{"action", str("window")}, {"left", num(lo)}, {"right", num(hi)},
               {"note", str("partition the range [" + to_string(lo) + ".." + to_string(hi) + "]")}}));
    int p = partition(lo, hi);
    qsort(lo, p - 1);
    qsort(p + 1, hi);
}

int main() {
    a.clear();
    int init[] = {7, 2, 9, 4, 1, 6};
    for (int i = 0; i < 6; ++i) a.push_back(init[i]);
    vector<int> original = a;
    qsort(0, (int)a.size() - 1);
    T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>())},
               {"note", str("every pivot landed in place - the array is sorted")}}));
    T.dump(cout, obj({{"array", arrI(original)}}), {{"sorted", arrI(a)}});
}
