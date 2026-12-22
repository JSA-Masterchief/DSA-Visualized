// Flood Fill
// https://leetcode.com/problems/flood-fill/
//
// The paint-bucket tool. From the starting pixel, recolour every
// four-connected neighbour that shares the original colour. The guard that
// matters is "stop if the colour is already the new one" - without it a
// repaint to the same colour never terminates.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static const int R = 5, C = 6;
static int g[R][C] = {
    {1, 1, 1, 0, 0, 2},
    {1, 1, 0, 2, 0, 2},
    {1, 0, 1, 1, 0, 0},
    {0, 1, 1, 1, 1, 0},
    {0, 0, 1, 0, 1, 1}
};
static int painted = 0;
static vector<pair<int,int> > filled;

static void frame(int cr, int cc, const string& note) {
    vector<vector<int> > cells;
    for (int r = 0; r < R; ++r) {
        vector<int> row;
        for (int c = 0; c < C; ++c) row.push_back(g[r][c]);
        cells.push_back(row);
    }
    T.add(obj({{"cells", grid(cells)},
               {"marks", marksP({{"is-done", filled}, {"is-current", oneP(cr, cc)}})},
               {"panels", obj({{"pixels painted", num(painted)}})},
               {"note", str(note)}}));
}

static void fill(int r, int c, int from, int to) {
    if (r < 0 || r >= R || c < 0 || c >= C) return;
    if (g[r][c] != from) {
        frame(r, c, "(" + to_string(r) + "," + to_string(c) + ") holds " + to_string(g[r][c]) +
                    ", not " + to_string(from) + " - this is the edge of the region");
        return;
    }
    g[r][c] = to;
    ++painted;
    filled.push_back(make_pair(r, c));
    frame(r, c, "paint (" + to_string(r) + "," + to_string(c) + ") from " + to_string(from) +
                " to " + to_string(to));
    fill(r + 1, c, from, to);
    fill(r - 1, c, from, to);
    fill(r, c + 1, from, to);
    fill(r, c - 1, from, to);
}

int main() {
    int sr = 2, sc = 3, newColor = 5;
    int from = g[sr][sc];

    frame(-1, -1, "paint-bucket from (" + to_string(sr) + "," + to_string(sc) +
                  "), replacing colour " + to_string(from) + " with " + to_string(newColor));
    if (from == newColor) {
        frame(sr, sc, "the pixel is already that colour - nothing to do, and recursing would never stop");
    } else {
        fill(sr, sc, from, newColor);
    }
    frame(-1, -1, to_string(painted) + " connected pixels repainted");

    cerr << "answer: " << painted << " pixels" << endl;
    vector<string> rl, cl;
    for (int r = 0; r < R; ++r) rl.push_back("r" + to_string(r));
    for (int c = 0; c < C; ++c) cl.push_back("c" + to_string(c));
    T.dump(cout, obj({{"rows", num(R)}, {"cols", num(C)},
                      {"rowLabels", arrS(rl)}, {"colLabels", arrS(cl)}}),
           {{"painted", num(painted)}});
    return 0;
}

/*
time:  O(R*C)
space: O(R*C) of recursion in the worst case

notes to self:
the from == newColor guard is not an optimisation, it is a termination
condition - the recursion has no visited set, it relies on the colour change.
*/
