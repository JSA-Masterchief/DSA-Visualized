// Merge Two Sorted Lists
// https://leetcode.com/problems/merge-two-sorted-lists/
//
// Walk both lists at once, always taking the smaller head. A dummy node in
// front removes the special case for the very first append, which is where
// this one usually goes wrong.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> A = {1, 4, 7, 9};
    vector<int> B = {2, 3, 8};
    const int BLANK = INT_MIN;
    const int W = (int)(A.size() + B.size());
    Trace T;

    vector<int> rowA(W, BLANK), rowB(W, BLANK), out(W, BLANK);
    for (size_t i = 0; i < A.size(); ++i) rowA[i] = A[i];
    for (size_t i = 0; i < B.size(); ++i) rowB[i] = B[i];

    auto frame = [&](int ia, int ib, int io, const string& note) {
        vector<vector<int> > rows;
        rows.push_back(rowA); rows.push_back(rowB); rows.push_back(out);
        vector<pair<int,int> > cur, wrote;
        if (ia >= 0) cur.push_back(make_pair(0, ia));
        if (ib >= 0) cur.push_back(make_pair(1, ib));
        if (io >= 0) wrote.push_back(make_pair(2, io));
        T.add(obj({{"cells", gridN(rows, BLANK)},
                   {"marks", marksP({{"is-current", cur}, {"is-answer", wrote}})},
                   {"note", str(note)}}));
    };

    size_t i = 0, j = 0; int k = 0;
    frame(0, 0, -1, "a dummy head means the first append needs no special case");
    while (i < A.size() && j < B.size()) {
        frame((int)i, (int)j, -1, "compare " + to_string(A[i]) + " and " + to_string(B[j]));
        if (A[i] <= B[j]) { out[k] = A[i]; frame((int)i, (int)j, k, "take " + to_string(A[i]) + " from list A"); ++i; }
        else              { out[k] = B[j]; frame((int)i, (int)j, k, "take " + to_string(B[j]) + " from list B"); ++j; }
        ++k;
    }
    while (i < A.size()) { out[k] = A[i]; frame((int)i, -1, k, "list B is exhausted - append the rest of A"); ++i; ++k; }
    while (j < B.size()) { out[k] = B[j]; frame(-1, (int)j, k, "list A is exhausted - append the rest of B"); ++j; ++k; }
    frame(-1, -1, -1, "merged in one pass - O(n + m), no sorting");

    T.dump(cout, obj({{"rows", num(3)}, {"cols", num(W)},
                      {"rowLabels", arrS({"list A", "list B", "merged"})}}),
           {{"merged", arrI(out)}});
}
