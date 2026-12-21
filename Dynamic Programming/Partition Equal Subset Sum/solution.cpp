// Partition Equal Subset Sum
// https://leetcode.com/problems/partition-equal-subset-sum/
//
// If the total is odd there is no answer at all. Otherwise this is a 0/1
// knapsack asking whether some subset hits exactly total/2. Iterating the
// capacity DOWNWARDS is what stops a single item being used twice.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> a = {1, 5, 11, 5};
    Trace T;

    int total = 0;
    for (size_t i = 0; i < a.size(); ++i) total += a[i];
    const int half = total / 2;

    vector<int> dp(half + 1, 0);
    dp[0] = 1;
    auto frame = [&](int cur, int src, const string& note) {
        vector<vector<int> > rows; rows.push_back(dp);
        vector<pair<int,int> > curC, srcC;
        if (cur >= 0) curC.push_back(make_pair(0, cur));
        if (src >= 0) srcC.push_back(make_pair(0, src));
        T.add(obj({{"cells", grid(rows)},
                   {"marks", marksP({{"is-current", curC}, {"is-src", srcC}})},
                   {"panels", obj({{"numbers", arrI(a)}, {"target", num(half)}})},
                   {"note", str(note)}}));
    };

    if (total % 2 != 0) {
        frame(-1, -1, "total " + to_string(total) + " is odd - no equal split is possible");
    } else {
        frame(0, -1, "total is " + to_string(total) + ", so look for a subset summing to " +
                     to_string(half) + ". dp[0] is reachable with nothing chosen");
        for (size_t k = 0; k < a.size(); ++k) {
            int v = a[k];
            frame(-1, -1, "consider the number " + to_string(v) +
                          " - sweep capacities DOWNWARD so it cannot be reused");
            for (int c = half; c >= v; --c) {
                if (dp[c - v] && !dp[c]) {
                    dp[c] = 1;
                    frame(c, c - v, to_string(c - v) + " was reachable, so adding " + to_string(v) +
                                    " makes " + to_string(c) + " reachable");
                }
            }
        }
        frame(half, -1, dp[half] ? "sum " + to_string(half) + " is reachable - the set splits evenly"
                                 : "sum " + to_string(half) + " is unreachable - no equal split");
    }

    vector<string> cl;
    for (int c = 0; c <= half; ++c) cl.push_back(to_string(c));
    T.dump(cout, obj({{"rows", num(1)}, {"cols", num(half + 1)}, {"colLabels", arrS(cl)}}),
           {{"total", num(total)}, {"canPartition", boolean(total % 2 == 0 && dp[half] == 1)}});
}
