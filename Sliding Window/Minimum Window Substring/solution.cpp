// Minimum Window Substring
// https://leetcode.com/problems/minimum-window-substring/
//
// Grow the right edge until the window covers every required character,
// then shrink the left edge as far as it will go while still covering. A
// counter of how many requirements are satisfied makes the check O(1).
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

string solve(const string& s, const string& t) {
    int need[128] = {0}, have[128] = {0};
    for (size_t i = 0; i < t.size(); ++i) need[(int)t[i]]++;
    int required = 0;
    for (int c = 0; c < 128; ++c) if (need[c]) ++required;
    int formed = 0, bestLen = INT_MAX, bestL = 0, l = 0;
    for (int r = 0; r < (int)s.size(); ++r) {
        int c = s[r];
        if (need[c]) { if (++have[c] == need[c]) ++formed; }
        while (formed == required) {
            if (r - l + 1 < bestLen) { bestLen = r - l + 1; bestL = l; }
            int d = s[l];
            if (need[d] && have[d]-- == need[d]) --formed;
            ++l;
        }
    }
    return bestLen == INT_MAX ? "" : s.substr(bestL, bestLen);
}

int main() {
    string s = "ADOBECODEBANC", t = "ABC";
    int n = (int)s.size();
    vector<string> chars;
    for (int i = 0; i < n; ++i) chars.push_back(string(1, s[i]));

    int need[128] = {0}, have[128] = {0};
    for (size_t i = 0; i < t.size(); ++i) need[(int)t[i]]++;
    int required = 0;
    for (int c = 0; c < 128; ++c) if (need[c]) ++required;

    auto counts = [&]() {
        vector<string> v;
        for (int c = 'A'; c <= 'Z'; ++c)
            if (need[c]) v.push_back(string(1, (char)c) + ": " + to_string(have[c]) + "/" +
                                     to_string(need[c]));
        return v;
    };
    int formed = 0, bestLen = INT_MAX, bestL = 0, l = 0;
    auto frame = [&](int lo, int hi, const string& cls, const string& note) {
        vector<int> win;
        for (int k = lo; k <= hi && k < n; ++k) if (k >= 0) win.push_back(k);
        vector<int> best;
        if (bestLen != INT_MAX)
            for (int k = bestL; k < bestL + bestLen; ++k) best.push_back(k);
        T.add(obj({{"stack", arrS(counts())},
                   {"marks", marks({{"is-window", win}, {"is-done", best}, {cls, one(hi)}})},
                   {"panels", obj({{"satisfied", str(to_string(formed) + " / " + to_string(required))},
                                   {"best", str(bestLen == INT_MAX ? "none yet"
                                                : s.substr(bestL, bestLen))}})},
                   {"note", str(note)}}));
    };

    frame(0, -1, "is-current",
          "find the shortest window of \"" + s + "\" containing every letter of \"" + t + "\"");
    for (int r = 0; r < n; ++r) {
        int c = s[r];
        if (need[c]) {
            ++have[c];
            if (have[c] == need[c]) {
                ++formed;
                frame(l, r, "is-ok",
                      string("'") + s[r] + "' completes the quota for that letter - " +
                      to_string(formed) + " of " + to_string(required) + " satisfied");
            } else {
                frame(l, r, "is-ok",
                      string("'") + s[r] + "' is needed - now have " + to_string(have[c]) +
                      " of " + to_string(need[c]));
            }
        } else {
            frame(l, r, "is-dim", string("'") + s[r] + "' is not needed, but it widens the window");
        }
        while (formed == required) {
            if (r - l + 1 < bestLen) {
                bestLen = r - l + 1; bestL = l;
                frame(l, r, "is-current",
                      "the window covers everything and is " + to_string(bestLen) +
                      " long - a new best: \"" + s.substr(bestL, bestLen) + "\"");
            }
            int d = s[l];
            bool breaks = (need[d] && have[d] == need[d]);
            if (need[d]) { --have[d]; if (breaks) --formed; }
            frame(l + 1, r, "is-current",
                  string("drop '") + s[l] + "' from the left" +
                  (breaks ? " - that breaks the cover, so stop shrinking" : " - still covered, keep shrinking"));
            ++l;
        }
    }
    frame(-1, -1, "is-current",
          bestLen == INT_MAX ? "no window covers all of \"" + t + "\""
                             : "shortest window: \"" + s.substr(bestL, bestLen) + "\"");

    cerr << "answer: " << solve(s, t) << endl;
    T.dump(cout, obj({{"input", arrS(chars)}, {"stackLabel", str("quota")}}),
           {{"answer", str(bestLen == INT_MAX ? "" : s.substr(bestL, bestLen))}});
    return 0;
}

/*
time:  O(|s| + |t|) - each index enters and leaves the window once
space: O(alphabet)

notes to self:
`formed` only changes when a count crosses its requirement exactly. Comparing
whole maps every step is the version that turns this into O(n * alphabet).
*/
