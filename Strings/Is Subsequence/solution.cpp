// Is Subsequence
// https://leetcode.com/problems/is-subsequence/
//
// Two pointers, both only ever moving forward. The s pointer advances only on
// a match; if it reaches the end of s, every character was found in order.
// Greedily taking the earliest match is always safe.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

bool solve(const string& s, const string& t) {
    size_t i = 0;
    for (size_t j = 0; j < t.size() && i < s.size(); ++j)
        if (s[i] == t[j]) ++i;
    return i == s.size();
}

int main() {
    string s = "ace", t = "abcde";
    vector<string> chars;
    for (size_t j = 0; j < t.size(); ++j) chars.push_back(string(1, t[j]));

    size_t i = 0;
    vector<string> matched;
    T.add(obj({{"stack", arrS(matched)}, {"marks", marks({})},
               {"panels", obj({{"looking for", str(string(1, s[0]))},
                               {"needle", str(s)}})},
               {"note", str("is \"" + s + "\" a subsequence of \"" + t + "\"?")}}));
    for (size_t j = 0; j < t.size() && i < s.size(); ++j) {
        bool hit = (s[i] == t[j]);
        T.add(obj({{"stack", arrS(matched)},
                   {"marks", marks({{hit ? "is-ok" : "is-dim", one((int)j)}})},
                   {"panels", obj({{"looking for", str(string(1, s[i]))}, {"needle", str(s)}})},
                   {"note", str(string("t[") + to_string(j) + "] = '" + string(1, t[j]) + "'" +
                               (hit ? string(" matches - take it and move on in s")
                                    : string(" is not '") + string(1, s[i]) + "' - skip it"))}}));
        if (hit) {
            matched.push_back(string(1, t[j]));
            ++i;
        }
    }
    bool ans = (i == s.size());
    T.add(obj({{"stack", arrS(matched)}, {"marks", marks({})},
               {"panels", obj({{"looking for", str(ans ? "nothing left" : string(1, s[i]))},
                               {"needle", str(s)}})},
               {"note", str(ans ? "every character of \"" + s + "\" was found in order - true"
                                : "ran out of t before matching all of s - false")}}));

    cerr << "answer: " << (solve(s, t) ? "true" : "false") << endl;
    T.dump(cout, obj({{"input", arrS(chars)}, {"stackLabel", str("matched")}}),
           {{"answer", boolean(ans)}});
    return 0;
}

/*
time:  O(|t|)
space: O(1)

notes to self:
greedy is correct here: if some later occurrence of s[i] works, the earliest
one works too, because it leaves strictly more of t for the rest of s.
*/
