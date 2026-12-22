// Game of Life
// https://leetcode.com/problems/game-of-life/
//
// Every cell updates from the ORIGINAL board, so writing results in place
// would corrupt the neighbours still to be read. The trick: encode both
// states in one int - bit 0 is now, bit 1 is next - then shift everything
// down at the end. O(1) extra space.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static const int R = 4, C = 5;
static int g[R][C] = {
    {0, 1, 0, 0, 0},
    {0, 0, 1, 1, 0},
    {1, 1, 1, 0, 0},
    {0, 0, 0, 1, 0}
};

int main() {
    auto frame = [&](int cr, int cc, const string& phase, const string& note) {
        vector<vector<int> > cells;
        vector<pair<int,int> > alive, born, dying;
        for (int r = 0; r < R; ++r) {
            vector<int> row;
            for (int c = 0; c < C; ++c) {
                row.push_back(g[r][c]);
                int now = g[r][c] & 1, nxt = (g[r][c] >> 1) & 1;
                if (now && nxt) alive.push_back(make_pair(r, c));
                else if (!now && nxt) born.push_back(make_pair(r, c));
                else if (now && !nxt) dying.push_back(make_pair(r, c));
            }
            cells.push_back(row);
        }
        T.add(obj({{"cells", grid(cells)},
                   {"marks", marksP({{"is-done", alive}, {"is-ok", born},
                                     {"is-bad", dying}, {"is-current", oneP(cr, cc)}})},
                   {"panels", obj({{"phase", str(phase)},
                                   {"cell value", str("bit 0 = now, bit 1 = next")}})},
                   {"note", str(note)}}));
    };

    frame(-1, -1, "start",
          "each cell must see the ORIGINAL neighbours, so the next state is stored in bit 1 rather than overwriting bit 0");
    for (int r = 0; r < R; ++r) {
        for (int c = 0; c < C; ++c) {
            int live = 0;
            for (int dr = -1; dr <= 1; ++dr)
                for (int dc = -1; dc <= 1; ++dc) {
                    if (!dr && !dc) continue;
                    int nr = r + dr, nc = c + dc;
                    if (nr < 0 || nr >= R || nc < 0 || nc >= C) continue;
                    live += g[nr][nc] & 1;      // bit 0 is still the ORIGINAL state
                }
            int now = g[r][c] & 1;
            int nxt = (now && (live == 2 || live == 3)) || (!now && live == 3);
            if (nxt) g[r][c] |= 2;
            string why;
            if (now && live < 2) why = "alive with " + to_string(live) + " neighbour(s) - dies of loneliness";
            else if (now && live > 3) why = "alive with " + to_string(live) + " neighbours - dies of crowding";
            else if (now) why = "alive with " + to_string(live) + " neighbours - survives";
            else if (live == 3) why = "dead with exactly 3 neighbours - a new cell is born";
            else why = "dead with " + to_string(live) + " neighbour(s) - stays dead";
            frame(r, c, "deciding",
                  "(" + to_string(r) + "," + to_string(c) + ") " + why);
        }
    }
    frame(-1, -1, "shift",
          "every decision is recorded - now shift bit 1 down to bit 0 to commit the whole board at once");
    for (int r = 0; r < R; ++r)
        for (int c = 0; c < C; ++c) g[r][c] >>= 1;
    frame(-1, -1, "done", "one generation advanced in O(1) extra space");

    int count = 0;
    for (int r = 0; r < R; ++r) for (int c = 0; c < C; ++c) count += g[r][c];
    cerr << "alive after one step: " << count << endl;
    vector<string> rl, cl;
    for (int r = 0; r < R; ++r) rl.push_back("r" + to_string(r));
    for (int c = 0; c < C; ++c) cl.push_back("c" + to_string(c));
    T.dump(cout, obj({{"rows", num(R)}, {"cols", num(C)},
                      {"rowLabels", arrS(rl)}, {"colLabels", arrS(cl)}}));
    return 0;
}

/*
time:  O(R*C) - nine reads per cell is a constant
space: O(1)

notes to self:
the neighbour count reads bit 0 only. Reading the whole value would mix in
decisions already made for earlier cells, which is the exact bug the
encoding exists to avoid.
*/
