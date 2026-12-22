// Valid Sudoku
// https://leetcode.com/problems/valid-sudoku/
//
// One pass, three sets of seen-digits: per row, per column, and per 3x3 box.
// The box index is (r/3)*3 + c/3. A digit that is already in any of its
// three groups invalidates the board.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static const int N = 9;

// 0 means an empty cell.
static int g[N][N] = {
    {5,3,0, 0,7,0, 0,0,0},
    {6,0,0, 1,9,5, 0,0,0},
    {0,9,8, 0,0,0, 0,6,0},
    {8,0,0, 0,6,0, 0,0,3},
    {4,0,0, 8,0,3, 0,0,1},
    {7,0,0, 0,2,0, 0,0,6},
    {0,6,0, 0,0,0, 2,8,0},
    {0,0,0, 4,1,9, 0,0,5},
    {0,0,0, 0,8,0, 0,7,9}
};

int main() {
    const int BLANK = INT_MIN;
    vector<vector<int> > cells(N, vector<int>(N, BLANK));
    for (int r = 0; r < N; ++r)
        for (int c = 0; c < N; ++c)
            if (g[r][c]) cells[r][c] = g[r][c];

    bool row[N][10], col[N][10], box[N][10];
    memset(row, 0, sizeof(row));
    memset(col, 0, sizeof(col));
    memset(box, 0, sizeof(box));

    vector<pair<int,int> > done;
    auto frame = [&](int r, int c, const vector<pair<int,int> >& bad, const string& note,
                     const string& where) {
        T.add(obj({{"cells", gridN(cells, BLANK)},
                   {"marks", marksP({{"is-done", done}, {"is-current", oneP(r, c)},
                                     {"is-bad", bad}})},
                   {"panels", obj({{"checking", str(where)}})},
                   {"note", str(note)}}));
    };

    frame(-1, -1, vector<pair<int,int> >(),
          "a digit may appear at most once per row, per column and per 3x3 box", "nothing yet");

    bool ok = true;
    for (int r = 0; r < N && ok; ++r) {
        for (int c = 0; c < N && ok; ++c) {
            if (!g[r][c]) continue;
            int d = g[r][c], b = (r / 3) * 3 + c / 3;
            string where = "row " + to_string(r) + ", col " + to_string(c) + ", box " + to_string(b);
            if (row[r][d] || col[c][d] || box[b][d]) {
                ok = false;
                frame(r, c, oneP(r, c),
                      to_string(d) + " already appears in this " +
                      string(row[r][d] ? "row" : col[c][d] ? "column" : "box") +
                      " - the board is invalid", where);
                break;
            }
            row[r][d] = col[c][d] = box[b][d] = true;
            done.push_back(make_pair(r, c));
            frame(r, c, vector<pair<int,int> >(),
                  to_string(d) + " is new to its row, its column and its box - record it in all three",
                  where);
        }
    }
    if (ok)
        frame(-1, -1, vector<pair<int,int> >(),
              "every filled cell passed all three checks - the board is valid", "done");

    cerr << "answer: " << (ok ? "true" : "false") << endl;
    vector<string> rl, cl;
    for (int i = 0; i < N; ++i) { rl.push_back("r" + to_string(i)); cl.push_back("c" + to_string(i)); }
    T.dump(cout, obj({{"rows", num(N)}, {"cols", num(N)},
                      {"rowLabels", arrS(rl)}, {"colLabels", arrS(cl)}}),
           {{"answer", boolean(ok)}});
    return 0;
}

/*
time:  O(81) - a constant
space: O(81)

notes to self:
box = (r/3)*3 + c/3 with integer division. Solvability is not being checked
here, only that no rule is already broken.
*/
