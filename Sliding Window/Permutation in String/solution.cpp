// Permutation in String
// https://leetcode.com/problems/permutation-in-string/
//
// A permutation of the pattern is any window with identical letter counts.
// Rather than recounting each window, slide a fixed-width window adding
// the entering letter and removing the leaving one - O(1) per step.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    string pat = "abc", s = "lecabeeo";
    const int m = (int)pat.size(), n = (int)s.size();
    Trace T;

    map<char,int> need, have;
    for (int i = 0; i < m; ++i) need[pat[i]]++;
    auto countStr = [&](map<char,int>& m2) {
        vector<string> v;
        for (map<char,int>::iterator it = m2.begin(); it != m2.end(); ++it)
            if (it->second > 0) v.push_back(string(1, it->first) + ":" + to_string(it->second));
        return arrS(v);
    };
    bool found = false;
    int at = -1;

    for (int r = 0; r < n; ++r) {
        have[s[r]]++;
        if (r >= m) { have[s[r - m]]--; if (have[s[r - m]] == 0) have.erase(s[r - m]); }
        int left = max(0, r - m + 1);
        T.add(obj({{"action", str("window")}, {"left", num(left)}, {"right", num(r)},
                   {"panels", obj({{"needed", countStr(need)}, {"in window", countStr(have)}})},
                   {"note", str(string("window is \"") + s.substr(left, r - left + 1) +
                                "\" - add '" + s[r] + "'" +
                                (r >= m ? string(", drop '") + s[r - m] + "'" : string("")))}}));
        if (r >= m - 1) {
            bool match = true;
            for (map<char,int>::iterator it = need.begin(); it != need.end(); ++it)
                if (have[it->first] != it->second) match = false;
            if (match) {
                found = true; at = left;
                T.add(obj({{"action", str("foundPair")}, {"indices", arrI(two(left, r))},
                           {"panels", obj({{"needed", countStr(need)}, {"in window", countStr(have)}})},
                           {"note", str("counts match exactly - \"" + s.substr(left, m) +
                                        "\" is a permutation of \"" + pat + "\"")}}));
                break;
            }
        }
    }
    if (!found)
        T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>())},
                   {"note", str("no window matched - no permutation present")}}));

    vector<string> chars;
    for (int i = 0; i < n; ++i) chars.push_back(string(1, s[i]));
    T.dump(cout, obj({{"array", arrS(chars)}}),
           {{"pattern", str(pat)}, {"foundAt", num(at)}});
}
