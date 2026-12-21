// Merge Sort
// https://leetcode.com/problems/sort-an-array/
//
// Split the array down to single elements, then merge the sorted halves
// back together. Merging two sorted runs is a linear walk with two
// pointers, and there are log n levels of merging - O(n log n) always,
// and stable, unlike quicksort.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static vector<int> a;
static Trace T;

static void mergeRange(int lo, int mid, int hi) {
    T.add(obj({{"action", str("window")}, {"left", num(lo)}, {"right", num(hi)},
               {"note", str("merge the sorted halves [" + to_string(lo) + ".." + to_string(mid) +
                            "] and [" + to_string(mid + 1) + ".." + to_string(hi) + "]")}}));
    vector<int> tmp;
    int i = lo, j = mid + 1;
    while (i <= mid && j <= hi) {
        T.add(obj({{"action", str("compare")}, {"indices", arrI(two(i, j))},
                   {"note", str("compare " + to_string(a[i]) + " and " + to_string(a[j]))}}));
        if (a[i] <= a[j]) tmp.push_back(a[i++]);
        else tmp.push_back(a[j++]);
    }
    while (i <= mid) tmp.push_back(a[i++]);
    while (j <= hi)  tmp.push_back(a[j++]);
    for (int k = 0; k < (int)tmp.size(); ++k) {
        a[lo + k] = tmp[k];
        T.add(obj({{"action", str("setValue")}, {"index", num(lo + k)}, {"value", num(tmp[k])},
                   {"note", str("write " + to_string(tmp[k]) + " into position " + to_string(lo + k))}}));
    }
    vector<int> span;
    for (int k = lo; k <= hi; ++k) span.push_back(k);
    T.add(obj({{"action", str("lock")}, {"indices", arrI(span)},
               {"note", str("[" + to_string(lo) + ".." + to_string(hi) + "] is now sorted")}}));
}

static void sortRange(int lo, int hi) {
    if (lo >= hi) return;
    int mid = (lo + hi) / 2;
    T.add(obj({{"action", str("window")}, {"left", num(lo)}, {"right", num(hi)},
               {"note", str("split [" + to_string(lo) + ".." + to_string(hi) + "] at " + to_string(mid))}}));
    sortRange(lo, mid);
    sortRange(mid + 1, hi);
    mergeRange(lo, mid, hi);
}

int main() {
    a.clear();
    int init[] = {38, 27, 43, 3, 9, 82, 10};
    for (int i = 0; i < 7; ++i) a.push_back(init[i]);
    vector<int> original = a;

    sortRange(0, (int)a.size() - 1);
    T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>())},
               {"note", str("fully sorted - O(n log n) in every case")}}));

    T.dump(cout, obj({{"array", arrI(original)}}), {{"sorted", arrI(a)}});
}
