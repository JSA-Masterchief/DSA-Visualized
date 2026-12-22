// Longest Palindromic Substring (the DP table version)
// https://leetcode.com/problems/longest-palindromic-substring/
//
// dp[i][j] is true when s[i..j] is a palindrome. That holds when the two
// ends match and the inside is already known to be a palindrome - so the
// table is filled by increasing length.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int main() {
    string s = "babadada";
    int n = (int)s.size();
    const int BLANK = INT_MIN;

    vector<vector<bool> > dp(n, vector<bool>(n, false));
    vector<vector<int> > shown(n, vector<int>(n, BLANK));
    int bestL = 0, bestLen = 1;

    auto frame = [&](const vector<pair<int,int> >& hot, const vector<pair<int,int> >& src,
                     const string& note) {
        vector<pair<int,int> > best;
        best.push_back(make_pair(bestL, bestL + bestLen - 1));
        T.add(obj({{"cells", gridN(shown, BLANK)},
                   {"marks", marksP({{"is-compare", src}, {"is-answer", best},
                                     {"is-current", hot}})},
                   {"panels", obj({{"string", str(s)},
                                   {"longest", str(s.substr(bestL, bestLen))},
                                   {"legend", str("1 = s[i..j] is a palindrome, 0 = it is not")}})},
                   {"note", str(note)}}));
    };

    frame(vector<pair<int,int> >(), vector<pair<int,int> >(),
          "dp[i][j] = 1 when s[i..j] reads the same both ways");
    for (int i = 0; i < n; ++i) { dp[i][i] = true; shown[i][i] = 1; }
    frame(vector<pair<int,int> >(), vector<pair<int,int> >(),
          "the diagonal is all 1 - every single character is a palindrome");

    for (int len = 2; len <= n; ++len) {
        for (int i = 0; i + len - 1 < n; ++i) {
            int j = i + len - 1;
            bool endsMatch = (s[i] == s[j]);
            bool insideOk = (len == 2) || dp[i + 1][j - 1];
            dp[i][j] = endsMatch && insideOk;
            shown[i][j] = dp[i][j] ? 1 : 0;
            vector<pair<int,int> > src;
            if (len > 2) src.push_back(make_pair(i + 1, j - 1));
            string why;
            if (!endsMatch) {
                why = string("s[") + to_string(i) + "] = '" + s[i] + "' and s[" + to_string(j) +
                      "] = '" + s[j] + "' differ - not a palindrome";
            } else if (!insideOk) {
                why = string("the ends match ('") + s[i] + "') but s[" + to_string(i + 1) + ".." +
                      to_string(j - 1) + "] is not a palindrome, so neither is this";
            } else {
                why = string("the ends match ('") + s[i] + "') and the inside is a palindrome - so is this";
                if (len > bestLen) { bestLen = len; bestL = i; why += ", and it is the longest so far"; }
            }
            frame(oneP(i, j), src, why);
        }
    }
    frame(vector<pair<int,int> >(), vector<pair<int,int> >(),
          "longest palindromic substring: \"" + s.substr(bestL, bestLen) + "\"");

    cerr << "answer: " << s.substr(bestL, bestLen) << endl;
    vector<string> rl, cl;
    for (int i = 0; i < n; ++i) {
        rl.push_back(to_string(i) + " " + string(1, s[i]));
        cl.push_back(to_string(i) + " " + string(1, s[i]));
    }
    T.dump(cout, obj({{"rows", num(n)}, {"cols", num(n)},
                      {"rowLabels", arrS(rl)}, {"colLabels", arrS(cl)}}),
           {{"answer", str(s.substr(bestL, bestLen))}});
    return 0;
}

/*
time:  O(n^2)
space: O(n^2) - the expand-around-centre version is O(1) space for the same
       time, which is why it is usually preferred

notes to self:
len == 2 is its own base case: there is no inside to check, so matching ends
are enough.
*/
