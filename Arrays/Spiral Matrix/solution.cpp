// Spiral Matrix
// https://leetcode.com/problems/spiral-matrix/
//
// Keep four walls - top, bottom, left, right - and walk one edge at a
// time, pulling the wall in behind you. The only subtlety is rechecking
// that the walls have not crossed before the two return passes, or a
// single leftover row gets read twice.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    const int R = 4, C = 4;
    int g[R][C];
    int v = 1;
    for (int r = 0; r < R; ++r) for (int c = 0; c < C; ++c) g[r][c] = v++;
    Trace T;

    vector<int> order;
    vector<pair<int,int> > seen;
    auto frame = [&](int cr, int cc, const string& note) {
        vector<vector<int> > cells;
        for (int r = 0; r < R; ++r) {
            vector<int> row;
            for (int c = 0; c < C; ++c) row.push_back(g[r][c]);
            cells.push_back(row);
        }
        T.add(obj({{"cells", grid(cells)},
                   {"marks", marksP({{"is-done", seen}, {"is-current", oneP(cr, cc)}})},
                   {"panels", obj({{"output", arrI(order)}})},
                   {"note", str(note)}}));
    };

    int top = 0, bot = R - 1, left = 0, right = C - 1;
    frame(-1, -1, "four walls close in as each edge is read");
    while (top <= bot && left <= right) {
        for (int c = left; c <= right; ++c) {
            order.push_back(g[top][c]); seen.push_back(make_pair(top, c));
            frame(top, c, "walk right along row " + to_string(top));
        }
        ++top;
        for (int r = top; r <= bot; ++r) {
            order.push_back(g[r][right]); seen.push_back(make_pair(r, right));
            frame(r, right, "walk down column " + to_string(right));
        }
        --right;
        if (top <= bot) {
            for (int c = right; c >= left; --c) {
                order.push_back(g[bot][c]); seen.push_back(make_pair(bot, c));
                frame(bot, c, "walk left along row " + to_string(bot));
            }
            --bot;
        } else {
            frame(-1, -1, "walls crossed - skip the return pass so nothing is read twice");
        }
        if (left <= right) {
            for (int r = bot; r >= top; --r) {
                order.push_back(g[r][left]); seen.push_back(make_pair(r, left));
                frame(r, left, "walk up column " + to_string(left));
            }
            ++left;
        }
    }
    frame(-1, -1, "all " + to_string(order.size()) + " cells read exactly once");

    vector<string> rl, cl;
    for (int r = 0; r < R; ++r) rl.push_back("r" + to_string(r));
    for (int c = 0; c < C; ++c) cl.push_back("c" + to_string(c));
    T.dump(cout, obj({{"rows", num(R)}, {"cols", num(C)},
                      {"rowLabels", arrS(rl)}, {"colLabels", arrS(cl)}}),
           {{"order", arrI(order)}});
}
