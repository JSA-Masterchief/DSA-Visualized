// Longest Palindromic Substring (expand around centre)
// https://leetcode.com/problems/longest-palindromic-substring/
//
// Every palindrome has a centre - either a character, or the gap between
// two. Try all 2n-1 centres and push outwards while the characters match.
// O(n^2) time but O(1) space, and far easier to get right than the DP.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    string s = "babadada";
    const int n = (int)s.size();
    Trace T;

    int bestL = 0, bestR = 0;
    auto expand = [&](int l, int r, const string& kind) {
        T.add(obj({{"action", str("setBounds")}, {"left", num(max(l,0))}, {"right", num(min(r,n-1))},
                   {"note", str("try the " + kind + " centre at " + to_string(l) +
                                (l == r ? "" : "/" + to_string(r)))}}));
        while (l >= 0 && r < n && s[l] == s[r]) {
            T.add(obj({{"action", str("window")}, {"left", num(l)}, {"right", num(r)},
                       {"note", str(string(1, s[l]) + " == " + string(1, s[r]) +
                                    ", so " + s.substr(l, r - l + 1) + " is a palindrome")}}));
            if (r - l > bestR - bestL) {
                bestL = l; bestR = r;
                T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>())},
                           {"note", str("new longest: " + s.substr(bestL, bestR - bestL + 1))}}));
            }
            --l; ++r;
        }
        if (l >= 0 && r < n)
            T.add(obj({{"action", str("compare")}, {"indices", arrI(two(l, r))},
                       {"note", str(string(1, s[l]) + " != " + string(1, s[r]) + " - stop expanding")}}));
    };

    for (int c = 0; c < n; ++c) {
        expand(c, c, "odd");
        if (c + 1 < n && s[c] == s[c + 1]) expand(c, c + 1, "even");
    }
    vector<int> span;
    for (int i = bestL; i <= bestR; ++i) span.push_back(i);
    T.add(obj({{"action", str("window")}, {"left", num(bestL)}, {"right", num(bestR)},
               {"note", str("longest palindromic substring is " + s.substr(bestL, bestR - bestL + 1))}}));
    T.add(obj({{"action", str("lock")}, {"indices", arrI(span)},
               {"note", str("answer: " + s.substr(bestL, bestR - bestL + 1))}}));

    vector<string> chars;
    for (int i = 0; i < n; ++i) chars.push_back(string(1, s[i]));
    T.dump(cout, obj({{"array", arrS(chars)}}),
           {{"answer", str(s.substr(bestL, bestR - bestL + 1))}});
}
