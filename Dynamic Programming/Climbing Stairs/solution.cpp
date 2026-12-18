// Climbing Stairs — the "hello world" of dynamic programming.
//
// You can climb 1 or 2 steps at a time. How many distinct ways to reach step n?
// To land on step i your last move came from step i-1 (a 1-step) or step i-2 (a
// 2-step), so:
//
//     dp[i] = dp[i-1] + dp[i-2],   dp[0] = dp[1] = 1
//
// That's the Fibonacci sequence. Filling dp bottom-up turns an exponential
// recursion into an O(n) sweep because each subproblem is solved once and
// reused instead of recomputed.
//
// Prints the table-filling trace as JSON:
//     g++ -std=c++17 -O2 "solution.cpp" -o climb && ./climb > steps.json
//
#include <bits/stdc++.h>
using namespace std;

int main() {
    const int n = 6;
    vector<long long> dp(n + 1, -1); // -1 = not filled yet (emitted as null)

    vector<string> steps;
    auto snap = [&](int cur, vector<int> sources, const string& note){
        string vals = "[";
        for (int i = 0; i <= n; ++i) vals += (i ? "," : "") + (dp[i] < 0 ? string("null") : to_string(dp[i]));
        vals += "]";
        string src = "[";
        for (size_t i = 0; i < sources.size(); ++i) src += (i ? "," : "") + to_string(sources[i]);
        src += "]";
        steps.push_back("{\"i\":" + to_string(cur) + ",\"sources\":" + src +
                        ",\"values\":" + vals + ",\"note\":\"" + note + "\"}");
    };

    dp[0] = 1; snap(0, {}, "base case: dp[0] = 1 (one way to stand at the bottom)");
    dp[1] = 1; snap(1, {}, "base case: dp[1] = 1 (one single step)");
    for (int i = 2; i <= n; ++i) {
        dp[i] = dp[i - 1] + dp[i - 2];
        snap(i, {i - 1, i - 2},
             "dp[" + to_string(i) + "] = dp[" + to_string(i - 1) + "] + dp[" + to_string(i - 2) +
             "] = " + to_string(dp[i - 1]) + " + " + to_string(dp[i - 2]) + " = " + to_string(dp[i]));
    }
    snap(-1, {n}, "answer: dp[" + to_string(n) + "] = " + to_string(dp[n]) + " ways to climb " + to_string(n) + " stairs");

    cout << "{\n  \"n\": " << n << ",\n  \"answer\": " << dp[n] << ",\n  \"steps\": [\n";
    for (size_t i = 0; i < steps.size(); ++i)
        cout << "    " << steps[i] << (i + 1 < steps.size() ? ",\n" : "\n");
    cout << "  ]\n}\n";
    return 0;
}
