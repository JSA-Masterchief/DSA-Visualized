// Longest Increasing Subsequence
// https://leetcode.com/problems/longest-increasing-subsequence/
//
// dp[i] = the longest increasing subsequence ENDING at i. For each i look
// back at every smaller earlier value and extend the best of them. The
// answer is the largest dp entry, not necessarily the last one.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> a = {10, 9, 2, 5, 3, 7, 101, 18};
    const int n = (int)a.size();
    const int BLANK = INT_MIN;
    Trace T;

    vector<int> dp(n, BLANK);
    auto frame = [&](int cur, int src, const string& note) {
        vector<vector<int> > rows;
        rows.push_back(a); rows.push_back(dp);
        vector<pair<int,int> > curC, srcC;
        if (cur >= 0) { curC.push_back(make_pair(0, cur)); curC.push_back(make_pair(1, cur)); }
        if (src >= 0) { srcC.push_back(make_pair(0, src)); srcC.push_back(make_pair(1, src)); }
        T.add(obj({{"cells", gridN(rows, BLANK)},
                   {"marks", marksP({{"is-current", curC}, {"is-src", srcC}})},
                   {"note", str(note)}}));
    };

    frame(-1, -1, "dp[i] is the longest increasing run that ENDS at index i");
    for (int i = 0; i < n; ++i) {
        dp[i] = 1;
        frame(i, -1, "start dp[" + to_string(i) + "] at 1 - the element alone");
        for (int j = 0; j < i; ++j) {
            if (a[j] < a[i] && dp[j] + 1 > dp[i]) {
                dp[i] = dp[j] + 1;
                frame(i, j, to_string(a[j]) + " < " + to_string(a[i]) + " - extend dp[" +
                            to_string(j) + "] to get " + to_string(dp[i]));
            } else if (a[j] < a[i]) {
                frame(i, j, to_string(a[j]) + " < " + to_string(a[i]) + " but dp[" + to_string(j) +
                            "] + 1 = " + to_string(dp[j] + 1) + " is no better than " + to_string(dp[i]));
            }
        }
    }
    int best = 0, bi = 0;
    for (int i = 0; i < n; ++i) if (dp[i] > best) { best = dp[i]; bi = i; }
    frame(bi, -1, "the answer is the LARGEST dp value (" + to_string(best) +
                  "), not the last one - here it ends at index " + to_string(bi));

    T.dump(cout, obj({{"rows", num(2)}, {"cols", num(n)},
                      {"rowLabels", arrS({"nums", "dp"})}}),
           {{"answer", num(best)}});
}
