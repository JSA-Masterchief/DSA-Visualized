// Contiguous Array
// https://leetcode.com/problems/contiguous-array/
//
// Count a 0 as -1. Then "equally many 0s and 1s" becomes "running sum
// returns to a value it has had before", and the distance between the two
// occurrences is the length of a balanced stretch.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int solve(const vector<int>& a) {
    map<int,int> first;
    first[0] = -1;
    int run = 0, best = 0;
    for (int i = 0; i < (int)a.size(); ++i) {
        run += a[i] ? 1 : -1;
        if (first.count(run)) best = max(best, i - first[run]);
        else first[run] = i;
    }
    return best;
}

int main() {
    vector<int> a;
    int raw[] = {0, 1, 0, 0, 1, 1, 0, 1, 1};
    for (int i = 0; i < 9; ++i) a.push_back(raw[i]);
    int n = (int)a.size();
    const int BLANK = INT_MIN;

    map<int,int> first;
    first[0] = -1;
    int run = 0, best = 0, bestL = 0;
    vector<int> runs(n, BLANK);

    auto seen = [&]() {
        vector<string> v;
        for (map<int,int>::iterator it = first.begin(); it != first.end(); ++it)
            v.push_back("sum " + to_string(it->first) + " first at " + to_string(it->second));
        return v;
    };
    auto frame = [&](int i, const string& cls, const string& note) {
        vector<int> span;
        if (best) for (int k = bestL; k < bestL + best; ++k) span.push_back(k);
        T.add(obj({{"cells", arrN(runs, BLANK)},
                   {"marks", marks({{"is-done", span}, {cls, one(i)}})},
                   {"panels", obj({{"running sum", num(run)},
                                   {"longest", num(best)},
                                   {"first seen", arrS(seen())}})},
                   {"note", str(note)}}));
    };

    frame(-1, "is-current",
          "treat 0 as -1; then a balanced stretch is one where the running sum does not change");
    for (int i = 0; i < n; ++i) {
        run += a[i] ? 1 : -1;
        runs[i] = run;
        frame(i, "is-current",
              "a[" + to_string(i) + "] = " + to_string(a[i]) + " counts as " +
              (a[i] ? "+1" : "-1") + " - running sum is " + to_string(run));
        if (first.count(run)) {
            int len = i - first[run];
            if (len > best) {
                best = len; bestL = first[run] + 1;
                frame(i, "is-ok",
                      "sum " + to_string(run) + " was last seen at index " + to_string(first[run]) +
                      " - everything between balances out, length " + to_string(len) + " (a new best)");
            } else {
                frame(i, "is-window",
                      "sum " + to_string(run) + " seen before at " + to_string(first[run]) +
                      " - a balanced stretch of length " + to_string(len) + ", not longer than " +
                      to_string(best));
            }
        } else {
            first[run] = i;
            frame(i, "is-compare",
                  "sum " + to_string(run) + " is new - record index " + to_string(i) +
                  " as its first occurrence");
        }
    }
    frame(-1, "is-current",
          "longest balanced stretch: " + to_string(best) + " elements, starting at index " +
          to_string(bestL));

    cerr << "answer: " << solve(a) << endl;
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
only the FIRST index of each running sum is stored - a later one would give
a shorter stretch. And sum 0 must be seeded at index -1, or a prefix that is
itself balanced is missed.
*/
