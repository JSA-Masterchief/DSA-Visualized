// Maximum Product Subarray
// https://leetcode.com/problems/maximum-product-subarray/
//
// Kadane's does not transfer directly: a large NEGATIVE product becomes the
// best one the moment another negative arrives. So track the running
// maximum and minimum together, and swap them when the current value is
// negative.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> a = {2, 3, -2, 4, -1};
    const int n = (int)a.size();
    const int BLANK = INT_MIN;
    Trace T;

    vector<int> hi(n, BLANK), lo(n, BLANK);
    int curMax = a[0], curMin = a[0], best = a[0];
    hi[0] = curMax; lo[0] = curMin;

    auto frame = [&](int cur, const string& note) {
        vector<vector<int> > rows;
        rows.push_back(a); rows.push_back(hi); rows.push_back(lo);
        vector<pair<int,int> > c;
        if (cur >= 0) for (int r = 0; r < 3; ++r) c.push_back(make_pair(r, cur));
        T.add(obj({{"cells", gridN(rows, BLANK)},
                   {"marks", marksP({{"is-current", c}})},
                   {"panels", obj({{"best", num(best)}})},
                   {"note", str(note)}}));
    };

    frame(0, "track the running max AND min - a big negative can become the best later");
    for (int i = 1; i < n; ++i) {
        if (a[i] < 0) {
            swap(curMax, curMin);
            frame(i, to_string(a[i]) + " is negative - multiplying flips the order, so swap max and min first");
        }
        curMax = max(a[i], curMax * a[i]);
        curMin = min(a[i], curMin * a[i]);
        hi[i] = curMax; lo[i] = curMin;
        best = max(best, curMax);
        frame(i, "max becomes " + to_string(curMax) + ", min becomes " + to_string(curMin) +
                 " (best " + to_string(best) + ")");
    }
    frame(-1, "largest product is " + to_string(best));

    T.dump(cout, obj({{"rows", num(3)}, {"cols", num(n)},
                      {"rowLabels", arrS({"nums", "max here", "min here"})}}),
           {{"answer", num(best)}});
}
