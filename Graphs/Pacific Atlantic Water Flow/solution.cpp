// Pacific Atlantic Water Flow
// https://leetcode.com/problems/pacific-atlantic-water-flow/
//
// Do not ask "where does this cell drain to" - that re-walks the grid from
// every cell. Instead flood INWARDS from each ocean, uphill, marking what
// can reach it. A cell in both floods drains to both oceans.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static const int R = 4, C = 5;
static int h[R][C] = {
    {1, 2, 2, 3, 5},
    {3, 2, 3, 4, 4},
    {2, 4, 5, 3, 1},
    {6, 7, 1, 4, 5}
};
static bool pac[R][C], atl[R][C];

static void frame(int cr, int cc, const string& phase, const string& note) {
    vector<vector<int> > cells;
    for (int r = 0; r < R; ++r) {
        vector<int> row;
        for (int c = 0; c < C; ++c) row.push_back(h[r][c]);
        cells.push_back(row);
    }
    vector<pair<int,int> > p, a, both;
    for (int r = 0; r < R; ++r)
        for (int c = 0; c < C; ++c) {
            if (pac[r][c] && atl[r][c]) both.push_back(make_pair(r, c));
            else if (pac[r][c]) p.push_back(make_pair(r, c));
            else if (atl[r][c]) a.push_back(make_pair(r, c));
        }
    T.add(obj({{"cells", grid(cells)},
               {"marks", marksP({{"is-src", p}, {"is-compare", a},
                                 {"is-answer", both}, {"is-current", oneP(cr, cc)}})},
               {"panels", obj({{"flooding from", str(phase)},
                               {"reaches both", num((int)both.size())}})},
               {"note", str(note)}}));
}

static void flood(bool seen[R][C], int r, int c, const string& phase) {
    seen[r][c] = true;
    frame(r, c, phase,
          "(" + to_string(r) + "," + to_string(c) + ") height " + to_string(h[r][c]) +
          " drains to the " + phase);
    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    for (int k = 0; k < 4; ++k) {
        int nr = r + dr[k], nc = c + dc[k];
        if (nr < 0 || nr >= R || nc < 0 || nc >= C) continue;
        if (seen[nr][nc]) continue;
        if (h[nr][nc] < h[r][c]) continue;   // water cannot flow uphill to get here
        flood(seen, nr, nc, phase);
    }
}

int main() {
    memset(pac, 0, sizeof(pac));
    memset(atl, 0, sizeof(atl));

    frame(-1, -1, "nothing yet",
          "the Pacific touches the top and left edges, the Atlantic the bottom and right");
    for (int c = 0; c < C; ++c) if (!pac[0][c]) flood(pac, 0, c, "Pacific");
    for (int r = 0; r < R; ++r) if (!pac[r][0]) flood(pac, r, 0, "Pacific");
    frame(-1, -1, "Pacific", "every cell that can reach the Pacific is marked");
    for (int c = 0; c < C; ++c) if (!atl[R - 1][c]) flood(atl, R - 1, c, "Atlantic");
    for (int r = 0; r < R; ++r) if (!atl[r][C - 1]) flood(atl, r, C - 1, "Atlantic");

    int both = 0;
    for (int r = 0; r < R; ++r) for (int c = 0; c < C; ++c) if (pac[r][c] && atl[r][c]) ++both;
    frame(-1, -1, "both", to_string(both) + " cells drain to both oceans");

    cerr << "answer: " << both << " cells" << endl;
    vector<string> rl, cl;
    for (int r = 0; r < R; ++r) rl.push_back("r" + to_string(r));
    for (int c = 0; c < C; ++c) cl.push_back("c" + to_string(c));
    T.dump(cout, obj({{"rows", num(R)}, {"cols", num(C)},
                      {"rowLabels", arrS(rl)}, {"colLabels", arrS(cl)}}),
           {{"answer", num(both)}});
    return 0;
}

/*
time:  O(R*C) - two floods, each visiting every cell at most once
space: O(R*C)

notes to self:
the flood goes UPHILL (h[next] >= h[here]) because it is tracing water
backwards from the ocean. Running it downhill from every cell instead is
O((R*C)^2).
*/
