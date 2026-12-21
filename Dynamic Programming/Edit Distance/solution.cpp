// Edit Distance (Levenshtein)
// https://leetcode.com/problems/edit-distance/
//
// dp[i][j] = edits to turn the first i characters of A into the first j of
// B. Matching characters cost nothing and copy the diagonal; otherwise it
// is 1 + the cheapest of replace (diagonal), delete (above) and insert
// (left).
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    string A = "horse", B = "ros";
    const int n = (int)A.size(), m = (int)B.size();
    Trace T;

    vector<vector<int> > dp(n + 1, vector<int>(m + 1, 0));
    // A separate display grid: cells not yet computed render blank rather
    // than as 0, which would read as a real distance.
    vector<vector<int> > shown(n + 1, vector<int>(m + 1, INT_MIN));
    auto frame = [&](int r, int c, const vector<pair<int,int> >& src, const string& note) {
        T.add(obj({{"cells", gridN(shown, INT_MIN)},
                   {"marks", marksP({{"is-current", oneP(r, c)}, {"is-src", src}})},
                   {"note", str(note)}}));
    };

    for (int i = 0; i <= n; ++i) { dp[i][0] = i; shown[i][0] = i; }
    for (int j = 0; j <= m; ++j) { dp[0][j] = j; shown[0][j] = j; }
    frame(-1, -1, vector<pair<int,int> >(),
          "row 0 and column 0 are the cost of deleting or inserting everything");

    for (int i = 1; i <= n; ++i) {
        for (int j = 1; j <= m; ++j) {
            vector<pair<int,int> > src;
            src.push_back(make_pair(i - 1, j - 1));
            if (A[i - 1] == B[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1]; shown[i][j] = dp[i][j];
                frame(i, j, src, string("'") + A[i - 1] + "' matches '" + B[j - 1] +
                                 "' - free, copy the diagonal (" + to_string(dp[i][j]) + ")");
            } else {
                src.push_back(make_pair(i - 1, j));
                src.push_back(make_pair(i, j - 1));
                int rep = dp[i - 1][j - 1], del = dp[i - 1][j], ins = dp[i][j - 1];
                dp[i][j] = 1 + min(rep, min(del, ins)); shown[i][j] = dp[i][j];
                frame(i, j, src, string("'") + A[i - 1] + "' vs '" + B[j - 1] +
                                 "': replace " + to_string(rep) + ", delete " + to_string(del) +
                                 ", insert " + to_string(ins) + " -> 1 + " +
                                 to_string(min(rep, min(del, ins))) + " = " + to_string(dp[i][j]));
            }
        }
    }
    frame(n, m, vector<pair<int,int> >(),
          to_string(dp[n][m]) + " edits turn \"" + A + "\" into \"" + B + "\"");

    vector<string> rl, cl;
    rl.push_back("-");
    for (int i = 0; i < n; ++i) rl.push_back(string(1, A[i]));
    cl.push_back("-");
    for (int j = 0; j < m; ++j) cl.push_back(string(1, B[j]));
    T.dump(cout, obj({{"rows", num(n + 1)}, {"cols", num(m + 1)},
                      {"rowLabels", arrS(rl)}, {"colLabels", arrS(cl)}}),
           {{"answer", num(dp[n][m])}});
}
