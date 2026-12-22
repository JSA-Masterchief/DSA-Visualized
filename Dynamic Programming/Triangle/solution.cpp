// Triangle (minimum falling path)
// https://leetcode.com/problems/triangle/
//
// Work upwards from the bottom row. Each cell becomes its own value plus
// the cheaper of the two cells below it, so by the time the apex is reached
// it already holds the answer - no path reconstruction needed.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static const int R = 5;

int main() {
    vector<vector<int> > t;
    { int r0[] = {2};            t.push_back(vector<int>(r0, r0 + 1)); }
    { int r1[] = {3, 4};         t.push_back(vector<int>(r1, r1 + 2)); }
    { int r2[] = {6, 5, 7};      t.push_back(vector<int>(r2, r2 + 3)); }
    { int r3[] = {4, 1, 8, 3};   t.push_back(vector<int>(r3, r3 + 4)); }
    { int r4[] = {7, 2, 9, 4, 5};t.push_back(vector<int>(r4, r4 + 5)); }

    const int BLANK = INT_MIN;
    vector<vector<int> > shown(R, vector<int>(R, BLANK));
    vector<vector<int> > dp = t;
    for (int c = 0; c < R; ++c) shown[R - 1][c] = dp[R - 1][c];

    auto frame = [&](const vector<pair<int,int> >& hot, const vector<pair<int,int> >& src,
                     const string& note) {
        T.add(obj({{"cells", gridN(shown, BLANK)},
                   {"marks", marksP({{"is-compare", src}, {"is-current", hot}})},
                   {"panels", obj({{"direction", str("bottom-up")}})},
                   {"note", str(note)}}));
    };

    frame(vector<pair<int,int> >(), vector<pair<int,int> >(),
          "the bottom row is already its own best total - there is nothing below it");
    for (int r = R - 2; r >= 0; --r) {
        for (int c = 0; c <= r; ++c) {
            int a = dp[r + 1][c], b = dp[r + 1][c + 1];
            dp[r][c] = t[r][c] + min(a, b);
            shown[r][c] = dp[r][c];
            vector<pair<int,int> > src;
            src.push_back(make_pair(r + 1, c));
            src.push_back(make_pair(r + 1, c + 1));
            frame(oneP(r, c), src,
                  "(" + to_string(r) + "," + to_string(c) + ") = own value " + to_string(t[r][c]) +
                  " + cheaper of " + to_string(a) + " and " + to_string(b) + " = " +
                  to_string(dp[r][c]));
        }
    }
    frame(oneP(0, 0), vector<pair<int,int> >(),
          "the apex holds the answer: " + to_string(dp[0][0]));

    cerr << "answer: " << dp[0][0] << endl;
    vector<string> rl, cl;
    for (int r = 0; r < R; ++r) rl.push_back("row " + to_string(r));
    for (int c = 0; c < R; ++c) cl.push_back(to_string(c));
    T.dump(cout, obj({{"rows", num(R)}, {"cols", num(R)},
                      {"rowLabels", arrS(rl)}, {"colLabels", arrS(cl)}}),
           {{"answer", num(dp[0][0])}});
    return 0;
}

/*
time:  O(n^2) - one pass over every entry
space: O(n) if a single rolling row is reused

notes to self:
going bottom-up avoids the "which two cells feed this one" bookkeeping that
a top-down pass needs at the row edges.
*/
