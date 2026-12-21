// Longest Common Subsequence
// https://leetcode.com/problems/longest-common-subsequence/
//
// dp[i][j] = the LCS of the first i characters of one string and the first
// j of the other. Matching characters extend the diagonal answer by one;
// otherwise take the better of dropping one character from either string.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    string A = "abcde", B = "ace";
    const int n = (int)A.size(), m = (int)B.size();
    Trace T;

    vector<vector<int> > dp(n + 1, vector<int>(m + 1, 0));
    // Separate display grid so cells not yet computed render blank rather
    // than as a 0 that looks like a real answer.
    vector<vector<int> > shown(n + 1, vector<int>(m + 1, INT_MIN));
    for (int i = 0; i <= n; ++i) shown[i][0] = 0;
    for (int j = 0; j <= m; ++j) shown[0][j] = 0;
    auto frame = [&](int r, int c, const vector<pair<int,int> >& src, const string& note) {
        T.add(obj({{"cells", gridN(shown, INT_MIN)},
                   {"marks", marksP({{"is-current", oneP(r, c)}, {"is-src", src}})},
                   {"note", str(note)}}));
    };
    frame(-1, -1, vector<pair<int,int> >(), "row 0 and column 0 are 0: an empty string shares nothing");

    for (int i = 1; i <= n; ++i) {
        for (int j = 1; j <= m; ++j) {
            if (A[i - 1] == B[j - 1]) {
                vector<pair<int,int> > src; src.push_back(make_pair(i - 1, j - 1));
                dp[i][j] = dp[i - 1][j - 1] + 1; shown[i][j] = dp[i][j];
                frame(i, j, src, string("'") + A[i - 1] + "' matches '" + B[j - 1] +
                                 "' - extend the diagonal: " + to_string(dp[i - 1][j - 1]) +
                                 " + 1 = " + to_string(dp[i][j]));
            } else {
                vector<pair<int,int> > src;
                src.push_back(make_pair(i - 1, j));
                src.push_back(make_pair(i, j - 1));
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]); shown[i][j] = dp[i][j];
                frame(i, j, src, string("'") + A[i - 1] + "' vs '" + B[j - 1] +
                                 "' differ - take the better of " + to_string(dp[i - 1][j]) +
                                 " and " + to_string(dp[i][j - 1]));
            }
        }
    }
    frame(n, m, vector<pair<int,int> >(), "bottom-right holds the answer: LCS length " +
                                          to_string(dp[n][m]) + " (that is \"ace\")");

    vector<string> rl, cl;
    rl.push_back("-");
    for (int i = 0; i < n; ++i) rl.push_back(string(1, A[i]));
    cl.push_back("-");
    for (int j = 0; j < m; ++j) cl.push_back(string(1, B[j]));
    T.dump(cout, obj({{"rows", num(n + 1)}, {"cols", num(m + 1)},
                      {"rowLabels", arrS(rl)}, {"colLabels", arrS(cl)}}),
           {{"answer", num(dp[n][m])}});
}
