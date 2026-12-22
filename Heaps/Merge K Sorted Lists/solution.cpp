// Merge k Sorted Lists
// https://leetcode.com/problems/merge-k-sorted-lists/
//
// A min-heap holding one candidate per list. The smallest head overall is
// always on top; take it, and push that list's next value in its place. The
// heap never grows beyond k, so each pop costs log k rather than log n.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int main() {
    vector<vector<int> > lists;
    {
        int a[] = {1, 4, 9};
        int b[] = {2, 5, 7, 11};
        int c[] = {3, 6, 8};
        lists.push_back(vector<int>(a, a + 3));
        lists.push_back(vector<int>(b, b + 4));
        lists.push_back(vector<int>(c, c + 3));
    }
    int k = (int)lists.size();
    vector<size_t> pos(k, 0);
    vector<int> out;

    // (value, list index); a plain sorted vector stands in for the heap so
    // the picture can show its whole contents.
    vector<pair<int,int> > heap;
    auto push = [&](int v, int li) {
        heap.push_back(make_pair(v, li));
        sort(heap.begin(), heap.end());
    };
    auto heapView = [&]() {
        vector<string> v;
        for (size_t i = 0; i < heap.size(); ++i)
            v.push_back(to_string(heap[i].first) + " (list " + to_string(heap[i].second) + ")");
        return v;
    };
    auto frame = [&](const string& note) {
        vector<string> outv;
        for (size_t i = 0; i < out.size(); ++i) outv.push_back(to_string(out[i]));
        vector<string> rem;
        for (int i = 0; i < k; ++i) {
            string s;
            for (size_t j = pos[i]; j < lists[i].size(); ++j) s += (s.empty() ? "" : " ") +
                                                                  to_string(lists[i][j]);
            rem.push_back("list " + to_string(i) + ": " + (s.empty() ? "(done)" : s));
        }
        T.add(obj({{"stack", arrS(heapView())},
                   {"marks", marks({})},
                   {"panels", obj({{"merged", arrS(outv)}, {"remaining", arrS(rem)}})},
                   {"note", str(note)}}));
    };

    frame("three sorted lists; the heap holds one candidate from each");
    for (int i = 0; i < k; ++i) {
        push(lists[i][0], i);
        pos[i] = 1;
        frame("seed the heap with list " + to_string(i) + "'s first value, " +
              to_string(lists[i][0]));
    }
    while (!heap.empty()) {
        pair<int,int> top = heap.front();
        heap.erase(heap.begin());
        out.push_back(top.first);
        frame("the smallest candidate is " + to_string(top.first) + " from list " +
              to_string(top.second) + " - it is the next value overall, because every list is sorted");
        int li = top.second;
        if (pos[li] < lists[li].size()) {
            int v = lists[li][pos[li]++];
            push(v, li);
            frame("refill from list " + to_string(li) + ": push " + to_string(v));
        } else {
            frame("list " + to_string(li) + " is exhausted - the heap shrinks to " +
                  to_string(heap.size()));
        }
    }
    frame("merged " + to_string(out.size()) + " values; the heap never held more than " +
          to_string(k));

    cerr << "answer:"; for (size_t i = 0; i < out.size(); ++i) cerr << " " << out[i]; cerr << endl;
    T.dump(cout, obj({{"stackLabel", str("min-heap of candidates")}}));
    return 0;
}

/*
time:  O(n log k) for n total values across k lists
space: O(k)

notes to self:
the heap holds k entries, not n - that is the whole saving over concatenate
-then-sort, which is O(n log n).
*/
