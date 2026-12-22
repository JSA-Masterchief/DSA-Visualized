// Reverse Words in a String
// https://leetcode.com/problems/reverse-words-in-a-string/
//
// Reverse the whole string, then reverse each word back. The first reverse
// puts the words in the right order but spells each one backwards; the
// second fixes the spelling without disturbing the order.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

string solve(string s) {
    reverse(s.begin(), s.end());
    size_t w = 0, i = 0;
    while (i < s.size()) {
        while (i < s.size() && s[i] == ' ') ++i;
        if (i >= s.size()) break;
        if (w) s[w++] = ' ';
        size_t start = w;
        while (i < s.size() && s[i] != ' ') s[w++] = s[i++];
        reverse(s.begin() + start, s.begin() + w);
    }
    s.resize(w);
    return s;
}

static vector<string> cells(const string& s) {
    vector<string> v;
    for (size_t i = 0; i < s.size(); ++i) v.push_back(s[i] == ' ' ? string("_") : string(1, s[i]));
    return v;
}

int main() {
    string input = "the sky is blue";
    string s = input;

    T.add(obj({{"stack", arrS(cells(s))}, {"marks", marks({})},
               {"panels", obj({{"phase", str("start")}, {"text", str(s)}})},
               {"note", str("input: \"" + input + "\"  (_ marks a space)")}}));
    reverse(s.begin(), s.end());
    T.add(obj({{"stack", arrS(cells(s))}, {"marks", marks({})},
               {"panels", obj({{"phase", str("whole string reversed")}, {"text", str(s)}})},
               {"note", str("reverse everything: \"" + s +
                           "\" - word order is right now, spelling is not")}}));

    size_t i = 0;
    while (i < s.size()) {
        while (i < s.size() && s[i] == ' ') ++i;
        if (i >= s.size()) break;
        size_t start = i;
        while (i < s.size() && s[i] != ' ') ++i;
        vector<int> span;
        for (size_t k = start; k < i; ++k) span.push_back((int)k);
        T.add(obj({{"stack", arrS(cells(s))},
                   {"marks", marks({{"is-current", span}})},
                   {"panels", obj({{"phase", str("found a word")}, {"text", str(s)}})},
                   {"note", str("word at " + to_string(start) + ".." + to_string(i - 1) +
                               " reads \"" + s.substr(start, i - start) + "\" - reverse it back")}}));
        reverse(s.begin() + start, s.begin() + i);
        T.add(obj({{"stack", arrS(cells(s))},
                   {"marks", marks({{"is-ok", span}})},
                   {"panels", obj({{"phase", str("word fixed")}, {"text", str(s)}})},
                   {"note", str("now it reads \"" + s.substr(start, i - start) + "\"")}}));
    }
    T.add(obj({{"stack", arrS(cells(s))}, {"marks", marks({})},
               {"panels", obj({{"phase", str("done")}, {"text", str(s)}})},
               {"note", str("result: \"" + s + "\"")}}));

    cerr << "answer: " << solve(input) << endl;
    vector<string> cl = cells(input);
    T.dump(cout, obj({{"input", arrS(cl)}, {"stackLabel", str("current string")}}),
           {{"answer", str(s)}});
    return 0;
}

/*
time:  O(n) - two passes
space: O(1) if done in place on a mutable buffer

notes to self:
reverse-all then reverse-each-word is the trick that avoids splitting into a
vector of words, which is where the extra O(n) space would come from.
*/
