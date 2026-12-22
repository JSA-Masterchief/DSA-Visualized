// H-Index
// https://leetcode.com/problems/h-index/
//
// Sort descending and walk: after reading i+1 papers, each has at least
// citations[i] citations. The h-index is the largest i+1 that is still
// no greater than citations[i].
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int solve(vector<int> c) {
    sort(c.begin(), c.end(), greater<int>());
    int h = 0;
    for (int i = 0; i < (int)c.size(); ++i)
        if (c[i] >= i + 1) h = i + 1; else break;
    return h;
}

int main() {
    vector<int> c;
    int raw[] = {3, 0, 6, 1, 5};
    for (int i = 0; i < 5; ++i) c.push_back(raw[i]);
    sort(c.begin(), c.end(), greater<int>());
    int n = (int)c.size();

    int h = 0;
    T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>(0))},
               {"note", str("sorted descending - now the i-th paper has at least as many citations as every paper after it")}}));
    for (int i = 0; i < n; ++i) {
        bool ok = (c[i] >= i + 1);
        T.add(obj({{"action", str("compare")}, {"indices", arrI(one(i))},
                   {"note", str("the first " + to_string(i + 1) + " papers each have at least " +
                               to_string(c[i]) + " citations - is " + to_string(c[i]) + " >= " +
                               to_string(i + 1) + "? " + (ok ? "yes" : "no"))}}));
        if (!ok) {
            T.add(obj({{"action", str("discard")}, {"range", arrI(two(i, n - 1))},
                       {"note", str("from here on the counts are too small - nothing past this helps")}}));
            break;
        }
        h = i + 1;
        T.add(obj({{"action", str("lock")}, {"indices", arrI(one(i))},
                   {"note", str("h is now " + to_string(h))}}));
    }
    T.add(obj({{"action", str("found")}, {"index", num(max(0, h - 1))},
               {"note", str("h-index = " + to_string(h) + ": " + to_string(h) +
                           " papers with at least " + to_string(h) + " citations each")}}));

    cerr << "answer: " << solve(c) << endl;
    T.dump(cout, obj({{"array", arrI(c)}}), {{"answer", num(h)}});
    return 0;
}

/*
time:  O(n log n), or O(n) with counting sort since h <= n
space: O(1)

notes to self:
the loop can stop at the first failure - after a descending sort, once
c[i] < i+1 it stays that way.
*/
