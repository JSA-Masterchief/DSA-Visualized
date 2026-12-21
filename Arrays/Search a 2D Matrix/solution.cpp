// Search a 2D Matrix
// https://leetcode.com/problems/search-a-2d-matrix/
//
// Each row is sorted and every row starts above the previous row's end, so
// the matrix is really one sorted list folded into a grid. Binary search
// the flat index and convert with /C and %C - no need to search rows then
// columns.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    const int R = 3, C = 4;
    int g[R][C] = {{1, 3, 5, 7}, {10, 11, 16, 20}, {23, 30, 34, 60}};
    const int target = 16;
    Trace T;

    vector<pair<int,int> > dead;
    auto frame = [&](int lo, int mid, int hi, const string& note) {
        vector<vector<int> > cells;
        for (int r = 0; r < R; ++r) {
            vector<int> row;
            for (int c = 0; c < C; ++c) row.push_back(g[r][c]);
            cells.push_back(row);
        }
        vector<pair<int,int> > loC, midC, hiC;
        if (lo >= 0) loC.push_back(make_pair(lo / C, lo % C));
        if (mid >= 0) midC.push_back(make_pair(mid / C, mid % C));
        if (hi >= 0) hiC.push_back(make_pair(hi / C, hi % C));
        T.add(obj({{"cells", grid(cells)},
                   {"marks", marksP({{"is-block", dead}, {"is-src", loC},
                                     {"is-current", midC}, {"is-done", hiC}})},
                   {"panels", obj({{"target", num(target)}})},
                   {"note", str(note)}}));
    };

    int lo = 0, hi = R * C - 1, found = -1;
    frame(lo, -1, hi, "treat the grid as one sorted list of " + to_string(R * C) + " values");
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        int v = g[mid / C][mid % C];
        frame(lo, mid, hi, "flat index " + to_string(mid) + " is cell (" + to_string(mid / C) +
                           "," + to_string(mid % C) + ") = " + to_string(v));
        if (v == target) { found = mid; frame(-1, mid, -1, "found " + to_string(target)); break; }
        if (v < target) {
            for (int k = lo; k <= mid; ++k) dead.push_back(make_pair(k / C, k % C));
            lo = mid + 1;
            frame(lo, mid, hi, to_string(v) + " < " + to_string(target) + " - discard the lower half");
        } else {
            for (int k = mid; k <= hi; ++k) dead.push_back(make_pair(k / C, k % C));
            hi = mid - 1;
            frame(lo, mid, hi, to_string(v) + " > " + to_string(target) + " - discard the upper half");
        }
    }
    if (found < 0) frame(-1, -1, -1, to_string(target) + " is not in the matrix");

    vector<string> rl, cl;
    for (int r = 0; r < R; ++r) rl.push_back("r" + to_string(r));
    for (int c = 0; c < C; ++c) cl.push_back("c" + to_string(c));
    T.dump(cout, obj({{"rows", num(R)}, {"cols", num(C)},
                      {"rowLabels", arrS(rl)}, {"colLabels", arrS(cl)}}),
           {{"target", num(target)}, {"flatIndex", num(found)}});
}
