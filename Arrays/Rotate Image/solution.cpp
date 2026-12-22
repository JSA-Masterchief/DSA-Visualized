// Rotate Image
// https://leetcode.com/problems/rotate-image/
//
// Rotating 90 degrees clockwise in place = transpose, then reverse each row.
// Transposing mirrors across the main diagonal; reversing the rows then flips
// left-right, and the two together are exactly a quarter turn.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static const int N = 4;
static int g[N][N] = {
    { 1,  2,  3,  4},
    { 5,  6,  7,  8},
    { 9, 10, 11, 12},
    {13, 14, 15, 16}
};
static Trace T;

static vector<vector<int> > snapshot() {
    vector<vector<int> > v;
    for (int r = 0; r < N; ++r) {
        vector<int> row;
        for (int c = 0; c < N; ++c) row.push_back(g[r][c]);
        v.push_back(row);
    }
    return v;
}

static void frame(const vector<pair<int,int> >& hot, const vector<pair<int,int> >& done,
                  const string& phase, const string& note) {
    T.add(obj({{"cells", grid(snapshot())},
               {"marks", marksP({{"is-done", done}, {"is-current", hot}})},
               {"panels", obj({{"phase", str(phase)}})},
               {"note", str(note)}}));
}

int main() {
    frame(vector<pair<int,int> >(), vector<pair<int,int> >(), "start",
          "rotate 90 clockwise, in place - no second matrix allowed");

    vector<pair<int,int> > done;
    for (int r = 0; r < N; ++r) {
        for (int c = r + 1; c < N; ++c) {
            vector<pair<int,int> > hot;
            hot.push_back(make_pair(r, c));
            hot.push_back(make_pair(c, r));
            frame(hot, done, "transpose",
                  "swap (" + to_string(r) + "," + to_string(c) + ") = " + to_string(g[r][c]) +
                  " with (" + to_string(c) + "," + to_string(r) + ") = " + to_string(g[c][r]));
            swap(g[r][c], g[c][r]);
            done.push_back(make_pair(r, c));
            done.push_back(make_pair(c, r));
            frame(vector<pair<int,int> >(), done, "transpose", "mirrored across the main diagonal");
        }
    }
    frame(vector<pair<int,int> >(), done, "transpose",
          "transpose finished - rows and columns have traded places");

    done.clear();
    for (int r = 0; r < N; ++r) {
        for (int c = 0; c < N / 2; ++c) {
            vector<pair<int,int> > hot;
            hot.push_back(make_pair(r, c));
            hot.push_back(make_pair(r, N - 1 - c));
            frame(hot, done, "reverse rows",
                  "row " + to_string(r) + ": swap columns " + to_string(c) + " and " +
                  to_string(N - 1 - c));
            swap(g[r][c], g[r][N - 1 - c]);
        }
        for (int c = 0; c < N; ++c) done.push_back(make_pair(r, c));
        frame(vector<pair<int,int> >(), done, "reverse rows", "row " + to_string(r) + " reversed");
    }
    frame(vector<pair<int,int> >(), done, "done",
          "transpose + reverse each row = a 90 degree clockwise rotation");

    vector<string> rl, cl;
    for (int i = 0; i < N; ++i) { rl.push_back("r" + to_string(i)); cl.push_back("c" + to_string(i)); }
    T.dump(cout, obj({{"rows", num(N)}, {"cols", num(N)},
                      {"rowLabels", arrS(rl)}, {"colLabels", arrS(cl)}}));
    return 0;
}

/*
time:  O(n^2) - every cell is touched a constant number of times
space: O(1)

notes to self:
the transpose loop starts at c = r + 1. Starting at c = 0 swaps every pair
twice and leaves the matrix unchanged.
*/
