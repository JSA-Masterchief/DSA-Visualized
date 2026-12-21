// Word Search
// https://leetcode.com/problems/word-search/
//
// Depth-first from every cell, marking squares as used on the way in and
// UNmarking them on the way out. Without that undo a failed branch would
// permanently block cells that a different path still needs.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static const int R = 3, C = 4;
static char g[R][C] = {{'A','B','C','E'},{'S','F','C','S'},{'A','D','E','E'}};
static const string WORD = "ABCCED";
static bool used[R][C];
static Trace T;
static vector<pair<int,int> > path;
static bool done = false;

static void frame(int r, int c, bool bad, const string& note) {
    vector<string> rows;
    for (int i = 0; i < R; ++i) {
        vector<string> row;
        for (int j = 0; j < C; ++j) row.push_back(string(1, g[i][j]));
        rows.push_back(arrS(row));
    }
    T.add(obj({{"cells", raw(rows)},
               {"marks", marksP({{"is-done", path},
                                 {bad ? "is-block" : "is-current", oneP(r, c)}})},
               {"panels", obj({{"word", str(WORD)},
                               {"matched", num((long long)path.size())}})},
               {"note", str(note)}}));
}
static bool dfs(int r, int c, int k) {
    if (r < 0 || r >= R || c < 0 || c >= C) return false;
    if (used[r][c]) { frame(r, c, true, "already used on this path - cannot reuse a square"); return false; }
    if (g[r][c] != WORD[k]) {
        frame(r, c, true, string("'") + g[r][c] + "' is not the needed '" + WORD[k] + "' - dead end");
        return false;
    }
    used[r][c] = true;
    path.push_back(make_pair(r, c));
    frame(r, c, false, string("'") + g[r][c] + "' matches letter " + to_string(k + 1) +
                       " of " + to_string(WORD.size()));
    if (k + 1 == (int)WORD.size()) { done = true; frame(r, c, false, "whole word found"); return true; }
    int dr[] = {0, 1, 0, -1}, dc[] = {1, 0, -1, 0};
    for (int d = 0; d < 4 && !done; ++d)
        if (dfs(r + dr[d], c + dc[d], k + 1)) return true;
    if (!done) {
        used[r][c] = false;
        path.pop_back();
        frame(r, c, true, "no continuation from here - UNMARK this square so other paths may use it");
    }
    return done;
}
int main() {
    memset(used, 0, sizeof(used));
    frame(-1, -1, false, "search for \"" + WORD + "\" - squares are marked on the way in, unmarked on the way out");
    bool ok = false;
    for (int r = 0; r < R && !ok; ++r)
        for (int c = 0; c < C && !ok; ++c)
            if (g[r][c] == WORD[0]) ok = dfs(r, c, 0);
    frame(-1, -1, false, ok ? "found the word" : "the word is not in the grid");

    vector<string> rl, cl;
    for (int r = 0; r < R; ++r) rl.push_back("r" + to_string(r));
    for (int c = 0; c < C; ++c) cl.push_back("c" + to_string(c));
    T.dump(cout, obj({{"rows", num(R)}, {"cols", num(C)},
                      {"rowLabels", arrS(rl)}, {"colLabels", arrS(cl)}}),
           {{"word", str(WORD)}, {"found", boolean(ok)}});
}
