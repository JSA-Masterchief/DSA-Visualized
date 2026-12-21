// Valid Anagram
// https://leetcode.com/problems/valid-anagram/
//
// Two words are anagrams exactly when their letter counts match. Count up
// for the first word, count down for the second; if every tally lands back
// on zero the words use the same letters. O(n), no sorting.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    string s = "listen", t = "silent";
    const int n = (int)s.size();
    Trace T;

    map<char,int> cnt;
    auto tally = [&]() {
        vector<string> parts;
        for (map<char,int>::iterator it = cnt.begin(); it != cnt.end(); ++it)
            parts.push_back(string(1, it->first) + ":" + to_string(it->second));
        return arrS(parts);
    };
    auto frame = [&](int si, int ti, const string& note) {
        vector<string> rowS, rowT;
        for (int i = 0; i < n; ++i) rowS.push_back(string(1, s[i]));
        for (int i = 0; i < (int)t.size(); ++i) rowT.push_back(string(1, t[i]));
        vector<pair<int,int> > cur;
        if (si >= 0) cur.push_back(make_pair(0, si));
        if (ti >= 0) cur.push_back(make_pair(1, ti));
        T.add(obj({{"cells", raw({arrS(rowS), arrS(rowT)})},
                   {"marks", marksP({{"is-current", cur}})},
                   {"panels", obj({{"letter tallies", tally()}})},
                   {"note", str(note)}}));
    };

    frame(-1, -1, "count up through the first word, down through the second");
    if (s.size() != t.size()) {
        frame(-1, -1, "different lengths - cannot be anagrams");
    } else {
        for (int i = 0; i < n; ++i) {
            cnt[s[i]]++;
            frame(i, -1, string("+1 for ") + s[i] + " (now " + to_string(cnt[s[i]]) + ")");
        }
        for (int i = 0; i < n; ++i) {
            cnt[t[i]]--;
            if (cnt[t[i]] == 0) cnt.erase(t[i]);
            frame(-1, i, string("-1 for ") + t[i] +
                         (cnt.count(t[i]) ? " (now " + to_string(cnt[t[i]]) + ")" : " (back to zero, removed)"));
        }
    }
    bool ok = cnt.empty() && s.size() == t.size();
    frame(-1, -1, ok ? "every tally is zero - they are anagrams"
                     : "some tally is left over - not anagrams");

    T.dump(cout, obj({{"rows", num(2)}, {"cols", num(n)},
                      {"rowLabels", arrS({s, t})}}),
           {{"isAnagram", boolean(ok)}});
}
