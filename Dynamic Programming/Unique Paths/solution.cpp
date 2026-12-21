// Unique Paths
// https://leetcode.com/problems/unique-paths/
//
// Moving only right or down, the number of ways to reach a square is the
// ways to reach the one above plus the one to the left - there is no other
// way in. The top row and left column are all 1: only one straight path.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    const int R = 3, C = 5;
    const int BLANK = INT_MIN;
    Trace T;

    vector<vector<int> > dp(R, vector<int>(C, BLANK));
    auto frame = [&](int r, int c, const vector<pair<int,int> >& src, const string& note) {
        T.add(obj({{"cells", gridN(dp, BLANK)},
                   {"marks", marksP({{"is-current", oneP(r, c)}, {"is-src", src}})},
                   {"note", str(note)}}));
    };

    frame(-1, -1, vector<pair<int,int> >(), "start top-left, finish bottom-right, moving only right or down");
    for (int c = 0; c < C; ++c) {
        dp[0][c] = 1;
        frame(0, c, vector<pair<int,int> >(), "top row: only one way to get here - keep going right");
    }
    for (int r = 1; r < R; ++r) {
        dp[r][0] = 1;
        frame(r, 0, vector<pair<int,int> >(), "left column: only one way - keep going down");
    }
    for (int r = 1; r < R; ++r) {
        for (int c = 1; c < C; ++c) {
            vector<pair<int,int> > src;
            src.push_back(make_pair(r - 1, c));
            src.push_back(make_pair(r, c - 1));
            dp[r][c] = dp[r - 1][c] + dp[r][c - 1];
            frame(r, c, src, "from above " + to_string(dp[r - 1][c]) + " + from the left " +
                             to_string(dp[r][c - 1]) + " = " + to_string(dp[r][c]));
        }
    }
    frame(R - 1, C - 1, vector<pair<int,int> >(), to_string(dp[R - 1][C - 1]) +
                                                  " distinct paths across a " + to_string(R) + "x" +
                                                  to_string(C) + " grid");

    vector<string> rl, cl;
    for (int r = 0; r < R; ++r) rl.push_back("r" + to_string(r));
    for (int c = 0; c < C; ++c) cl.push_back("c" + to_string(c));
    T.dump(cout, obj({{"rows", num(R)}, {"cols", num(C)},
                      {"rowLabels", arrS(rl)}, {"colLabels", arrS(cl)}}),
           {{"answer", num(dp[R - 1][C - 1])}});
}
