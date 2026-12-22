// Best Time to Buy and Sell Stock II
// https://leetcode.com/problems/best-time-to-buy-and-sell-stock-ii/
//
// Unlimited transactions. Every upward step between consecutive days can be
// captured independently, so the answer is simply the sum of all the rises -
// no need to identify actual buy and sell days.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int solve(const vector<int>& p) {
    int total = 0;
    for (size_t i = 1; i < p.size(); ++i) if (p[i] > p[i - 1]) total += p[i] - p[i - 1];
    return total;
}

int main() {
    vector<int> p;
    int input[] = {7, 1, 5, 3, 6, 4, 8};
    for (int i = 0; i < 7; ++i) p.push_back(input[i]);
    int n = (int)p.size();

    int total = 0;
    T.add(obj({{"action", str("visit")}, {"index", num(0)},
               {"note", str("unlimited trades allowed - so every rise can be taken on its own")}}));
    for (int i = 1; i < n; ++i) {
        int diff = p[i] - p[i - 1];
        T.add(obj({{"action", str("compare")}, {"indices", arrI(two(i - 1, i))},
                   {"note", str("day " + to_string(i - 1) + " = " + to_string(p[i - 1]) +
                               ", day " + to_string(i) + " = " + to_string(p[i]) +
                               (diff > 0 ? " - a rise of " + to_string(diff) + ", take it"
                                         : " - no rise, sit this one out"))}}));
        if (diff > 0) {
            total += diff;
            T.add(obj({{"action", str("lock")}, {"indices", arrI(two(i - 1, i))},
                       {"note", str("profit so far: " + to_string(total))}}));
        }
    }
    T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>(0))},
               {"note", str("total profit " + to_string(total) +
                           " - buying and selling on consecutive days gives the same total as holding through a longer climb")}}));

    cerr << "answer: " << solve(p) << endl;
    T.dump(cout, obj({{"array", arrI(p)}}), {{"answer", num(total)}});
    return 0;
}

/*
time:  O(n)
space: O(1)

notes to self:
holding through a run 1 -> 5 -> 6 earns 5, and so does trading each step
(4 + 1). That is why summing the rises is not an approximation.
*/
