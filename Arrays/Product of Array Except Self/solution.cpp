// Product of Array Except Self
// https://leetcode.com/problems/product-of-array-except-self/
//
// No division allowed. Everything to the left of i times everything to the
// right of i is exactly the answer for i, so two sweeps do it: one left to
// right accumulating prefixes, one right to left folding in the suffixes.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> a = {1, 2, 3, 4};
    const int n = (int)a.size();
    const int BLANK = INT_MIN;
    Trace T;

    vector<int> pre(n, BLANK), suf(n, BLANK), out(n, BLANK);
    auto frame = [&](int cur, const string& note) {
        vector<vector<int> > rows;
        rows.push_back(a); rows.push_back(pre); rows.push_back(suf); rows.push_back(out);
        vector<pair<int,int> > curCells;
        if (cur >= 0) for (int r = 0; r < 4; ++r) curCells.push_back(make_pair(r, cur));
        T.add(obj({{"cells", gridN(rows, BLANK)},
                   {"marks", marksP({{"is-current", curCells}})},
                   {"note", str(note)}}));
    };
    frame(-1, "two sweeps: prefix products, then suffix products");

    int run = 1;
    for (int i = 0; i < n; ++i) {
        pre[i] = run;
        frame(i, "prefix[" + to_string(i) + "] = product of everything before it = " + to_string(run));
        run *= a[i];
    }
    run = 1;
    for (int i = n - 1; i >= 0; --i) {
        suf[i] = run;
        frame(i, "suffix[" + to_string(i) + "] = product of everything after it = " + to_string(run));
        run *= a[i];
    }
    for (int i = 0; i < n; ++i) {
        out[i] = pre[i] * suf[i];
        frame(i, "answer[" + to_string(i) + "] = " + to_string(pre[i]) + " x " + to_string(suf[i]) +
                 " = " + to_string(out[i]));
    }
    frame(-1, "done - no division, two passes, O(n)");

    T.dump(cout, obj({{"rows", num(4)}, {"cols", num(n)},
                      {"rowLabels", arrS({"nums", "prefix", "suffix", "answer"})}}),
           {{"answer", arrI(out)}});
}
