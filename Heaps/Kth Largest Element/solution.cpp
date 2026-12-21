// Kth Largest Element in an Array
// https://leetcode.com/problems/kth-largest-element-in-an-array/
//
// A min-heap of size k holds the k biggest values seen so far. Its root is
// the smallest of those, so any new value beating the root replaces it.
// O(n log k) and only k items in memory - better than sorting everything
// when k is small.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> a = {3, 2, 1, 5, 6, 4};
    const int k = 2;
    Trace T;

    priority_queue<int, vector<int>, greater<int> > pq;   // min-heap
    auto heapPanel = [&]() {
        priority_queue<int, vector<int>, greater<int> > copy = pq;
        vector<int> v;
        while (!copy.empty()) { v.push_back(copy.top()); copy.pop(); }
        return arrI(v);
    };
    auto frame = [&](int i, const string& action, const string& note) {
        T.add(obj({{"action", str(action)}, {"index", num(i < 0 ? 0 : i)},
                   {"indices", arrI(vector<int>())},
                   {"panels", obj({{"min-heap (size <= " + to_string(k) + ")", heapPanel()},
                                   {"kth largest so far", pq.size() == (size_t)k ? num(pq.top()) : str("-")}})},
                   {"note", str(note)}}));
    };

    for (int i = 0; i < (int)a.size(); ++i) {
        if ((int)pq.size() < k) {
            pq.push(a[i]);
            frame(i, "insertMap", "heap is not full yet - keep " + to_string(a[i]));
        } else if (a[i] > pq.top()) {
            int out = pq.top(); pq.pop(); pq.push(a[i]);
            frame(i, "visit", to_string(a[i]) + " beats the heap root " + to_string(out) +
                              " - swap it in, so the heap always holds the top " + to_string(k));
        } else {
            frame(i, "compare", to_string(a[i]) + " does not beat the root " + to_string(pq.top()) +
                                " - it can never be in the top " + to_string(k));
        }
    }
    frame(-1, "found", "the root of a min-heap of size " + to_string(k) + " is the " +
                       to_string(k) + "th largest: " + to_string(pq.top()));

    T.dump(cout, obj({{"array", arrI(a)}}), {{"k", num(k)}, {"answer", num(pq.top())}});
}
