// Set Matrix Zeroes
// https://leetcode.com/problems/set-matrix-zeroes/
//
// Zeroing a row as soon as you find a 0 destroys the information you still
// need. The O(1)-space trick is to use the first row and column themselves
// as the notepad recording which lines must be cleared, handling those two
// lines separately at the end.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    const int R = 3, C = 4;
    int g[R][C] = {{1, 2, 3, 4}, {5, 0, 7, 8}, {9, 10, 11, 0}};
    Trace T;

    auto frame = [&](int cr, int cc, const vector<pair<int,int> >& flags, const string& note) {
        vector<vector<int> > cells;
        for (int r = 0; r < R; ++r) {
            vector<int> row;
            for (int c = 0; c < C; ++c) row.push_back(g[r][c]);
            cells.push_back(row);
        }
        vector<pair<int,int> > zeros;
        for (int r = 0; r < R; ++r) for (int c = 0; c < C; ++c)
            if (g[r][c] == 0) zeros.push_back(make_pair(r, c));
        T.add(obj({{"cells", grid(cells)},
                   {"marks", marksP({{"is-block", zeros}, {"is-src", flags},
                                     {"is-current", oneP(cr, cc)}})},
                   {"note", str(note)}}));
    };

    bool firstRow = false, firstCol = false;
    frame(-1, -1, vector<pair<int,int> >(), "use row 0 and column 0 as the notepad - no extra memory");
    for (int c = 0; c < C; ++c) if (g[0][c] == 0) firstRow = true;
    for (int r = 0; r < R; ++r) if (g[r][0] == 0) firstCol = true;
    frame(-1, -1, vector<pair<int,int> >(),
          "first remember separately whether row 0 / column 0 themselves contain a zero");

    for (int r = 1; r < R; ++r) {
        for (int c = 1; c < C; ++c) {
            if (g[r][c] == 0) {
                g[r][0] = 0; g[0][c] = 0;
                vector<pair<int,int> > fl;
                fl.push_back(make_pair(r, 0)); fl.push_back(make_pair(0, c));
                frame(r, c, fl, "zero at (" + to_string(r) + "," + to_string(c) +
                                ") - flag it in row 0 and column 0 rather than clearing now");
            }
        }
    }
    for (int r = 1; r < R; ++r)
        for (int c = 1; c < C; ++c)
            if (g[r][0] == 0 || g[0][c] == 0) g[r][c] = 0;
    frame(-1, -1, vector<pair<int,int> >(), "now sweep the interior, clearing every flagged row and column");

    if (firstRow) { for (int c = 0; c < C; ++c) g[0][c] = 0; frame(0, -1, vector<pair<int,int> >(), "row 0 had its own zero - clear it last"); }
    if (firstCol) { for (int r = 0; r < R; ++r) g[r][0] = 0; frame(-1, 0, vector<pair<int,int> >(), "column 0 had its own zero - clear it last"); }
    frame(-1, -1, vector<pair<int,int> >(), "done in O(1) extra space");

    vector<string> rl, cl;
    for (int r = 0; r < R; ++r) rl.push_back("r" + to_string(r));
    for (int c = 0; c < C; ++c) cl.push_back("c" + to_string(c));
    T.dump(cout, obj({{"rows", num(R)}, {"cols", num(C)},
                      {"rowLabels", arrS(rl)}, {"colLabels", arrS(cl)}}));
}
