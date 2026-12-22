// Unique Paths II  (with obstacles)
// https://leetcode.com/problems/unique-paths-ii/
//
// Same recurrence as Unique Paths - ways from above plus ways from the left
// - with one extra rule: an obstacle has zero ways, and that zero
// propagates on its own through the rest of the grid.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static const int R = 4, C = 5;
static int block[R][C] = {
    {0, 0, 0, 0, 0},
    {0, 1, 0, 1, 0},
    {0, 0, 0, 0, 0},
    {1, 0, 1, 0, 0}
};

int main() {
    const int BLANK = INT_MIN;
    vector<vector<int> > dp(R, vector<int>(C, 0));
    vector<vector<int> > shown(R, vector<int>(C, BLANK));

    vector<pair<int,int> > walls;
    for (int r = 0; r < R; ++r)
        for (int c = 0; c < C; ++c)
            if (block[r][c]) walls.push_back(make_pair(r, c));

    auto frame = [&](const vector<pair<int,int> >& hot, const vector<pair<int,int> >& src,
                     const string& note) {
        T.add(obj({{"cells", gridN(shown, BLANK)},
                   {"marks", marksP({{"is-block", walls}, {"is-compare", src},
                                     {"is-current", hot}})},
                   {"panels", obj({{"moves", str("right or down only")}})},
                   {"note", str(note)}}));
    };

    frame(vector<pair<int,int> >(), vector<pair<int,int> >(),
          "count paths from the top-left to the bottom-right, moving only right or down");
    for (int r = 0; r < R; ++r) {
        for (int c = 0; c < C; ++c) {
            if (block[r][c]) {
                dp[r][c] = 0;
                shown[r][c] = 0;
                frame(oneP(r, c), vector<pair<int,int> >(),
                      "(" + to_string(r) + "," + to_string(c) +
                      ") is blocked - 0 paths run through it, and that zero spreads by itself");
                continue;
            }
            if (r == 0 && c == 0) {
                dp[r][c] = 1;
                shown[r][c] = 1;
                frame(oneP(r, c), vector<pair<int,int> >(),
                      "the start counts as one path: standing still");
                continue;
            }
            int up = (r > 0) ? dp[r - 1][c] : 0;
            int left = (c > 0) ? dp[r][c - 1] : 0;
            dp[r][c] = up + left;
            shown[r][c] = dp[r][c];
            vector<pair<int,int> > src;
            if (r > 0) src.push_back(make_pair(r - 1, c));
            if (c > 0) src.push_back(make_pair(r, c - 1));
            frame(oneP(r, c), src,
                  "from above " + to_string(up) + " + from the left " + to_string(left) +
                  " = " + to_string(dp[r][c]) + " path(s) to (" + to_string(r) + "," +
                  to_string(c) + ")");
        }
    }
    frame(oneP(R - 1, C - 1), vector<pair<int,int> >(),
          to_string(dp[R - 1][C - 1]) + " distinct paths reach the bottom-right");

    cerr << "answer: " << dp[R - 1][C - 1] << endl;
    vector<string> rl, cl;
    for (int r = 0; r < R; ++r) rl.push_back("r" + to_string(r));
    for (int c = 0; c < C; ++c) cl.push_back("c" + to_string(c));
    T.dump(cout, obj({{"rows", num(R)}, {"cols", num(C)},
                      {"rowLabels", arrS(rl)}, {"colLabels", arrS(cl)}}),
           {{"answer", num(dp[R - 1][C - 1])}});
    return 0;
}

/*
time:  O(R*C)
space: O(R*C), reducible to O(C) with one rolling row

notes to self:
no special handling is needed for cells behind a wall - writing 0 at the
obstacle makes every path through it vanish automatically.
*/
