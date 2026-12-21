// Best Time to Buy and Sell Stock
// https://leetcode.com/problems/best-time-to-buy-and-sell-stock/
//
// Walk the prices once holding the cheapest day seen so far. Selling today
// is worth price[today] - cheapest, so the best profit is just the largest
// of those as the minimum keeps dropping.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> p = {7, 1, 5, 3, 6, 4};
    const int n = (int)p.size();
    Trace T;

    int minDay = 0, best = 0, buy = 0, sell = 0;
    T.add(obj({{"action", str("setBounds")}, {"left", num(0)},
               {"note", str("cheapest day so far is day 0 at " + to_string(p[0]))}}));
    for (int i = 1; i < n; ++i) {
        T.add(obj({{"action", str("visit")}, {"index", num(i)},
                   {"note", str("day " + to_string(i) + ": price " + to_string(p[i]) +
                                ", selling today would make " + to_string(p[i] - p[minDay]))}}));
        if (p[i] - p[minDay] > best) {
            best = p[i] - p[minDay]; buy = minDay; sell = i;
            T.add(obj({{"action", str("foundPair")}, {"indices", arrI(two(buy, sell))},
                       {"note", str("best so far: buy day " + to_string(buy) + ", sell day " +
                                    to_string(sell) + ", profit " + to_string(best))}}));
        }
        if (p[i] < p[minDay]) {
            minDay = i;
            T.add(obj({{"action", str("setBounds")}, {"left", num(minDay)},
                       {"note", str("new cheapest day: day " + to_string(i) + " at " +
                                    to_string(p[i]))}}));
        }
    }
    T.add(obj({{"action", str("foundPair")}, {"indices", arrI(two(buy, sell))},
               {"note", str("buy on day " + to_string(buy) + ", sell on day " + to_string(sell) +
                            " - profit " + to_string(best))}}));

    T.dump(cout, obj({{"array", arrI(p)}}),
           {{"profit", num(best)}, {"buy", num(buy)}, {"sell", num(sell)}});
}
