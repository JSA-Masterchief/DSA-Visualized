// 0/1 Knapsack
// Each item is taken whole or not at all. dp[i][w] = the best value using
// the first i items within capacity w. Either skip item i, or take it and
// add its value to the best for the remaining capacity.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> wt = {1, 3, 4, 5};
    vector<int> val = {1, 4, 5, 7};
    const int n = (int)wt.size(), W = 7;
    Trace T;

    vector<vector<int> > dp(n + 1, vector<int>(W + 1, 0));
    // Separate display grid so uncomputed cells stay blank.
    vector<vector<int> > shown(n + 1, vector<int>(W + 1, INT_MIN));
    for (int w = 0; w <= W; ++w) shown[0][w] = 0;
    auto frame = [&](int r, int c, const vector<pair<int,int> >& src, const string& note) {
        T.add(obj({{"cells", gridN(shown, INT_MIN)},
                   {"marks", marksP({{"is-current", oneP(r, c)}, {"is-src", src}})},
                   {"panels", obj({{"weights", arrI(wt)}, {"values", arrI(val)}})},
                   {"note", str(note)}}));
    };
    frame(-1, -1, vector<pair<int,int> >(), "row 0 is all zero - no items means no value");

    for (int i = 1; i <= n; ++i) {
        for (int w = 0; w <= W; ++w) {
            vector<pair<int,int> > src;
            src.push_back(make_pair(i - 1, w));
            if (wt[i - 1] > w) {
                dp[i][w] = dp[i - 1][w]; shown[i][w] = dp[i][w];
                frame(i, w, src, "item " + to_string(i) + " weighs " + to_string(wt[i - 1]) +
                                 ", too heavy for capacity " + to_string(w) + " - carry the row above down");
            } else {
                int skip = dp[i - 1][w];
                int take = dp[i - 1][w - wt[i - 1]] + val[i - 1];
                src.push_back(make_pair(i - 1, w - wt[i - 1]));
                dp[i][w] = max(skip, take); shown[i][w] = dp[i][w];
                frame(i, w, src, "capacity " + to_string(w) + ": skip = " + to_string(skip) +
                                 ", take = " + to_string(dp[i - 1][w - wt[i - 1]]) + " + " +
                                 to_string(val[i - 1]) + " = " + to_string(take) + " -> " +
                                 to_string(dp[i][w]));
            }
        }
    }
    frame(n, W, vector<pair<int,int> >(), "best value within capacity " + to_string(W) +
                                          " is " + to_string(dp[n][W]));

    vector<string> rl, cl;
    rl.push_back("-");
    for (int i = 0; i < n; ++i) rl.push_back("w" + to_string(wt[i]) + "/v" + to_string(val[i]));
    for (int w = 0; w <= W; ++w) cl.push_back(to_string(w));
    T.dump(cout, obj({{"rows", num(n + 1)}, {"cols", num(W + 1)},
                      {"rowLabels", arrS(rl)}, {"colLabels", arrS(cl)}}),
           {{"capacity", num(W)}, {"answer", num(dp[n][W])}});
}
