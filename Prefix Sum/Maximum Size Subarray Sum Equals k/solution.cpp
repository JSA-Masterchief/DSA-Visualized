// Maximum Size Subarray Sum Equals k
// https://leetcode.com/problems/maximum-size-subarray-sum-equals-k/
//
// A subarray sums to k exactly when two prefix sums differ by k. Store the
// FIRST index at which each prefix sum occurred, and the longest such
// subarray falls out of a single pass.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int main() {
    vector<int> a;
    int input[] = {1, -1, 5, -2, 3, 2, -1};
    for (int i = 0; i < 7; ++i) a.push_back(input[i]);
    int n = (int)a.size(), k = 3;
    const int BLANK = INT_MIN;

    map<long long,int> first;
    first[0] = -1;
    long long run = 0;
    int best = 0, bestL = 0;
    vector<int> runs(n, BLANK);

    auto seen = [&]() {
        vector<string> v;
        for (map<long long,int>::iterator it = first.begin(); it != first.end(); ++it)
            v.push_back("prefix " + to_string(it->first) + " first at " + to_string(it->second));
        return v;
    };
    auto frame = [&](int i, const string& cls, const string& note) {
        vector<int> span;
        for (int q = bestL; q < bestL + best; ++q) span.push_back(q);
        T.add(obj({{"cells", arrN(runs, BLANK)},
                   {"marks", marks({{"is-done", span}, {cls, one(i)}})},
                   {"panels", obj({{"running sum", num(run)},
                                   {"target k", num(k)},
                                   {"longest", num(best)},
                                   {"first seen", arrS(seen())}})},
                   {"note", str(note)}}));
    };

    frame(-1, "is-current",
          "a subarray sums to " + to_string(k) + " exactly when two prefix sums differ by " +
          to_string(k));
    for (int i = 0; i < n; ++i) {
        run += a[i];
        runs[i] = (int)run;
        frame(i, "is-current",
              "a[" + to_string(i) + "] = " + to_string(a[i]) + " - prefix sum is now " +
              to_string(run));
        long long want = run - k;
        if (first.count(want)) {
            int len = i - first[want];
            if (len > best) {
                best = len; bestL = first[want] + 1;
                frame(i, "is-ok",
                      "prefix " + to_string(want) + " was seen at index " + to_string(first[want]) +
                      " - everything after it sums to " + to_string(k) + ", length " +
                      to_string(len) + " (a new best)");
            } else {
                frame(i, "is-window",
                      "prefix " + to_string(want) + " seen at " + to_string(first[want]) +
                      " - a valid subarray of length " + to_string(len) + ", but not longer than " +
                      to_string(best));
            }
        } else {
            frame(i, "is-compare",
                  "no earlier prefix equals " + to_string(want) +
                  ", so no subarray ending here sums to " + to_string(k));
        }
        if (!first.count(run)) {
            first[run] = i;
            frame(i, "is-compare",
                  "record prefix " + to_string(run) + " as first seen at index " + to_string(i) +
                  " - only the first, since a later one gives a shorter subarray");
        }
    }
    frame(-1, "is-current",
          best ? "longest subarray summing to " + to_string(k) + ": " + to_string(best) +
                 " elements from index " + to_string(bestL)
               : "no subarray sums to " + to_string(k));

    cerr << "answer: " << best << endl;
    vector<string> cl;
    for (int i = 0; i < n; ++i) cl.push_back(to_string(a[i]));
    T.dump(cout, obj({{"rows", num(1)}, {"cols", num(n)}, {"colLabels", arrS(cl)}}),
           {{"answer", num(best)}});
    return 0;
}

/*
time:  O(n)
space: O(n)

notes to self:
prefix 0 is seeded at index -1 so a subarray starting at 0 is found, and
only the FIRST occurrence of each prefix is stored because a later one can
only produce a shorter answer.
*/
