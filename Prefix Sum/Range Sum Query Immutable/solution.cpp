// Range Sum Query - Immutable
// https://leetcode.com/problems/range-sum-query-immutable/
//
// Build P[i] = sum of the first i elements once; then sum(l..r) is
// P[r+1] - P[l]. The array never changes, so the precomputation is paid for
// after about two queries.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int main() {
    vector<int> a;
    int raw[] = {-2, 0, 3, -5, 2, -1};
    for (int i = 0; i < 6; ++i) a.push_back(raw[i]);
    int n = (int)a.size();
    const int BLANK = INT_MIN;

    vector<int> P(n + 1, 0);
    vector<int> shown(n + 1, BLANK);
    shown[0] = 0;

    auto frame = [&](const vector<int>& hot, const vector<int>& src, const string& panel,
                     const string& note) {
        T.add(obj({{"cells", arrN(shown, BLANK)},
                   {"marks", marks({{"is-compare", src}, {"is-current", hot}})},
                   {"panels", obj({{"phase", str(panel)}})},
                   {"note", str(note)}}));
    };

    frame(one(0), vector<int>(), "build",
          "P[0] = 0 - the empty prefix. That padding slot is what removes the special case at l = 0");
    for (int i = 1; i <= n; ++i) {
        P[i] = P[i - 1] + a[i - 1];
        shown[i] = P[i];
        frame(one(i), one(i - 1), "build",
              "P[" + to_string(i) + "] = P[" + to_string(i - 1) + "] + a[" + to_string(i - 1) +
              "] = " + to_string(P[i - 1]) + " + " + to_string(a[i - 1]) + " = " + to_string(P[i]));
    }
    frame(vector<int>(), vector<int>(), "built", "one pass done - every query is now two lookups");

    int qs[3][2] = {{0, 2}, {2, 5}, {1, 4}};
    for (int q = 0; q < 3; ++q) {
        int l = qs[q][0], r = qs[q][1];
        int ans = P[r + 1] - P[l];
        frame(two(r + 1, l), vector<int>(), "query",
              "sum(" + to_string(l) + ".." + to_string(r) + ") = P[" + to_string(r + 1) +
              "] - P[" + to_string(l) + "] = " + to_string(P[r + 1]) + " - " + to_string(P[l]) +
              " = " + to_string(ans));
        int chk = 0;
        for (int k = l; k <= r; ++k) chk += a[k];
        cerr << "sum(" << l << ".." << r << ") = " << ans << " (brute force " << chk << ")" << endl;
    }
    frame(vector<int>(), vector<int>(), "done",
          "every query cost O(1); scanning the range would have cost O(n) each time");

    vector<string> cl;
    cl.push_back("P0");
    for (int i = 1; i <= n; ++i) cl.push_back("P" + to_string(i) + " (a" + to_string(i - 1) + "=" +
                                              to_string(a[i - 1]) + ")");
    T.dump(cout, obj({{"rows", num(1)}, {"cols", num(n + 1)}, {"colLabels", arrS(cl)}}));
    return 0;
}

/*
time:  O(n) once, then O(1) per query
space: O(n)

notes to self:
P has n+1 entries, not n. With P[i] = sum of the first i elements the query
is P[r+1] - P[l] and l = 0 needs no special case.
*/
