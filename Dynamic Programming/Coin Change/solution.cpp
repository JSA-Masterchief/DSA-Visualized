// Coin Change
// https://leetcode.com/problems/coin-change/
//
// dp[v] = the fewest coins making value v. For each value, try every coin:
// using coin c costs 1 + dp[v - c]. Build upwards from 0 so every smaller
// answer is already known. Greedy fails here - 6 from {1,3,4} needs 3+3,
// not 4+1+1.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> coins = {1, 3, 4};
    const int target = 6;
    const int INF = 1000000;
    Trace T;

    vector<int> dp(target + 1, INF);
    dp[0] = 0;
    auto show = [&]() {
        vector<int> row;
        for (int v = 0; v <= target; ++v) row.push_back(dp[v] >= INF ? INT_MIN : dp[v]);
        return row;
    };
    auto frame = [&](int cur, const vector<int>& src, const string& note) {
        vector<vector<int> > rows;
        rows.push_back(show());
        vector<pair<int,int> > curC, srcC;
        if (cur >= 0) curC.push_back(make_pair(0, cur));
        for (size_t i = 0; i < src.size(); ++i) srcC.push_back(make_pair(0, src[i]));
        T.add(obj({{"cells", gridN(rows, INT_MIN)},
                   {"marks", marksP({{"is-current", curC}, {"is-src", srcC}})},
                   {"panels", obj({{"coins", arrI(coins)}})},
                   {"note", str(note)}}));
    };

    frame(0, vector<int>(), "dp[0] = 0 - making nothing takes no coins");
    for (int v = 1; v <= target; ++v) {
        frame(v, vector<int>(), "what is the cheapest way to make " + to_string(v) + "?");
        for (size_t k = 0; k < coins.size(); ++k) {
            int c = coins[k];
            if (c > v) {
                frame(v, vector<int>(), "coin " + to_string(c) + " is bigger than " +
                                        to_string(v) + " - skip");
                continue;
            }
            int cand = dp[v - c] >= INF ? INF : dp[v - c] + 1;
            if (cand < dp[v]) {
                dp[v] = cand;
                frame(v, one(v - c), "use coin " + to_string(c) + ": 1 + dp[" + to_string(v - c) +
                                     "] = " + to_string(cand) + " - better, so dp[" + to_string(v) +
                                     "] = " + to_string(dp[v]));
            } else {
                frame(v, one(v - c), "use coin " + to_string(c) + ": 1 + dp[" + to_string(v - c) +
                                     "] = " + to_string(cand) + " - not better than " +
                                     to_string(dp[v]));
            }
        }
    }
    frame(target, vector<int>(), "fewest coins for " + to_string(target) + " is " +
                                 to_string(dp[target]) + " - note greedy would have taken 4 first and needed 3 coins");

    vector<string> cl;
    for (int v = 0; v <= target; ++v) cl.push_back(to_string(v));
    T.dump(cout, obj({{"rows", num(1)}, {"cols", num(target + 1)}, {"colLabels", arrS(cl)}}),
           {{"target", num(target)}, {"answer", num(dp[target] >= INF ? -1 : dp[target])}});
}
