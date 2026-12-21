// Min Cost Climbing Stairs
// https://leetcode.com/problems/min-cost-climbing-stairs/
//
// Reaching step i costs the cheaper of arriving from i-1 or i-2, plus
// whatever that step charged. You may start at either of the first two
// steps, and the top is one past the last step.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> cost = {10, 15, 20, 17, 2, 8};
    const int n = (int)cost.size();
    const int BLANK = INT_MIN;
    Trace T;

    vector<int> show = cost; show.push_back(0);        // the top
    vector<int> dp(n + 1, BLANK);
    auto frame = [&](int cur, const vector<int>& src, const string& note) {
        vector<vector<int> > rows;
        rows.push_back(show); rows.push_back(dp);
        vector<pair<int,int> > c, s;
        if (cur >= 0) { c.push_back(make_pair(0, cur)); c.push_back(make_pair(1, cur)); }
        for (size_t i = 0; i < src.size(); ++i) s.push_back(make_pair(1, src[i]));
        T.add(obj({{"cells", gridN(rows, BLANK)},
                   {"marks", marksP({{"is-current", c}, {"is-src", s}})},
                   {"note", str(note)}}));
    };

    dp[0] = 0; dp[1] = 0;
    frame(0, vector<int>(), "you may start on step 0 or step 1 for free");
    frame(1, vector<int>(), "so dp[0] and dp[1] are both 0");
    for (int i = 2; i <= n; ++i) {
        int viaOne = dp[i - 1] + cost[i - 1];
        int viaTwo = dp[i - 2] + cost[i - 2];
        dp[i] = min(viaOne, viaTwo);
        frame(i, two(i - 2, i - 1),
              "to reach " + to_string(i) + ": from " + to_string(i - 1) + " costs " +
              to_string(viaOne) + ", from " + to_string(i - 2) + " costs " + to_string(viaTwo) +
              " -> " + to_string(dp[i]));
    }
    frame(n, vector<int>(), "the top is one past the last step - minimum cost " + to_string(dp[n]));

    vector<string> cl;
    for (int i = 0; i < n; ++i) cl.push_back(to_string(i));
    cl.push_back("top");
    T.dump(cout, obj({{"rows", num(2)}, {"cols", num(n + 1)},
                      {"rowLabels", arrS({"cost", "dp"})}, {"colLabels", arrS(cl)}}),
           {{"answer", num(dp[n])}});
}
