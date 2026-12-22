// Sudoku Solver
// https://leetcode.com/problems/sudoku-solver/
//
// Find the first empty cell, try each digit that does not already conflict,
// and recurse. A dead end rewinds the cell to empty and tries the next
// digit - the undo is what makes the search exhaustive rather than greedy.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static const int N = 9;

// Six blanks, chosen so the search genuinely takes a wrong turn and has to
// rewind twice. A board that solves with zero backtracks would demonstrate
// nothing - the undo is the only interesting part of the algorithm.
static int g[N][N] = {
    {0,0,4, 6,7,8, 9,0,2},
    {6,7,2, 1,9,5, 3,4,0},
    {0,9,8, 3,4,2, 5,6,7},
    {8,5,9, 7,6,1, 4,2,3},
    {4,2,6, 8,5,3, 7,9,1},
    {7,1,3, 9,2,4, 8,5,6},
    {9,6,1, 5,3,0, 2,8,4},
    {2,8,7, 4,1,9, 6,3,5},
    {3,4,5, 2,8,6, 1,7,9}
};

static int attempts = 0, backtracks = 0;

static bool ok(int r, int c, int d) {
    for (int k = 0; k < N; ++k) {
        if (g[r][k] == d) return false;
        if (g[k][c] == d) return false;
    }
    int br = (r / 3) * 3, bc = (c / 3) * 3;
    for (int i = 0; i < 3; ++i)
        for (int j = 0; j < 3; ++j)
            if (g[br + i][bc + j] == d) return false;
    return true;
}

static void frame(int r, int c, const string& cls, const string& note) {
    const int BLANK = INT_MIN;
    vector<vector<int> > cells(N, vector<int>(N, BLANK));
    vector<pair<int,int> > empties;
    for (int i = 0; i < N; ++i)
        for (int j = 0; j < N; ++j) {
            if (g[i][j]) cells[i][j] = g[i][j];
            else empties.push_back(make_pair(i, j));
        }
    T.add(obj({{"cells", gridN(cells, BLANK)},
               {"marks", marksP({{"is-block", empties}, {cls, oneP(r, c)}})},
               {"panels", obj({{"digits tried", num(attempts)},
                               {"backtracks", num(backtracks)}})},
               {"note", str(note)}}));
}

static bool solve() {
    for (int r = 0; r < N; ++r) {
        for (int c = 0; c < N; ++c) {
            if (g[r][c]) continue;
            frame(r, c, "is-current",
                  "(" + to_string(r) + "," + to_string(c) + ") is empty - try digits 1 to 9");
            for (int d = 1; d <= 9; ++d) {
                ++attempts;
                if (!ok(r, c, d)) {
                    frame(r, c, "is-bad",
                          to_string(d) + " already appears in this row, column or box - reject it");
                    continue;
                }
                g[r][c] = d;
                frame(r, c, "is-done",
                      to_string(d) + " conflicts with nothing - place it and move on");
                if (solve()) return true;
                g[r][c] = 0;
                ++backtracks;
                frame(r, c, "is-bad",
                      "the rest of the board had no solution with " + to_string(d) +
                      " here - take it back");
            }
            return false;   // no digit worked: the caller must undo
        }
    }
    return true;
}

int main() {
    frame(-1, -1, "is-current",
          "fill the empty cells; a digit is legal if it is absent from its row, its column and its 3x3 box");
    bool done = solve();
    frame(-1, -1, "is-current",
          done ? "solved after " + to_string(attempts) + " digit tests and " +
                 to_string(backtracks) + " backtrack(s)"
               : "no solution exists");

    cerr << "solved: " << (done ? "yes" : "no") << endl;
    vector<string> rl, cl;
    for (int i = 0; i < N; ++i) { rl.push_back("r" + to_string(i)); cl.push_back("c" + to_string(i)); }
    T.dump(cout, obj({{"rows", num(N)}, {"cols", num(N)},
                      {"rowLabels", arrS(rl)}, {"colLabels", arrS(cl)}}));
    return 0;
}

/*
time:  exponential in the worst case, fast in practice because the legality
       test prunes almost everything
space: O(81) of recursion depth

notes to self:
returning false when no digit fits is what propagates the failure upward.
Without it the search silently accepts a partially filled board.
*/
