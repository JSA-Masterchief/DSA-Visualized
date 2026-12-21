// Longest Repeating Character Replacement
// https://leetcode.com/problems/longest-repeating-character-replacement/
//
// A window is valid when (its length - the count of its most common
// character) is at most k: that difference is how many letters would have
// to be changed. Grow on the right, and shrink from the left whenever the
// window stops being valid.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    string s = "AABABBA";
    const int k = 1, n = (int)s.size();
    Trace T;

    map<char,int> cnt;
    int left = 0, most = 0, best = 0, bl = 0, br = 0;
    for (int r = 0; r < n; ++r) {
        cnt[s[r]]++;
        most = max(most, cnt[s[r]]);
        T.add(obj({{"action", str("window")}, {"left", num(left)}, {"right", num(r)},
                   {"note", str(string("add '") + s[r] + "' - window length " +
                                to_string(r - left + 1) + ", most common appears " +
                                to_string(most) + " times, so " +
                                to_string(r - left + 1 - most) + " would need changing")}}));
        while (r - left + 1 - most > k) {
            cnt[s[left]]--;
            ++left;
            T.add(obj({{"action", str("window")}, {"left", num(left)}, {"right", num(r)},
                       {"note", str("more than " + to_string(k) +
                                    " changes needed - shrink from the left")}}));
        }
        if (r - left + 1 > best) {
            best = r - left + 1; bl = left; br = r;
            T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>())},
                       {"note", str("valid window of length " + to_string(best) + " - a new best")}}));
        }
    }
    vector<int> span;
    for (int i = bl; i <= br; ++i) span.push_back(i);
    T.add(obj({{"action", str("window")}, {"left", num(bl)}, {"right", num(br)},
               {"note", str("longest achievable run is " + to_string(best) + " with " +
                            to_string(k) + " replacement(s)")}}));
    T.add(obj({{"action", str("lock")}, {"indices", arrI(span)},
               {"note", str("answer: " + to_string(best))}}));

    vector<string> chars;
    for (int i = 0; i < n; ++i) chars.push_back(string(1, s[i]));
    T.dump(cout, obj({{"array", arrS(chars)}}), {{"k", num(k)}, {"answer", num(best)}});
}
