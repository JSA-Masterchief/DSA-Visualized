// Number of Islands
// https://leetcode.com/problems/number-of-islands/
//
// Scan the grid; every time an unvisited piece of land turns up, that is a
// new island, and a flood fill sinks the whole connected blob so it is
// never counted twice. Each cell is looked at a constant number of times.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static const int R = 4, C = 5;
static int g[R][C] = {
    {1, 1, 0, 0, 1},
    {1, 0, 0, 1, 1},
    {0, 0, 1, 0, 0},
    {0, 1, 1, 0, 1}
};
static bool seen[R][C];
static Trace T;
static int islands = 0;
static vector<pair<int,int> > sunk;

static void frame(int cr, int cc, const string& note) {
    vector<vector<int> > cells;
    for (int r = 0; r < R; ++r) {
        vector<int> row;
        for (int c = 0; c < C; ++c) row.push_back(g[r][c]);
        cells.push_back(row);
    }
    vector<pair<int,int> > water;
    for (int r = 0; r < R; ++r)
        for (int c = 0; c < C; ++c)
            if (g[r][c] == 0) water.push_back(make_pair(r, c));
    T.add(obj({{"cells", grid(cells)},
               {"marks", marksP({{"is-block", water},
                                 {"is-done", sunk},
                                 {"is-current", oneP(cr, cc)}})},
               {"panels", obj({{"islands", num(islands)}})},
               {"note", str(note)}}));
}

static void flood(int r, int c) {
    if (r < 0 || r >= R || c < 0 || c >= C) return;
    if (g[r][c] == 0 || seen[r][c]) return;
    seen[r][c] = true;
    sunk.push_back(make_pair(r, c));
    frame(r, c, "sink (" + to_string(r) + "," + to_string(c) + ") - part of island " +
                to_string(islands));
    flood(r + 1, c); flood(r - 1, c); flood(r, c + 1); flood(r, c - 1);
}

int main() {
    memset(seen, 0, sizeof(seen));
    frame(-1, -1, "1 is land, 0 is water - count the connected blobs of land");
    for (int r = 0; r < R; ++r) {
        for (int c = 0; c < C; ++c) {
            if (g[r][c] == 1 && !seen[r][c]) {
                ++islands;
                frame(r, c, "unvisited land at (" + to_string(r) + "," + to_string(c) +
                            ") - that is island number " + to_string(islands));
                flood(r, c);
            }
        }
    }
    frame(-1, -1, to_string(islands) + " islands in total");

    vector<string> rl, cl;
    for (int r = 0; r < R; ++r) rl.push_back("r" + to_string(r));
    for (int c = 0; c < C; ++c) cl.push_back("c" + to_string(c));
    T.dump(cout, obj({{"rows", num(R)}, {"cols", num(C)},
                      {"rowLabels", arrS(rl)}, {"colLabels", arrS(cl)}}),
           {{"islands", num(islands)}});
}
