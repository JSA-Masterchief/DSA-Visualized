// Gas Station
// https://leetcode.com/problems/gas-station/
//
// If the total gas covers the total cost, a solution exists. And if the
// tank runs dry somewhere between i and j, no station in that stretch can
// be the start - so restart from j+1 rather than re-testing each one.
// That turns O(n^2) into a single pass.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> gas  = {1, 2, 3, 4, 5};
    vector<int> cost = {3, 4, 5, 1, 2};
    const int n = (int)gas.size();
    Trace T;

    vector<int> diff(n);
    for (int i = 0; i < n; ++i) diff[i] = gas[i] - cost[i];

    int total = 0, tank = 0, start = 0;
    T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>())},
               {"note", str("each bar is gas[i] - cost[i]: what the station gives you net")}}));
    for (int i = 0; i < n; ++i) {
        total += diff[i];
        tank += diff[i];
        T.add(obj({{"action", str("visit")}, {"index", num(i)},
                   {"note", str("station " + to_string(i) + ": net " + to_string(diff[i]) +
                                ", tank now " + to_string(tank))}}));
        if (tank < 0) {
            T.add(obj({{"action", str("discard")}, {"range", arrI(two(start, i))},
                       {"note", str("tank went negative - no station from " + to_string(start) +
                                    " to " + to_string(i) + " can be the start, skip them all")}}));
            start = i + 1;
            tank = 0;
            if (start < n)
                T.add(obj({{"action", str("setBounds")}, {"left", num(start)},
                           {"note", str("restart the attempt from station " + to_string(start))}}));
        } else {
            T.add(obj({{"action", str("window")}, {"left", num(start)}, {"right", num(i)},
                       {"note", str("still going from station " + to_string(start))}}));
        }
    }
    bool ok = total >= 0;
    if (ok)
        T.add(obj({{"action", str("found")}, {"index", num(start)},
                   {"note", str("total net is " + to_string(total) + " (>= 0), so the loop closes - start at station " +
                                to_string(start))}}));
    else
        T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>())},
                   {"note", str("total net is " + to_string(total) + " - not enough gas anywhere")}}));

    T.dump(cout, obj({{"array", arrI(diff)}}),
           {{"start", num(ok ? start : -1)}, {"gas", arrI(gas)}, {"cost", arrI(cost)}});
}
