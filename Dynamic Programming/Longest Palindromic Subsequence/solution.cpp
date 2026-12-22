// Longest Palindromic Subsequence
// https://leetcode.com/problems/longest-palindromic-subsequence/
//
// dp[i][j] = the longest palindromic subsequence inside s[i..j]. Matching
// ends add 2 to the inner answer; otherwise drop one end or the other and
// take the better. Filled by increasing length, so the inner answer always
// exists before it is needed.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int main() {
    string s = "bbbab";
    int n = (int)s.size();
    const int BLANK = INT_MIN;

    vector<vector<int> > dp(n, vector<int>(n, 0));
    vector<vector<int> > shown(n, vector<int>(n, BLANK));

    auto frame = [&](const vector<pair<int,int> >& hot, const vector<pair<int,int> >& src,
                     const string& note) {
        T.add(obj({{"cells", gridN(shown, BLANK)},
                   {"marks", marksP({{"is-compare", src}, {"is-current", hot}})},
                   {"panels", obj({{"string", str(s)}})},
                   {"note", str(note)}}));
    };

    frame(vector<pair<int,int> >(), vector<pair<int,int> >(),
          "dp[i][j] = the longest palindromic subsequence inside s[i..j]");
    for (int i = n - 1; i >= 0; --i) {
        dp[i][i] = 1;
        shown[i][i] = 1;
        frame(oneP(i, i), vector<pair<int,int> >(),
              "a single character is a palindrome of length 1 - dp[" + to_string(i) + "][" +
              to_string(i) + "] = 1");
    }
    for (int len = 2; len <= n; ++len) {
        for (int i = 0; i + len - 1 < n; ++i) {
            int j = i + len - 1;
            if (s[i] == s[j]) {
                int inner = (i + 1 <= j - 1) ? dp[i + 1][j - 1] : 0;
                dp[i][j] = inner + 2;
                shown[i][j] = dp[i][j];
                vector<pair<int,int> > src;
                if (i + 1 <= j - 1) src.push_back(make_pair(i + 1, j - 1));
                frame(oneP(i, j), src,
                      string("s[") + to_string(i) + "] and s[" + to_string(j) + "] are both '" +
                      s[i] + "' - wrap them around the inner answer " + to_string(inner) +
                      " for " + to_string(dp[i][j]));
            } else {
                dp[i][j] = max(dp[i + 1][j], dp[i][j - 1]);
                shown[i][j] = dp[i][j];
                vector<pair<int,int> > src;
                src.push_back(make_pair(i + 1, j));
                src.push_back(make_pair(i, j - 1));
                frame(oneP(i, j), src,
                      string("s[") + to_string(i) + "] = '" + s[i] + "' and s[" + to_string(j) +
                      "] = '" + s[j] + "' differ - drop one end: max(" + to_string(dp[i + 1][j]) +
                      ", " + to_string(dp[i][j - 1]) + ") = " + to_string(dp[i][j]));
            }
        }
    }
    frame(oneP(0, n - 1), vector<pair<int,int> >(),
          "dp[0][" + to_string(n - 1) + "] = " + to_string(dp[0][n - 1]) +
          " - the answer for the whole string");

    cerr << "answer: " << dp[0][n - 1] << endl;
    vector<string> rl, cl;
    for (int i = 0; i < n; ++i) {
        rl.push_back("i=" + to_string(i) + " " + string(1, s[i]));
        cl.push_back("j=" + to_string(i) + " " + string(1, s[i]));
    }
    T.dump(cout, obj({{"rows", num(n)}, {"cols", num(n)},
                      {"rowLabels", arrS(rl)}, {"colLabels", arrS(cl)}}),
           {{"answer", num(dp[0][n - 1])}});
    return 0;
}

/*
time:  O(n^2)
space: O(n^2), reducible to O(n) by keeping two rows

notes to self:
only the upper triangle is meaningful - i > j describes an empty range. The
loop order (by increasing length) is what guarantees dp[i+1][j-1] is already
computed.
*/
