// Word Pattern
// https://leetcode.com/problems/word-pattern/
//
// A bijection between pattern letters and words, so both directions must be
// checked. Letter to word alone wrongly accepts "abba" against "dog dog dog
// dog", because two letters are allowed to share one word.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int main() {
    string pattern = "abba";
    vector<string> words;
    words.push_back("dog"); words.push_back("cat");
    words.push_back("cat"); words.push_back("dog");

    map<char,string> fwd;
    map<string,char> rev;
    vector<string> chars;
    for (size_t i = 0; i < pattern.size(); ++i)
        chars.push_back(string(1, pattern[i]) + ":" + words[i]);

    auto view = [&]() {
        vector<string> v;
        for (map<char,string>::iterator it = fwd.begin(); it != fwd.end(); ++it)
            v.push_back(string(1, it->first) + " -> " + it->second);
        return v;
    };
    auto frame = [&](int i, const string& cls, const string& note) {
        T.add(obj({{"stack", arrS(view())},
                   {"marks", marks({{cls, one(i)}})},
                   {"panels", obj({{"pattern", str(pattern)}, {"pairs", num((int)fwd.size())}})},
                   {"note", str(note)}}));
    };

    frame(-1, "is-current",
          "the mapping has to be a bijection - one letter per word and one word per letter");
    bool ok = (pattern.size() == words.size());
    if (!ok) frame(-1, "is-bad", "the lengths differ - it cannot match");
    for (size_t i = 0; i < pattern.size() && ok; ++i) {
        char p = pattern[i];
        const string& w = words[i];
        if (fwd.count(p) && fwd[p] != w) {
            ok = false;
            frame((int)i, "is-bad",
                  string("'") + p + "' was mapped to \"" + fwd[p] + "\" but here it meets \"" + w +
                  "\" - contradiction");
        } else if (rev.count(w) && rev[w] != p) {
            ok = false;
            frame((int)i, "is-bad",
                  "\"" + w + "\" is already the word for '" + string(1, rev[w]) +
                  "' - two letters cannot share one word");
        } else {
            bool isNew = !fwd.count(p);
            fwd[p] = w; rev[w] = p;
            frame((int)i, "is-ok",
                  string("'") + p + "' <-> \"" + w + "\"" +
                  (isNew ? " is a new pairing" : " agrees with what was recorded"));
        }
    }
    if (ok) frame(-1, "is-current", "every position agreed in both directions - true");

    cerr << "answer: " << (ok ? "true" : "false") << endl;
    T.dump(cout, obj({{"input", arrS(chars)}, {"stackLabel", str("mapping")}}),
           {{"answer", boolean(ok)}});
    return 0;
}

/*
time:  O(total characters)
space: O(distinct words)

notes to self:
this is Isomorphic Strings with words instead of letters - and the same trap:
one map is not enough.
*/
