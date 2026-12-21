// Rotting Oranges
// https://leetcode.com/problems/rotting-oranges/
//
// Rot spreads to all four neighbours at once, which is exactly a BFS from
// several sources at the same time. Seeding the queue with every rotten
// orange makes the round number the elapsed minutes.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    const int R = 3, C = 4;
    int g[R][C] = {{2, 1, 1, 0}, {1, 1, 0, 1}, {0, 1, 1, 1}};
    Trace T;

    deque<pair<int,int> > q;
    int fresh = 0;
    for (int r = 0; r < R; ++r) for (int c = 0; c < C; ++c) {
        if (g[r][c] == 2) q.push_back(make_pair(r, c));
        if (g[r][c] == 1) ++fresh;
    }
    int minutes = 0;

    auto frame = [&](const vector<pair<int,int> >& just, const string& note) {
        vector<vector<int> > cells;
        for (int r = 0; r < R; ++r) {
            vector<int> row;
            for (int c = 0; c < C; ++c) row.push_back(g[r][c]);
            cells.push_back(row);
        }
        vector<pair<int,int> > rotten, empt;
        for (int r = 0; r < R; ++r) for (int c = 0; c < C; ++c) {
            if (g[r][c] == 2) rotten.push_back(make_pair(r, c));
            if (g[r][c] == 0) empt.push_back(make_pair(r, c));
        }
        T.add(obj({{"cells", grid(cells)},
                   {"marks", marksP({{"is-block", empt}, {"is-done", rotten},
                                     {"is-current", just}})},
                   {"panels", obj({{"minutes", num(minutes)}, {"fresh left", num(fresh)}})},
                   {"note", str(note)}}));
    };

    frame(vector<pair<int,int> >(), "2 is rotten, 1 is fresh, 0 is empty. Seed the queue with every rotten orange at once");
    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    while (!q.empty() && fresh > 0) {
        int sz = (int)q.size();
        ++minutes;
        vector<pair<int,int> > just;
        for (int s = 0; s < sz; ++s) {
            pair<int,int> cell = q.front(); q.pop_front();
            for (int d = 0; d < 4; ++d) {
                int nr = cell.first + dr[d], nc = cell.second + dc[d];
                if (nr < 0 || nr >= R || nc < 0 || nc >= C) continue;
                if (g[nr][nc] != 1) continue;
                g[nr][nc] = 2;
                --fresh;
                q.push_back(make_pair(nr, nc));
                just.push_back(make_pair(nr, nc));
            }
        }
        frame(just, "minute " + to_string(minutes) + ": " + to_string(just.size()) +
                    " orange(s) rot at once - that is one BFS level");
    }
    bool all = (fresh == 0);
    frame(vector<pair<int,int> >(), all
          ? "everything rotted after " + to_string(minutes) + " minutes"
          : to_string(fresh) + " orange(s) are unreachable - the answer is -1");

    vector<string> rl, cl;
    for (int r = 0; r < R; ++r) rl.push_back("r" + to_string(r));
    for (int c = 0; c < C; ++c) cl.push_back("c" + to_string(c));
    T.dump(cout, obj({{"rows", num(R)}, {"cols", num(C)},
                      {"rowLabels", arrS(rl)}, {"colLabels", arrS(cl)}}),
           {{"minutes", num(all ? minutes : -1)}});
}
