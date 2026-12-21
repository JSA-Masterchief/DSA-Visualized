// Counting Bits
// https://leetcode.com/problems/counting-bits/
//
// Rather than counting each number from scratch, reuse the answer for
// n >> 1: shifting right drops the last bit, so bits(n) = bits(n/2) plus
// that dropped bit. Every answer is one lookup and one add.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    const int N = 9;
    const int BLANK = INT_MIN;
    Trace T;

    vector<int> dp(N + 1, BLANK);
    auto frame = [&](int cur, int src, const string& note) {
        vector<vector<int> > rows;
        rows.push_back(dp);
        vector<pair<int,int> > curC, srcC;
        if (cur >= 0) curC.push_back(make_pair(0, cur));
        if (src >= 0) srcC.push_back(make_pair(0, src));
        T.add(obj({{"cells", gridN(rows, BLANK)},
                   {"marks", marksP({{"is-current", curC}, {"is-src", srcC}})},
                   {"note", str(note)}}));
    };

    dp[0] = 0;
    frame(0, -1, "zero has no set bits");
    for (int i = 1; i <= N; ++i) {
        dp[i] = dp[i >> 1] + (i & 1);
        frame(i, i >> 1, to_string(i) + " >> 1 is " + to_string(i >> 1) + " which has " +
                         to_string(dp[i >> 1]) + " bit(s); the dropped bit was " +
                         to_string(i & 1) + " -> " + to_string(dp[i]));
    }
    frame(-1, -1, "every answer came from one already computed - O(n) overall");

    vector<string> cl;
    for (int i = 0; i <= N; ++i) cl.push_back(to_string(i));
    T.dump(cout, obj({{"rows", num(1)}, {"cols", num(N + 1)}, {"colLabels", arrS(cl)}}),
           {{"answer", arrI(dp)}});
}
