// Find All Anagrams in a String
// https://leetcode.com/problems/find-all-anagrams-in-a-string/
//
// A fixed-width window that slides one step at a time. Adding the entering
// character and removing the leaving one keeps the frequency table current
// in O(1), so each position is an O(1) check rather than a re-count.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

vector<int> solve(const string& s, const string& p) {
    vector<int> out;
    int m = (int)p.size(), n = (int)s.size();
    if (n < m) return out;
    int need[26] = {0}, win[26] = {0};
    for (int i = 0; i < m; ++i) need[p[i] - 'a']++;
    for (int i = 0; i < n; ++i) {
        win[s[i] - 'a']++;
        if (i >= m) win[s[i - m] - 'a']--;
        if (i >= m - 1 && memcmp(need, win, sizeof(need)) == 0) out.push_back(i - m + 1);
    }
    return out;
}

int main() {
    string s = "cbaebabacd", p = "abc";
    int n = (int)s.size(), m = (int)p.size();
    vector<string> chars;
    for (int i = 0; i < n; ++i) chars.push_back(string(1, s[i]));

    int need[26] = {0}, win[26] = {0};
    for (int i = 0; i < m; ++i) need[p[i] - 'a']++;
    vector<string> hits;

    auto counts = [&]() {
        vector<string> v;
        for (int c = 0; c < 26; ++c)
            if (need[c] || win[c])
                v.push_back(string(1, (char)('a' + c)) + ": " + to_string(win[c]) + "/" +
                            to_string(need[c]));
        return v;
    };
    auto frame = [&](int lo, int hi, const string& cls, const string& note) {
        vector<int> wmark;
        for (int k = max(0, lo); k <= hi && k < n; ++k) wmark.push_back(k);
        T.add(obj({{"stack", arrS(counts())},
                   {"marks", marks({{"is-window", wmark}, {cls, one(hi)}})},
                   {"panels", obj({{"matches", arrS(hits)},
                                   {"needle", str(p)}})},
                   {"note", str(note)}}));
    };

    frame(0, -1, "is-current",
          "slide a window of width " + to_string(m) + " and compare letter counts with \"" + p + "\"");
    for (int i = 0; i < n; ++i) {
        win[s[i] - 'a']++;
        string note = string("'") + s[i] + "' enters the window";
        if (i >= m) {
            win[s[i - m] - 'a']--;
            note += string("; '") + s[i - m] + "' leaves it";
        }
        int lo = max(0, i - m + 1);
        frame(lo, i, "is-current", note);
        if (i >= m - 1) {
            bool same = (memcmp(need, win, sizeof(need)) == 0);
            if (same) {
                hits.push_back(to_string(i - m + 1));
                frame(lo, i, "is-ok",
                      "counts match exactly - \"" + s.substr(lo, m) +
                      "\" at index " + to_string(lo) + " is an anagram of \"" + p + "\"");
            } else {
                frame(lo, i, "is-bad", "counts differ - not an anagram");
            }
        }
    }
    frame(-1, -1, "is-current",
          to_string(hits.size()) + " anagram start index/indices found");

    vector<int> chk = solve(s, p);
    cerr << "answer:"; for (size_t i = 0; i < chk.size(); ++i) cerr << " " << chk[i]; cerr << endl;
    T.dump(cout, obj({{"input", arrS(chars)}, {"stackLabel", str("window / needed")}}));
    return 0;
}

/*
time:  O(n) - 26 comparisons per step is a constant
space: O(1)

notes to self:
the window only starts comparing once it is full (i >= m - 1), and the
leaving character must be removed before the comparison, not after.
*/
