// Range Sum Query 2D - Immutable
// https://leetcode.com/problems/range-sum-query-2d-immutable/
//
// Precompute P[r][c] = the sum of everything above and left of (r,c). Any
// rectangle is then four lookups: the big corner, minus the strip above,
// minus the strip left, plus the overlap that was subtracted twice.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static const int R = 4, C = 5;
static int g[R][C] = {
    {3, 0, 1, 4, 2},
    {5, 6, 3, 2, 1},
    {1, 2, 0, 1, 5},
    {4, 1, 0, 1, 7}
};

int main() {
    const int BLANK = INT_MIN;
    // P is (R+1) x (C+1) so the formula needs no bounds checks.
    vector<vector<int> > P(R + 1, vector<int>(C + 1, 0));
    vector<vector<int> > shown(R + 1, vector<int>(C + 1, BLANK));
    for (int c = 0; c <= C; ++c) shown[0][c] = 0;
    for (int r = 0; r <= R; ++r) shown[r][0] = 0;

    auto frame = [&](const vector<pair<int,int> >& hot, const vector<pair<int,int> >& src,
                     const string& panel, const string& note) {
        T.add(obj({{"cells", gridN(shown, BLANK)},
                   {"marks", marksP({{"is-compare", src}, {"is-current", hot}})},
                   {"panels", obj({{"phase", str(panel)}})},
                   {"note", str(note)}}));
    };

    frame(vector<pair<int,int> >(), vector<pair<int,int> >(), "build",
          "row 0 and column 0 are a padding border of zeros, so the formula never needs a bounds check");

    for (int r = 1; r <= R; ++r) {
        for (int c = 1; c <= C; ++c) {
            P[r][c] = g[r - 1][c - 1] + P[r - 1][c] + P[r][c - 1] - P[r - 1][c - 1];
            shown[r][c] = P[r][c];
            vector<pair<int,int> > src;
            src.push_back(make_pair(r - 1, c));
            src.push_back(make_pair(r, c - 1));
            src.push_back(make_pair(r - 1, c - 1));
            frame(oneP(r, c), src, "build",
                  "P[" + to_string(r) + "][" + to_string(c) + "] = cell " +
                  to_string(g[r - 1][c - 1]) + " + above " + to_string(P[r - 1][c]) +
                  " + left " + to_string(P[r][c - 1]) + " - overlap " + to_string(P[r - 1][c - 1]) +
                  " = " + to_string(P[r][c]));
        }
    }
    frame(vector<pair<int,int> >(), vector<pair<int,int> >(), "built",
          "every prefix rectangle is known - queries are now O(1)");

    // one query: rows 1..2, cols 1..3 (0-indexed, inclusive)
    int r1 = 1, c1 = 1, r2 = 2, c2 = 3;
    int big = P[r2 + 1][c2 + 1], up = P[r1][c2 + 1], lf = P[r2 + 1][c1], ov = P[r1][c1];
    vector<pair<int,int> > corners;
    corners.push_back(make_pair(r2 + 1, c2 + 1));
    frame(corners, vector<pair<int,int> >(), "query",
          "query rows " + to_string(r1) + ".." + to_string(r2) + ", cols " + to_string(c1) +
          ".." + to_string(c2) + ": start from the big corner, " + to_string(big));
    frame(oneP(r1, c2 + 1), corners, "query",
          "subtract the strip above it: " + to_string(up));
    frame(oneP(r2 + 1, c1), corners, "query",
          "subtract the strip to its left: " + to_string(lf));
    frame(oneP(r1, c1), corners, "query",
          "the top-left block was subtracted twice - add " + to_string(ov) + " back");
    int ans = big - up - lf + ov;
    frame(corners, vector<pair<int,int> >(), "query",
          to_string(big) + " - " + to_string(up) + " - " + to_string(lf) + " + " + to_string(ov) +
          " = " + to_string(ans));

    int check = 0;
    for (int r = r1; r <= r2; ++r) for (int c = c1; c <= c2; ++c) check += g[r][c];
    cerr << "answer: " << ans << " (brute force " << check << ")" << endl;

    vector<string> rl, cl;
    for (int r = 0; r <= R; ++r) rl.push_back("P" + to_string(r));
    for (int c = 0; c <= C; ++c) cl.push_back("P" + to_string(c));
    T.dump(cout, obj({{"rows", num(R + 1)}, {"cols", num(C + 1)},
                      {"rowLabels", arrS(rl)}, {"colLabels", arrS(cl)}}),
           {{"answer", num(ans)}});
    return 0;
}

/*
time:  O(R*C) to build, O(1) per query
space: O(R*C)

notes to self:
inclusion-exclusion: the two strips overlap in the top-left block, so it is
removed twice and has to be added back once.
*/
