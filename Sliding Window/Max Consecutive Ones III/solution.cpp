// Max Consecutive Ones III
// https://leetcode.com/problems/max-consecutive-ones-iii/
//
// "At most k zeros inside the window" is the invariant. Grow the right edge
// freely; whenever the window holds too many zeros, walk the left edge in
// until it holds k again. The widest it ever gets is the answer.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int solve(const vector<int>& a, int k) {
    int l = 0, zeros = 0, best = 0;
    for (int r = 0; r < (int)a.size(); ++r) {
        if (a[r] == 0) ++zeros;
        while (zeros > k) { if (a[l] == 0) --zeros; ++l; }
        best = max(best, r - l + 1);
    }
    return best;
}

int main() {
    vector<int> a;
    int raw[] = {1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0};
    for (int i = 0; i < 11; ++i) a.push_back(raw[i]);
    int k = 2, n = (int)a.size();

    int l = 0, zeros = 0, best = 0, bestL = 0;
    T.add(obj({{"action", str("window")}, {"left", num(0)}, {"right", num(0)},
               {"note", str("widest run of 1s if at most " + to_string(k) +
                           " zeros may be flipped")}}));
    for (int r = 0; r < n; ++r) {
        if (a[r] == 0) ++zeros;
        T.add(obj({{"action", str("compare")}, {"indices", arrI(one(r))},
                   {"note", str("a[" + to_string(r) + "] = " + to_string(a[r]) +
                               (a[r] == 0 ? " - the window now holds " + to_string(zeros) + " zero(s)"
                                          : " - a free 1"))}}));
        while (zeros > k) {
            T.add(obj({{"action", str("compare")}, {"indices", arrI(one(l))},
                       {"note", str(to_string(zeros) + " zeros is more than " + to_string(k) +
                                   " - drop a[" + to_string(l) + "] = " + to_string(a[l]) +
                                   " from the left")}}));
            if (a[l] == 0) --zeros;
            ++l;
        }
        T.add(obj({{"action", str("window")}, {"left", num(l)}, {"right", num(r)},
                   {"note", str("window [" + to_string(l) + ", " + to_string(r) + "] has " +
                               to_string(zeros) + " zero(s), width " + to_string(r - l + 1))}}));
        if (r - l + 1 > best) {
            best = r - l + 1; bestL = l;
            T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>(0))},
                       {"note", str("widest so far: " + to_string(best))}}));
        }
    }
    vector<int> span;
    for (int i = bestL; i < bestL + best; ++i) span.push_back(i);
    T.add(obj({{"action", str("lock")}, {"indices", arrI(span)},
               {"note", str("answer: " + to_string(best) + " consecutive 1s, flipping at most " +
                           to_string(k) + " zeros")}}));

    cerr << "answer: " << solve(a, k) << endl;
    T.dump(cout, obj({{"array", arrI(a)}}), {{"answer", num(best)}});
    return 0;
}

/*
time:  O(n) - the left edge only moves forward
space: O(1)

notes to self:
the window never shrinks below its best width, which is why a simple
`best = max(best, width)` suffices and no separate bookkeeping is needed.
*/
