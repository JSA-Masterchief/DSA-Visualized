// Perfect Squares
// https://leetcode.com/problems/perfect-squares/
//
// dp[v] = the fewest squares summing to v. Each candidate square s is tried
// as the LAST term, so dp[v] = 1 + min over s of dp[v - s*s]. Unbounded,
// because a square may be used repeatedly.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int main() {
    const int N = 13;
    const int BLANK = INT_MIN;
    vector<int> dp(N + 1, 0), shown(N + 1, BLANK);
    shown[0] = 0;

    auto frame = [&](const vector<int>& hot, const vector<int>& src, const string& note) {
        T.add(obj({{"cells", arrN(shown, BLANK)},
                   {"marks", marks({{"is-compare", src}, {"is-current", hot}})},
                   {"panels", obj({{"rule", str("dp[v] = 1 + min dp[v - s*s]")}})},
                   {"note", str(note)}}));
    };

    frame(one(0), vector<int>(), "dp[0] = 0 - zero needs no squares at all");
    for (int v = 1; v <= N; ++v) {
        int best = INT_MAX, bestSq = 0;
        vector<int> src;
        for (int s = 1; s * s <= v; ++s) {
            src.push_back(v - s * s);
            if (dp[v - s * s] + 1 < best) { best = dp[v - s * s] + 1; bestSq = s * s; }
        }
        dp[v] = best;
        shown[v] = best;
        string opts;
        for (int s = 1; s * s <= v; ++s)
            opts += (opts.empty() ? "" : ", ") + to_string(s * s) + "+dp[" +
                    to_string(v - s * s) + "]=" + to_string(1 + dp[v - s * s]);
        frame(one(v), src,
              "dp[" + to_string(v) + "]: try each square as the last term - " + opts +
              " - best is " + to_string(best) + " (using " + to_string(bestSq) + ")");
    }
    frame(one(N), vector<int>(),
          to_string(N) + " needs " + to_string(dp[N]) + " perfect squares (4 + 9)");

    cerr << "answer: " << dp[N] << endl;
    vector<string> cl;
    for (int i = 0; i <= N; ++i) cl.push_back(to_string(i));
    T.dump(cout, obj({{"rows", num(1)}, {"cols", num(N + 1)}, {"colLabels", arrS(cl)}}),
           {{"answer", num(dp[N])}});
    return 0;
}

/*
time:  O(n * sqrt(n))
space: O(n)

notes to self:
Lagrange proved the answer is never more than 4, so a closed-form check is
possible - but the DP is the one that generalises to any coin set.
*/
