// Longest Substring with At Most K Distinct Characters
// https://leetcode.com/problems/longest-substring-with-at-most-k-distinct-characters/
//
// Grow the right edge freely; when the window holds more than k distinct
// characters, walk the left edge in until one character is gone entirely.
// The widest the window ever gets is the answer.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int main() {
    string s = "eceballoon";
    int k = 3, n = (int)s.size();
    vector<string> chars;
    for (int i = 0; i < n; ++i) chars.push_back(string(1, s[i]));

    map<char,int> cnt;
    int l = 0, best = 0, bestL = 0;
    auto view = [&]() {
        vector<string> v;
        for (map<char,int>::iterator it = cnt.begin(); it != cnt.end(); ++it)
            v.push_back(string(1, it->first) + " x" + to_string(it->second));
        return v;
    };
    auto frame = [&](int lo, int hi, const string& cls, const string& note) {
        vector<int> win, bestWin;
        for (int i = lo; i <= hi && i < n; ++i) if (i >= 0) win.push_back(i);
        for (int i = bestL; i < bestL + best; ++i) bestWin.push_back(i);
        T.add(obj({{"stack", arrS(view())},
                   {"marks", marks({{"is-window", win}, {"is-done", bestWin}, {cls, one(hi)}})},
                   {"panels", obj({{"distinct", str(to_string(cnt.size()) + " / " + to_string(k))},
                                   {"longest", num(best)}})},
                   {"note", str(note)}}));
    };

    frame(0, -1, "is-current",
          "longest stretch of \"" + s + "\" using at most " + to_string(k) + " distinct characters");
    for (int r = 0; r < n; ++r) {
        cnt[s[r]]++;
        frame(l, r, "is-current",
              string("'") + s[r] + "' enters - the window now has " + to_string(cnt.size()) +
              " distinct character(s)");
        while ((int)cnt.size() > k) {
            char gone = s[l];
            if (--cnt[gone] == 0) {
                cnt.erase(gone);
                frame(l + 1, r, "is-bad",
                      string("drop '") + gone + "' from the left - that was its last copy, so the window is back to " +
                      to_string(cnt.size()) + " distinct");
            } else {
                frame(l + 1, r, "is-dim",
                      string("drop one '") + gone + "' from the left - " + to_string(cnt[gone]) +
                      " still inside, so the distinct count is unchanged");
            }
            ++l;
        }
        if (r - l + 1 > best) {
            best = r - l + 1; bestL = l;
            frame(l, r, "is-ok",
                  "window [" + to_string(l) + ", " + to_string(r) + "] is " + to_string(best) +
                  " long - a new best: \"" + s.substr(bestL, best) + "\"");
        }
    }
    frame(-1, -1, "is-current",
          "longest: \"" + s.substr(bestL, best) + "\" (" + to_string(best) + " characters)");

    cerr << "answer: " << best << endl;
    T.dump(cout, obj({{"input", arrS(chars)}, {"stackLabel", str("characters in the window")}}),
           {{"answer", num(best)}});
    return 0;
}

/*
time:  O(n) - the left edge only moves forward
space: O(k)

notes to self:
erasing the map entry at count 0 is what keeps cnt.size() honest; leaving a
zero behind makes the window believe a character is still present.
*/
