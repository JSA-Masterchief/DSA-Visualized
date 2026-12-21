// House Robber
// https://leetcode.com/problems/house-robber/
//
// You cannot rob two adjacent houses. At each house the choice is only:
// skip it and keep the previous best, or rob it and add the best from two
// houses back. dp[i] = max(dp[i-1], dp[i-2] + nums[i]).
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> a = {2, 7, 9, 3, 1};
    const int n = (int)a.size();
    const int BLANK = INT_MIN;
    Trace T;

    vector<int> dp(n, BLANK);
    auto frame = [&](int cur, const vector<int>& src, const string& note) {
        vector<vector<int> > rows;
        rows.push_back(a); rows.push_back(dp);
        vector<pair<int,int> > curC, srcC;
        if (cur >= 0) { curC.push_back(make_pair(0, cur)); curC.push_back(make_pair(1, cur)); }
        for (size_t i = 0; i < src.size(); ++i) srcC.push_back(make_pair(1, src[i]));
        T.add(obj({{"cells", gridN(rows, BLANK)},
                   {"marks", marksP({{"is-current", curC}, {"is-src", srcC}})},
                   {"note", str(note)}}));
    };

    frame(-1, vector<int>(), "dp[i] = the most you can take from the first i+1 houses");
    dp[0] = a[0];
    frame(0, vector<int>(), "only one house: take it - dp[0] = " + to_string(dp[0]));
    if (n > 1) {
        dp[1] = max(a[0], a[1]);
        frame(1, vector<int>(), "two houses, adjacent - take the bigger: dp[1] = " + to_string(dp[1]));
    }
    for (int i = 2; i < n; ++i) {
        int skip = dp[i - 1], rob = dp[i - 2] + a[i];
        frame(i, two(i - 2, i - 1),
              "house " + to_string(i) + ": skip it keeps " + to_string(skip) +
              ", robbing it gives " + to_string(dp[i - 2]) + " + " + to_string(a[i]) +
              " = " + to_string(rob));
        dp[i] = max(skip, rob);
        frame(i, two(i - 2, i - 1),
              (rob > skip ? "robbing wins" : "skipping wins") + string(" - dp[") +
              to_string(i) + "] = " + to_string(dp[i]));
    }
    frame(n - 1, vector<int>(), "most that can be taken: " + to_string(dp[n - 1]));

    T.dump(cout, obj({{"rows", num(2)}, {"cols", num(n)},
                      {"rowLabels", arrS({"house", "dp"})}}),
           {{"answer", num(dp[n - 1])}});
}
