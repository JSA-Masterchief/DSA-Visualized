// Target Sum
// https://leetcode.com/problems/target-sum/
//
// Every number gets a + or a -. Counting the sign assignments that reach the
// target is a subset-sum count in disguise: let P be the positives, then
// P - (total - P) = target, so P = (total + target) / 2.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int main() {
    vector<int> a;
    int input[] = {1, 1, 2, 3};
    for (int i = 0; i < 4; ++i) a.push_back(input[i]);
    int target = 1;
    int total = 0;
    for (size_t i = 0; i < a.size(); ++i) total += a[i];

    int need2 = total + target;
    int need = need2 / 2;
    const int BLANK = INT_MIN;
    int n = (int)a.size();

    // dp[i][s] = ways to pick a subset of the first i numbers summing to s.
    vector<vector<int> > dp(n + 1, vector<int>(need + 1, 0));
    vector<vector<int> > shown(n + 1, vector<int>(need + 1, BLANK));

    auto frame = [&](const vector<pair<int,int> >& hot, const vector<pair<int,int> >& src,
                     const string& note) {
        T.add(obj({{"cells", gridN(shown, BLANK)},
                   {"marks", marksP({{"is-compare", src}, {"is-current", hot}})},
                   {"panels", obj({{"numbers", str("1 1 2 3")},
                                   {"target", num(target)},
                                   {"positives must sum to", num(need)}})},
                   {"note", str(note)}}));
    };

    vector<pair<int,int> > none;
    frame(none, none,
          "if the plus-signed numbers sum to P, the answer is P - (total - P) = " +
          to_string(target) + ", so P = (" + to_string(total) + " + " + to_string(target) +
          ") / 2 = " + to_string(need));
    dp[0][0] = 1;
    shown[0][0] = 1;
    for (int s = 1; s <= need; ++s) shown[0][s] = 0;
    frame(oneP(0, 0), none,
          "with no numbers chosen there is exactly one way to make 0, and no way to make anything else");

    for (int i = 1; i <= n; ++i) {
        for (int s = 0; s <= need; ++s) {
            dp[i][s] = dp[i - 1][s];
            vector<pair<int,int> > src;
            src.push_back(make_pair(i - 1, s));
            string why = "skip " + to_string(a[i - 1]) + ": " + to_string(dp[i - 1][s]) + " way(s)";
            if (s >= a[i - 1]) {
                dp[i][s] += dp[i - 1][s - a[i - 1]];
                src.push_back(make_pair(i - 1, s - a[i - 1]));
                why += "; take it: " + to_string(dp[i - 1][s - a[i - 1]]) + " more";
            } else {
                why += "; it is too big to take for a sum of " + to_string(s);
            }
            shown[i][s] = dp[i][s];
            frame(oneP(i, s), src,
                  why + " - dp[" + to_string(i) + "][" + to_string(s) + "] = " +
                  to_string(dp[i][s]));
        }
    }
    frame(oneP(n, need), none,
          to_string(dp[n][need]) + " sign assignments reach " + to_string(target));

    cerr << "answer: " << dp[n][need] << endl;
    vector<string> rl, cl;
    rl.push_back("none");
    for (int i = 1; i <= n; ++i) rl.push_back("+" + to_string(a[i - 1]));
    for (int s = 0; s <= need; ++s) cl.push_back("sum " + to_string(s));
    T.dump(cout, obj({{"rows", num(n + 1)}, {"cols", num(need + 1)},
                      {"rowLabels", arrS(rl)}, {"colLabels", arrS(cl)}}),
           {{"answer", num(dp[n][need])}});
    return 0;
}

/*
time:  O(n * need)
space: O(n * need), reducible to O(need)

notes to self:
if total + target is odd, or |target| > total, there is no answer at all -
the subset sum would have to be fractional or out of range.
*/
