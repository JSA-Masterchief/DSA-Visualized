// Longest Substring Without Repeating Characters
// https://leetcode.com/problems/longest-substring-without-repeating-characters/
//
// Grow the window to the right. When a repeat appears, jump the left edge
// past the previous copy of that character instead of restarting. The left
// edge only ever moves forward, so the whole scan is O(n).
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    string s = "abcabcbb";
    const int n = (int)s.size();
    Trace T;

    map<char,int> last;
    int left = 0, best = 0, bl = 0, br = 0;
    for (int r = 0; r < n; ++r) {
        T.add(obj({{"action", str("visit")}, {"index", num(r)},
                   {"note", str(string("right edge reaches '") + s[r] + "'")}}));
        if (last.count(s[r]) && last[s[r]] >= left) {
            int jumpTo = last[s[r]] + 1;
            T.add(obj({{"action", str("compare")}, {"indices", arrI(two(last[s[r]], r))},
                       {"note", str(string("'") + s[r] + "' already sits at index " +
                                    to_string(last[s[r]]) + " inside the window")}}));
            left = jumpTo;
            T.add(obj({{"action", str("window")}, {"left", num(left)}, {"right", num(r)},
                       {"note", str("jump the left edge to " + to_string(left) +
                                    " - never backwards, so the scan stays O(n)")}}));
        } else {
            T.add(obj({{"action", str("window")}, {"left", num(left)}, {"right", num(r)},
                       {"note", str(string("'") + s[r] + "' is new - window is " +
                                    s.substr(left, r - left + 1))}}));
        }
        last[s[r]] = r;
        if (r - left + 1 > best) {
            best = r - left + 1; bl = left; br = r;
            T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>())},
                       {"note", str("new longest: " + s.substr(bl, best) + " (length " +
                                    to_string(best) + ")")}}));
        }
    }
    vector<int> span;
    for (int i = bl; i <= br; ++i) span.push_back(i);
    T.add(obj({{"action", str("window")}, {"left", num(bl)}, {"right", num(br)},
               {"note", str("answer: " + s.substr(bl, best) + ", length " + to_string(best))}}));
    T.add(obj({{"action", str("lock")}, {"indices", arrI(span)},
               {"note", str("longest run with no repeats is " + to_string(best) + " characters")}}));

    vector<string> chars;
    for (int i = 0; i < n; ++i) chars.push_back(string(1, s[i]));
    T.dump(cout, obj({{"array", arrS(chars)}}), {{"answer", num(best)}});
}
