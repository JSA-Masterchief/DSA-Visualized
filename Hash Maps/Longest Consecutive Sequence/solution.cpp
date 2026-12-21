// Longest Consecutive Sequence
// https://leetcode.com/problems/longest-consecutive-sequence/
//
// Put everything in a set, then only start counting from a value whose
// predecessor is absent - that is the true start of a run. Each value is
// walked at most once across all runs, so the whole thing is O(n) without
// sorting.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> a = {100, 4, 200, 1, 3, 2};
    const int n = (int)a.size();
    Trace T;

    set<int> s(a.begin(), a.end());
    auto setPanel = [&]() {
        vector<int> v(s.begin(), s.end());
        return arrI(v);
    };
    int best = 0;
    vector<int> bestIdx;

    T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>())},
               {"panels", obj({{"set", setPanel()}})},
               {"note", str("every value in a hash set - lookups are now O(1)")}}));
    for (int i = 0; i < n; ++i) {
        if (s.count(a[i] - 1)) {
            T.add(obj({{"action", str("compare")}, {"indices", arrI(one(i))},
                       {"panels", obj({{"set", setPanel()}})},
                       {"note", str(to_string(a[i]) + " has " + to_string(a[i] - 1) +
                                    " before it - not a run start, skip it")}}));
            continue;
        }
        T.add(obj({{"action", str("visit")}, {"index", num(i)},
                   {"panels", obj({{"set", setPanel()}})},
                   {"note", str(to_string(a[i] - 1) + " is absent, so " + to_string(a[i]) +
                                " starts a run - count upward")}}));
        int len = 1, cur = a[i];
        vector<int> idx; idx.push_back(i);
        while (s.count(cur + 1)) {
            ++cur; ++len;
            for (int j = 0; j < n; ++j) if (a[j] == cur) idx.push_back(j);
            T.add(obj({{"action", str("window")}, {"left", num(0)}, {"right", num(0)},
                       {"panels", obj({{"set", setPanel()}, {"run length", num(len)}})},
                       {"note", str(to_string(cur) + " is present too - the run is now " +
                                    to_string(len) + " long")}}));
        }
        if (len > best) { best = len; bestIdx = idx; }
        T.add(obj({{"action", str("lock")}, {"indices", arrI(idx)},
                   {"panels", obj({{"set", setPanel()}, {"longest", num(best)}})},
                   {"note", str("run starting at " + to_string(a[i]) + " has length " +
                                to_string(len) + " (best so far " + to_string(best) + ")")}}));
    }
    T.add(obj({{"action", str("lock")}, {"indices", arrI(bestIdx)},
               {"panels", obj({{"longest", num(best)}})},
               {"note", str("longest consecutive run is " + to_string(best) +
                            " - and no sorting was needed")}}));

    T.dump(cout, obj({{"array", arrI(a)}}), {{"answer", num(best)}});
}
