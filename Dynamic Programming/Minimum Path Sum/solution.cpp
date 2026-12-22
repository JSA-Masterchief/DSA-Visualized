// Minimum Path Sum
// https://leetcode.com/problems/minimum-path-sum/
//
// dp[r][c] = the cheapest way to reach (r,c), which is this cell's cost
// plus the cheaper of the two ways in. Greedy choices fail here; the table
// is what makes each decision with full knowledge of the cost so far.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static const int R = 4, C = 4;
static int cost[R][C] = {
    {1, 3, 1, 2},
    {1, 5, 1, 3},
    {4, 2, 1, 1},
    {2, 1, 6, 1}
};

int main() {
    const int BLANK = INT_MIN;
    vector<vector<int> > dp(R, vector<int>(C, 0));
    vector<vector<int> > shown(R, vector<int>(C, BLANK));

    auto frame = [&](const vector<pair<int,int> >& hot, const vector<pair<int,int> >& src,
                     const vector<pair<int,int> >& path, const string& note) {
        T.add(obj({{"cells", gridN(shown, BLANK)},
                   {"marks", marksP({{"is-answer", path}, {"is-compare", src},
                                     {"is-current", hot}})},
                   {"panels", obj({{"grid costs", str("1 3 1 2 / 1 5 1 3 / 4 2 1 1 / 2 1 6 1")}})},
                   {"note", str(note)}}));
    };

    vector<pair<int,int> > none;
    frame(none, none, none,
          "each cell shows the cheapest total to reach it - not the cell's own cost");
    for (int r = 0; r < R; ++r) {
        for (int c = 0; c < C; ++c) {
            vector<pair<int,int> > src;
            if (r == 0 && c == 0) {
                dp[r][c] = cost[r][c];
                shown[r][c] = dp[r][c];
                frame(oneP(r, c), none, none,
                      "the start costs its own value, " + to_string(cost[r][c]));
            } else if (r == 0) {
                dp[r][c] = dp[r][c - 1] + cost[r][c];
                shown[r][c] = dp[r][c];
                src.push_back(make_pair(r, c - 1));
                frame(oneP(r, c), src, none,
                      "top row - the only way in is from the left: " + to_string(dp[r][c - 1]) +
                      " + " + to_string(cost[r][c]) + " = " + to_string(dp[r][c]));
            } else if (c == 0) {
                dp[r][c] = dp[r - 1][c] + cost[r][c];
                shown[r][c] = dp[r][c];
                src.push_back(make_pair(r - 1, c));
                frame(oneP(r, c), src, none,
                      "left column - the only way in is from above: " + to_string(dp[r - 1][c]) +
                      " + " + to_string(cost[r][c]) + " = " + to_string(dp[r][c]));
            } else {
                int up = dp[r - 1][c], left = dp[r][c - 1];
                dp[r][c] = min(up, left) + cost[r][c];
                shown[r][c] = dp[r][c];
                src.push_back(make_pair(r - 1, c));
                src.push_back(make_pair(r, c - 1));
                frame(oneP(r, c), src, none,
                      "cheaper of above (" + to_string(up) + ") and left (" + to_string(left) +
                      ") is " + to_string(min(up, left)) + ", plus this cell's " +
                      to_string(cost[r][c]) + " = " + to_string(dp[r][c]));
            }
        }
    }

    // Walk the choices back to show the path that produced the answer.
    vector<pair<int,int> > path;
    {
        int r = R - 1, c = C - 1;
        while (true) {
            path.push_back(make_pair(r, c));
            if (r == 0 && c == 0) break;
            if (r == 0) --c;
            else if (c == 0) --r;
            else if (dp[r - 1][c] <= dp[r][c - 1]) --r;
            else --c;
        }
    }
    frame(none, none, path,
          "walking the choices backwards traces the cheapest route, total " +
          to_string(dp[R - 1][C - 1]));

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
space: O(R*C), reducible to O(C)

notes to self:
greedy ("always step onto the smaller neighbour") is wrong - a cheap step
can lead into an expensive region. The table is what avoids that.
*/
