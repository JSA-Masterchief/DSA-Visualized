// Heap Sort
// Build a max-heap, then repeatedly swap the root (the largest remaining
// value) to the end of the array and sift the new root down over the
// shrinking heap. In place, O(n log n) guaranteed - no worst case like
// quicksort, though it is not stable.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static string completeNodes(const vector<int>& v) {
    vector<string> js;
    for (size_t i = 0; i < v.size(); ++i) {
        int parent = (i == 0) ? -1 : (int)((i - 1) / 2);
        string side = (i == 0) ? "L" : ((i % 2 == 1) ? "L" : "R");
        js.push_back(obj({{"id", num((long long)i)}, {"parent", num(parent)},
                          {"side", str(side)}, {"label", str(to_string(v[i]))}}));
    }
    return raw(js);
}

int main() {
    vector<int> a = {4, 10, 3, 5, 1, 8, 2};
    vector<int> original = a;
    const int n = (int)a.size();
    Trace T;
    vector<int> sortedIdx;

    auto frame = [&](int cur, const vector<int>& kids, int heapSize, const string& note) {
        vector<pair<string,string> > labels;
        for (int i = 0; i < n; ++i)
            labels.push_back(make_pair(to_string(i), str(to_string(a[i]))));
        T.add(obj({{"marks", marks({{"is-current", one(cur)},
                                    {"is-queued", kids},
                                    {"is-visited", sortedIdx}})},
                   {"labels", obj(labels)},
                   {"panels", obj({{"array", arrI(a)},
                                   {"heap size", num(heapSize)}})},
                   {"note", str(note)}}));
    };

    // sift down over a[0..size-1]
    auto sift = [&](int i, int size) {
        while (true) {
            int l = 2 * i + 1, r = 2 * i + 2, big = i;
            vector<int> kids;
            if (l < size) kids.push_back(l);
            if (r < size) kids.push_back(r);
            if (kids.empty()) return;
            if (l < size && a[l] > a[big]) big = l;
            if (r < size && a[r] > a[big]) big = r;
            if (big == i) {
                frame(i, kids, size, to_string(a[i]) + " already beats its children - stop");
                return;
            }
            swap(a[i], a[big]);
            frame(big, kids, size, "swap " + to_string(a[big]) + " down and " +
                                   to_string(a[i]) + " up");
            i = big;
        }
    };

    frame(-1, vector<int>(), n, "phase 1: turn the array into a max-heap");
    for (int i = n / 2 - 1; i >= 0; --i) {
        frame(i, vector<int>(), n, "sift down from index " + to_string(i));
        sift(i, n);
    }
    frame(-1, vector<int>(), n, "phase 2: repeatedly move the root to the end");
    for (int end = n - 1; end > 0; --end) {
        swap(a[0], a[end]);
        sortedIdx.push_back(end);
        frame(end, vector<int>(), end, "the largest value " + to_string(a[end]) +
                                       " goes to position " + to_string(end) + " and is now fixed");
        sift(0, end);
    }
    sortedIdx.push_back(0);
    frame(-1, vector<int>(), 0, "sorted in place - O(n log n) with no worst case");

    T.dump(cout, obj({{"nodes", completeNodes(original)}}), {{"sorted", arrI(a)}});
}
