// Find Pivot Index
// https://leetcode.com/problems/find-pivot-index/
//
// The pivot is where the numbers to the left sum to the same as those to
// the right. Knowing the total, the right side is just total - left - a[i],
// so one pass with a running left sum answers it.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> a = {1, 7, 3, 6, 5, 6};
    const int n = (int)a.size();
    const int BLANK = INT_MIN;
    Trace T;

    int total = 0;
    for (int i = 0; i < n; ++i) total += a[i];

    vector<int> leftRow(n, BLANK), rightRow(n, BLANK);
    auto frame = [&](int cur, bool hit, const string& note) {
        vector<vector<int> > rows;
        rows.push_back(a); rows.push_back(leftRow); rows.push_back(rightRow);
        vector<pair<int,int> > curCells, hitCells;
        if (cur >= 0) for (int r = 0; r < 3; ++r) (hit ? hitCells : curCells).push_back(make_pair(r, cur));
        T.add(obj({{"cells", gridN(rows, BLANK)},
                   {"marks", marksP({{"is-current", curCells}, {"is-answer", hitCells}})},
                   {"panels", obj({{"total", num(total)}})},
                   {"note", str(note)}}));
    };

    frame(-1, false, "total is " + to_string(total) + " - the right side is always total - left - a[i]");
    int left = 0, pivot = -1;
    for (int i = 0; i < n; ++i) {
        int right = total - left - a[i];
        leftRow[i] = left; rightRow[i] = right;
        if (left == right) {
            pivot = i;
            frame(i, true, "at index " + to_string(i) + ": left " + to_string(left) +
                           " == right " + to_string(right) + " - this is the pivot");
            break;
        }
        frame(i, false, "at index " + to_string(i) + ": left " + to_string(left) +
                        " vs right " + to_string(right) + " - not balanced");
        left += a[i];
    }
    if (pivot < 0) frame(-1, false, "no index balances the two sides");

    T.dump(cout, obj({{"rows", num(3)}, {"cols", num(n)},
                      {"rowLabels", arrS({"nums", "left sum", "right sum"})}}),
           {{"pivot", num(pivot)}});
}
