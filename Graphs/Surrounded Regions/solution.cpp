// Surrounded Regions
// https://leetcode.com/problems/surrounded-regions/
//
// Rather than testing each region for enclosure, invert the question: flood
// from the BORDER to mark the regions that escape. Everything left
// unmarked is, by definition, surrounded.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static const int R = 4, C = 5;
// 1 = O (open), 0 = X (wall)
// Rows 1-2 hold an open region fenced in on every side; the open cells on
// the border escape. A board with nothing enclosed would show nothing.
static int g[R][C] = {
    {1, 0, 0, 0, 1},
    {0, 1, 1, 0, 0},
    {0, 1, 1, 0, 0},
    {0, 0, 0, 1, 0}
};
static bool safe[R][C];

static void frame(int cr, int cc, const string& phase, const string& note) {
    vector<vector<int> > cells;
    vector<pair<int,int> > walls, escapes, trapped;
    for (int r = 0; r < R; ++r) {
        vector<int> row;
        for (int c = 0; c < C; ++c) {
            row.push_back(g[r][c]);
            if (!g[r][c]) walls.push_back(make_pair(r, c));
            else if (safe[r][c]) escapes.push_back(make_pair(r, c));
            else trapped.push_back(make_pair(r, c));
        }
        cells.push_back(row);
    }
    T.add(obj({{"cells", grid(cells)},
               {"marks", marksP({{"is-block", walls}, {"is-done", escapes},
                                 {"is-bad", trapped}, {"is-current", oneP(cr, cc)}})},
               {"panels", obj({{"phase", str(phase)},
                               {"reaches the border", num((int)escapes.size())}})},
               {"note", str(note)}}));
}

static void flood(int r, int c) {
    if (r < 0 || r >= R || c < 0 || c >= C) return;
    if (!g[r][c] || safe[r][c]) return;
    safe[r][c] = true;
    frame(r, c, "flood from the border",
          "(" + to_string(r) + "," + to_string(c) + ") is connected to the edge - it escapes");
    flood(r + 1, c); flood(r - 1, c); flood(r, c + 1); flood(r, c - 1);
}

int main() {
    memset(safe, 0, sizeof(safe));
    frame(-1, -1, "start",
          "1 is open, 0 is a wall - find the open regions with no path off the board");
    for (int c = 0; c < C; ++c) { flood(0, c); flood(R - 1, c); }
    for (int r = 0; r < R; ++r) { flood(r, 0); flood(r, C - 1); }
    frame(-1, -1, "flooded", "everything the border can reach is marked");

    int captured = 0;
    for (int r = 0; r < R; ++r)
        for (int c = 0; c < C; ++c)
            if (g[r][c] && !safe[r][c]) ++captured;
    frame(-1, -1, "done",
          to_string(captured) +
          " open cell(s) were never reached from the border - those are the surrounded ones, and they get captured");

    cerr << "answer: " << captured << " captured" << endl;
    vector<string> rl, cl;
    for (int r = 0; r < R; ++r) rl.push_back("r" + to_string(r));
    for (int c = 0; c < C; ++c) cl.push_back("c" + to_string(c));
    T.dump(cout, obj({{"rows", num(R)}, {"cols", num(C)},
                      {"rowLabels", arrS(rl)}, {"colLabels", arrS(cl)}}),
           {{"captured", num(captured)}});
    return 0;
}

/*
time:  O(R*C)
space: O(R*C) of recursion worst case

notes to self:
inverting the question is the whole idea. Testing each region for enclosure
directly means re-walking it and tracking whether any cell touched an edge -
more code, same complexity, more ways to be wrong.
*/
