// Pascal's Triangle
// https://leetcode.com/problems/pascals-triangle/
//
// Every interior entry is the sum of the two above it; the edges are always
// 1. That recurrence is the whole problem - it is also the definition of the
// binomial coefficients.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static const int ROWS = 6;
static Trace T;

vector<vector<int> > solve(int n) {
    vector<vector<int> > t;
    for (int r = 0; r < n; ++r) {
        vector<int> row(r + 1, 1);
        for (int c = 1; c < r; ++c) row[c] = t[r - 1][c - 1] + t[r - 1][c];
        t.push_back(row);
    }
    return t;
}

int main() {
    // Rendered as a square table with the unused upper-right left blank.
    const int BLANK = INT_MIN;
    vector<vector<int> > shown(ROWS, vector<int>(ROWS, BLANK));
    vector<vector<int> > t;

    T.add(obj({{"cells", gridN(shown, BLANK)}, {"marks", marksP({})},
               {"panels", obj({{"rule", str("edges are 1; inside = the two above added")}})},
               {"note", str("build the triangle row by row")}}));

    for (int r = 0; r < ROWS; ++r) {
        vector<int> row(r + 1, 1);
        for (int c = 0; c <= r; ++c) {
            if (c == 0 || c == r) {
                shown[r][c] = 1;
                T.add(obj({{"cells", gridN(shown, BLANK)},
                           {"marks", marksP({{"is-current", oneP(r, c)}})},
                           {"panels", obj({{"rule", str("edge cell")}})},
                           {"note", str("(" + to_string(r) + "," + to_string(c) +
                                       ") is on the edge, so it is 1")}}));
            } else {
                int a = t[r - 1][c - 1], b = t[r - 1][c];
                vector<pair<int,int> > src;
                src.push_back(make_pair(r - 1, c - 1));
                src.push_back(make_pair(r - 1, c));
                T.add(obj({{"cells", gridN(shown, BLANK)},
                           {"marks", marksP({{"is-compare", src}, {"is-current", oneP(r, c)}})},
                           {"panels", obj({{"rule", str(to_string(a) + " + " + to_string(b) + " = " +
                                                       to_string(a + b))}})},
                           {"note", str("add the two cells above: " + to_string(a) + " + " +
                                       to_string(b))}}));
                row[c] = a + b;
                shown[r][c] = a + b;
                T.add(obj({{"cells", gridN(shown, BLANK)},
                           {"marks", marksP({{"is-done", oneP(r, c)}})},
                           {"panels", obj({{"rule", str("written")}})},
                           {"note", str("(" + to_string(r) + "," + to_string(c) + ") = " +
                                       to_string(a + b))}}));
            }
        }
        t.push_back(row);
    }
    T.add(obj({{"cells", gridN(shown, BLANK)}, {"marks", marksP({})},
               {"panels", obj({{"rule", str("row r holds the binomial coefficients C(r, k)")}})},
               {"note", str(to_string(ROWS) + " rows complete")}}));

    vector<vector<int> > chk = solve(ROWS);
    cerr << "last row:"; for (int v : chk.back()) cerr << " " << v; cerr << endl;
    vector<string> rl, cl;
    for (int i = 0; i < ROWS; ++i) { rl.push_back("row " + to_string(i)); cl.push_back("k=" + to_string(i)); }
    T.dump(cout, obj({{"rows", num(ROWS)}, {"cols", num(ROWS)},
                      {"rowLabels", arrS(rl)}, {"colLabels", arrS(cl)}}));
    return 0;
}

/*
time:  O(n^2) - there are that many entries
space: O(n^2) for the output

notes to self:
filling the row with 1 first means only the interior needs the recurrence, so
there is no special case for the two ends.
*/
