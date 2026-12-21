// Word Break
// https://leetcode.com/problems/word-break/
//
// dp[i] = can the first i characters be split into dictionary words? It is
// true when some earlier cut j is reachable AND s[j..i) is a word. Greedy
// longest-match fails here, which is why the DP is needed.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    string s = "applepenapple";
    vector<string> dict;
    dict.push_back("apple"); dict.push_back("pen");
    const int n = (int)s.size();
    Trace T;

    set<string> words(dict.begin(), dict.end());
    vector<int> dp(n + 1, 0);
    dp[0] = 1;

    auto frame = [&](int cur, int src, const string& note) {
        vector<vector<int> > rows; rows.push_back(dp);
        vector<pair<int,int> > curC, srcC;
        if (cur >= 0) curC.push_back(make_pair(0, cur));
        if (src >= 0) srcC.push_back(make_pair(0, src));
        T.add(obj({{"cells", grid(rows)},
                   {"marks", marksP({{"is-current", curC}, {"is-src", srcC}})},
                   {"panels", obj({{"dictionary", arrS(dict)}, {"string", str(s)}})},
                   {"note", str(note)}}));
    };

    frame(0, -1, "dp[i] = can the first i characters be split? dp[0] is true - the empty prefix");
    for (int i = 1; i <= n; ++i) {
        for (int j = 0; j < i; ++j) {
            if (!dp[j]) continue;
            string piece = s.substr(j, i - j);
            if (words.count(piece)) {
                dp[i] = 1;
                frame(i, j, "dp[" + to_string(j) + "] is reachable and \"" + piece +
                            "\" is a word, so dp[" + to_string(i) + "] is true");
                break;
            }
        }
        if (!dp[i]) frame(i, -1, "no cut makes the first " + to_string(i) +
                                 " characters work - dp[" + to_string(i) + "] stays false");
    }
    frame(n, -1, dp[n] ? "the whole string can be segmented" : "the string cannot be segmented");

    vector<string> cl;
    for (int i = 0; i <= n; ++i) cl.push_back(to_string(i));
    T.dump(cout, obj({{"rows", num(1)}, {"cols", num(n + 1)}, {"colLabels", arrS(cl)}}),
           {{"string", str(s)}, {"canBreak", boolean(dp[n] == 1)}});
}
