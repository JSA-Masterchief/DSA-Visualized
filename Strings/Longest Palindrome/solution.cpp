// Longest Palindrome
// https://leetcode.com/problems/longest-palindrome/
//
// Not about arranging anything: every character with an even count can be
// used in full, every odd count contributes count-1, and if any odd count
// existed at all, one single character can sit in the middle.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int solve(const string& s) {
    int cnt[128];
    memset(cnt, 0, sizeof(cnt));
    for (size_t i = 0; i < s.size(); ++i) cnt[(int)s[i]]++;
    int len = 0; bool odd = false;
    for (int c = 0; c < 128; ++c) {
        len += cnt[c] / 2 * 2;
        if (cnt[c] % 2) odd = true;
    }
    return len + (odd ? 1 : 0);
}

int main() {
    string s = "abccccdd";
    vector<string> chars;
    for (size_t i = 0; i < s.size(); ++i) chars.push_back(string(1, s[i]));

    int cnt[128];
    memset(cnt, 0, sizeof(cnt));
    vector<string> tally;
    T.add(obj({{"stack", arrS(tally)}, {"marks", marks({})},
               {"panels", obj({{"length", num(0)}, {"phase", str("counting")}})},
               {"note", str("count how many times each character appears")}}));
    for (size_t i = 0; i < s.size(); ++i) {
        cnt[(int)s[i]]++;
        tally.clear();
        for (int c = 'a'; c <= 'z'; ++c)
            if (cnt[c]) tally.push_back(string(1, (char)c) + " x" + to_string(cnt[c]));
        T.add(obj({{"stack", arrS(tally)},
                   {"marks", marks({{"is-current", one((int)i)}})},
                   {"panels", obj({{"length", num(0)}, {"phase", str("counting")}})},
                   {"note", str("'" + string(1, s[i]) + "' now seen " +
                               to_string(cnt[(int)s[i]]) + " time(s)")}}));
    }

    int len = 0; bool odd = false;
    for (int c = 'a'; c <= 'z'; ++c) {
        if (!cnt[c]) continue;
        int pairs = cnt[c] / 2;
        len += pairs * 2;
        if (cnt[c] % 2) odd = true;
        vector<int> where;
        for (size_t i = 0; i < s.size(); ++i) if (s[i] == (char)c) where.push_back((int)i);
        T.add(obj({{"stack", arrS(tally)},
                   {"marks", marks({{cnt[c] % 2 ? "is-bad" : "is-ok", where}})},
                   {"panels", obj({{"length", num(len)}, {"phase", str("pairing up")}})},
                   {"note", str("'" + string(1, (char)c) + "' appears " + to_string(cnt[c]) +
                               " times - that is " + to_string(pairs) + " mirror pair(s), " +
                               to_string(pairs * 2) + " characters" +
                               (cnt[c] % 2 ? ", with one left over" : ""))}}));
    }
    if (odd) {
        len += 1;
        T.add(obj({{"stack", arrS(tally)}, {"marks", marks({})},
                   {"panels", obj({{"length", num(len)}, {"phase", str("centre")}})},
                   {"note", str("at least one leftover exists, so one of them can sit alone in the middle: +1")}}));
    }
    T.add(obj({{"stack", arrS(tally)}, {"marks", marks({})},
               {"panels", obj({{"length", num(len)}, {"phase", str("done")}})},
               {"note", str("longest palindrome buildable from \"" + s + "\" has length " +
                           to_string(len))}}));

    cerr << "answer: " << solve(s) << endl;
    T.dump(cout, obj({{"input", arrS(chars)}, {"stackLabel", str("counts")}}),
           {{"answer", num(len)}});
    return 0;
}

/*
time:  O(n)
space: O(1) - the alphabet is fixed

notes to self:
only one odd character can go in the centre, however many characters have odd
counts - hence a single +1, not one per odd character.
*/
