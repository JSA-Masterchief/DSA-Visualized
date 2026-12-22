// Combination Sum II
// https://leetcode.com/problems/combination-sum-ii/
//
// Each candidate may be used once, and the input has duplicates. Sorting
// first makes both rules enforceable: advance the start index to use each
// element once, and skip a value equal to its predecessor at the same depth
// so the same combination is not produced twice.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static vector<int> cand;
static int target = 8;
static vector<int> cur;
static vector<string> results;

static void frame(int i, const string& cls, int sum, const string& note) {
    vector<string> chosen;
    for (size_t k = 0; k < cur.size(); ++k) chosen.push_back(to_string(cur[k]));
    T.add(obj({{"cells", arrI(cand)},
               {"marks", marks({{cls, one(i)}})},
               {"panels", obj({{"chosen", arrS(chosen)},
                               {"sum", num(sum)},
                               {"target", num(target)},
                               {"results", arrS(results)}})},
               {"note", str(note)}}));
}

static void rec(int start, int sum) {
    if (sum == target) {
        string j;
        for (size_t k = 0; k < cur.size(); ++k) j += (k ? "+" : "") + to_string(cur[k]);
        results.push_back(j);
        frame(-1, "is-done", sum, "sum hits " + to_string(target) + " - record " + j);
        return;
    }
    for (int i = start; i < (int)cand.size(); ++i) {
        if (i > start && cand[i] == cand[i - 1]) {
            frame(i, "is-block", sum,
                  to_string(cand[i]) + " repeats the previous candidate at this depth - skip it, or the same combination appears twice");
            continue;
        }
        if (sum + cand[i] > target) {
            frame(i, "is-block", sum,
                  to_string(sum) + " + " + to_string(cand[i]) + " overshoots " + to_string(target) +
                  " - and since the list is sorted, everything after it does too");
            break;
        }
        cur.push_back(cand[i]);
        frame(i, "is-current", sum + cand[i],
              "take " + to_string(cand[i]) + " - sum is now " + to_string(sum + cand[i]));
        rec(i + 1, sum + cand[i]);
        cur.pop_back();
        frame(i, "is-window", sum,
              "put " + to_string(cand[i]) + " back and try the next candidate");
    }
}

int main() {
    int raw[] = {10, 1, 2, 7, 6, 1, 5};
    for (int i = 0; i < 7; ++i) cand.push_back(raw[i]);
    sort(cand.begin(), cand.end());

    frame(-1, "is-current", 0,
          "sorted first: that is what lets duplicates be skipped and the overshoot cut off the rest");
    rec(0, 0);
    frame(-1, "is-current", 0,
          to_string(results.size()) + " distinct combinations sum to " + to_string(target));

    cerr << "answer: " << results.size() << " combinations" << endl;
    vector<string> cl;
    for (size_t i = 0; i < cand.size(); ++i) cl.push_back(to_string(i));
    T.dump(cout, obj({{"rows", num(1)}, {"cols", num((int)cand.size())}, {"colLabels", arrS(cl)}}));
    return 0;
}

/*
time:  O(2^n) in the worst case
space: O(n) of recursion depth

notes to self:
the duplicate guard is `i > start`, not `i > 0`. With `i > 0` a legitimate
repeat at a deeper level - two 1s in the same combination - gets suppressed.
*/
