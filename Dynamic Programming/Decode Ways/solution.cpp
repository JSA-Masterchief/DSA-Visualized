// Decode Ways
// https://leetcode.com/problems/decode-ways/
//
// dp[i] = ways to decode the first i characters. The i-th character can
// stand alone if it is not '0', and can pair with the one before it if that
// pair reads 10..26. Fibonacci with two validity conditions.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int solve(const string& s) {
    int n = (int)s.size();
    vector<int> dp(n + 1, 0);
    dp[0] = 1;
    for (int i = 1; i <= n; ++i) {
        if (s[i - 1] != '0') dp[i] += dp[i - 1];
        if (i >= 2) {
            int two = (s[i - 2] - '0') * 10 + (s[i - 1] - '0');
            if (two >= 10 && two <= 26) dp[i] += dp[i - 2];
        }
    }
    return dp[n];
}

int main() {
    string s = "2261";
    int n = (int)s.size();
    const int BLANK = INT_MIN;

    vector<int> dp(n + 1, 0), shown(n + 1, BLANK);
    dp[0] = 1; shown[0] = 1;

    auto frame = [&](const vector<int>& hot, const vector<int>& src, const string& note) {
        T.add(obj({{"cells", arrN(shown, BLANK)},
                   {"marks", marks({{"is-compare", src}, {"is-current", hot}})},
                   {"panels", obj({{"string", str(s)},
                                   {"rule", str("A=1 ... Z=26, and '0' alone decodes to nothing")}})},
                   {"note", str(note)}}));
    };

    frame(one(0), vector<int>(),
          "dp[0] = 1 - the empty prefix has exactly one decoding, the empty one");
    for (int i = 1; i <= n; ++i) {
        vector<int> src;
        string why;
        if (s[i - 1] != '0') {
            dp[i] += dp[i - 1];
            src.push_back(i - 1);
            why = string("'") + s[i - 1] + "' stands alone, so every decoding of the first " +
                  to_string(i - 1) + " extends: +" + to_string(dp[i - 1]);
        } else {
            why = "'0' cannot stand alone";
        }
        if (i >= 2) {
            int two = (s[i - 2] - '0') * 10 + (s[i - 1] - '0');
            if (two >= 10 && two <= 26) {
                dp[i] += dp[i - 2];
                src.push_back(i - 2);
                why += string("; \"") + s[i - 2] + s[i - 1] + "\" = " + to_string(two) +
                       " is a valid letter, so +" + to_string(dp[i - 2]) + " more";
            } else {
                why += string("; \"") + s[i - 2] + s[i - 1] + "\" = " + to_string(two) +
                       " is outside 10..26, so it cannot pair";
            }
        }
        shown[i] = dp[i];
        frame(one(i), src, why + " - dp[" + to_string(i) + "] = " + to_string(dp[i]));
    }
    frame(one(n), vector<int>(),
          "dp[" + to_string(n) + "] = " + to_string(dp[n]) + " ways to decode \"" + s + "\"");

    cerr << "answer: " << solve(s) << endl;
    vector<string> cl;
    cl.push_back("empty");
    for (int i = 1; i <= n; ++i) cl.push_back(string(1, s[i - 1]));
    T.dump(cout, obj({{"rows", num(1)}, {"cols", num(n + 1)}, {"colLabels", arrS(cl)}}),
           {{"answer", num(dp[n])}});
    return 0;
}

/*
time:  O(n)
space: O(n), or O(1) keeping only the last two values

notes to self:
"06" is not a valid pair - the leading zero makes it a different string from
"6". That is why the range test is 10..26, not 1..26.
*/
