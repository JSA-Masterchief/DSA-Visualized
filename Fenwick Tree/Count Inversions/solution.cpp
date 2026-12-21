// Count Inversions with a Fenwick tree
// An inversion is a pair that is out of order. Sweep right to left and ask
// "how many values smaller than this one have I already seen?" - a prefix
// query. The Fenwick tree answers and updates in O(log n), so the whole
// count is O(n log n) rather than O(n^2).
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> a = {5, 2, 6, 1, 3, 4};
    const int n = (int)a.size();
    const int MAXV = 6;
    Trace T;

    vector<int> bit(MAXV + 1, 0);
    long long inversions = 0;

    auto cells = [&]() {
        vector<int> row;
        for (int i = 1; i <= MAXV; ++i) row.push_back(bit[i]);
        return row;
    };
    auto frame = [&](const vector<int>& touched, int cur, const string& note) {
        vector<pair<int,int> > tc, cc;
        for (size_t i = 0; i < touched.size(); ++i) tc.push_back(make_pair(0, touched[i] - 1));
        if (cur > 0) cc.push_back(make_pair(0, cur - 1));
        vector<vector<int> > rows; rows.push_back(cells());
        T.add(obj({{"cells", grid(rows)},
                   {"marks", marksP({{"is-done", tc}, {"is-current", cc}})},
                   {"panels", obj({{"array", arrI(a)},
                                   {"inversions", num(inversions)}})},
                   {"note", str(note)}}));
    };

    frame(vector<int>(), 0, "sweep right to left, counting values already seen that are smaller");
    for (int i = n - 1; i >= 0; --i) {
        int v = a[i];
        long long before = inversions;
        vector<int> touched;
        for (int j = v - 1; j > 0; j -= j & (-j)) { inversions += bit[j]; touched.push_back(j); }
        frame(touched, v, "a[" + to_string(i) + "] = " + to_string(v) +
                          ": values smaller than it already seen = " +
                          to_string(inversions - before) + " (running total " +
                          to_string(inversions) + ")");
        vector<int> up;
        for (int j = v; j <= MAXV; j += j & (-j)) { bit[j] += 1; up.push_back(j); }
        frame(up, v, "record " + to_string(v) + " in the tree by walking j += j & -j");
    }
    frame(vector<int>(), 0, to_string(inversions) + " inversions in total");

    vector<string> cl;
    for (int i = 1; i <= MAXV; ++i) cl.push_back(to_string(i));
    T.dump(cout, obj({{"rows", num(1)}, {"cols", num(MAXV)}, {"colLabels", arrS(cl)}}),
           {{"array", arrI(a)}, {"inversions", num(inversions)}});
}
