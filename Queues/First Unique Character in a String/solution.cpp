// First Unique Character in a String
// https://leetcode.com/problems/first-unique-character-in-a-string/
//
// Count every character first, then scan again and return the first index
// whose count is 1. Two linear passes beat any attempt to decide on the fly,
// because a character's uniqueness is not known until the end.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int solve(const string& s) {
    int cnt[26] = {0};
    for (size_t i = 0; i < s.size(); ++i) cnt[s[i] - 'a']++;
    for (size_t i = 0; i < s.size(); ++i) if (cnt[s[i] - 'a'] == 1) return (int)i;
    return -1;
}

int main() {
    string s = "loveleetcode";
    int n = (int)s.size();
    vector<string> chars;
    for (int i = 0; i < n; ++i) chars.push_back(string(1, s[i]));

    int cnt[26] = {0};
    auto view = [&]() {
        vector<string> v;
        for (int c = 0; c < 26; ++c)
            if (cnt[c]) v.push_back(string(1, (char)('a' + c)) + " x" + to_string(cnt[c]));
        return v;
    };
    auto frame = [&](int i, const string& cls, const string& phase, const string& note) {
        T.add(obj({{"stack", arrS(view())},
                   {"marks", marks({{cls, one(i)}})},
                   {"panels", obj({{"pass", str(phase)}})},
                   {"note", str(note)}}));
    };

    frame(-1, "is-current", "pass 1: count",
          "uniqueness is not knowable until the whole string has been read");
    for (int i = 0; i < n; ++i) {
        cnt[s[i] - 'a']++;
        frame(i, "is-current", "pass 1: count",
              string("'") + s[i] + "' seen " + to_string(cnt[s[i] - 'a']) + " time(s)");
    }
    int ans = -1;
    for (int i = 0; i < n && ans < 0; ++i) {
        int c = cnt[s[i] - 'a'];
        if (c == 1) {
            ans = i;
            frame(i, "is-ok", "pass 2: scan",
                  string("'") + s[i] + "' has count 1 - index " + to_string(i) +
                  " is the first unique character");
        } else {
            frame(i, "is-bad", "pass 2: scan",
                  string("'") + s[i] + "' appears " + to_string(c) + " times - keep looking");
        }
    }
    if (ans < 0)
        frame(-1, "is-current", "pass 2: scan", "every character repeats - the answer is -1");

    cerr << "answer: " << solve(s) << endl;
    T.dump(cout, obj({{"input", arrS(chars)}, {"stackLabel", str("counts")}}),
           {{"answer", num(ans)}});
    return 0;
}

/*
time:  O(n), two passes
space: O(1) - fixed alphabet

notes to self:
the second pass walks the string, not the count table, because the answer is
the earliest index, not the smallest letter.
*/
