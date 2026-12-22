// Group Shifted Strings
// https://leetcode.com/problems/group-shifted-strings/
//
// Two strings belong together when one is a rotation of the other through
// the alphabet. Normalising by shifting each word so it starts at 'a' turns
// that into plain string equality, which a map can group directly.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

static string key(const string& s) {
    if (s.empty()) return s;
    int shift = s[0] - 'a';
    string k;
    for (size_t i = 0; i < s.size(); ++i) {
        int c = (s[i] - 'a' - shift + 26) % 26;
        k += char('a' + c);
    }
    return k;
}

int main() {
    vector<string> words;
    words.push_back("abc"); words.push_back("bcd"); words.push_back("acef");
    words.push_back("xyz"); words.push_back("az");  words.push_back("ba");
    words.push_back("a");   words.push_back("z");

    map<string, vector<string> > groups;
    auto view = [&]() {
        vector<string> v;
        for (map<string, vector<string> >::iterator it = groups.begin(); it != groups.end(); ++it) {
            string s = it->first + ": ";
            for (size_t i = 0; i < it->second.size(); ++i) s += (i ? " " : "") + it->second[i];
            v.push_back(s);
        }
        return v;
    };
    auto frame = [&](int i, const string& cls, const string& note) {
        T.add(obj({{"stack", arrS(view())},
                   {"marks", marks({{cls, one(i)}})},
                   {"panels", obj({{"groups", num((int)groups.size())}})},
                   {"note", str(note)}}));
    };

    frame(-1, "is-current",
          "shift each word so it starts at 'a' - words in the same shift family then normalise to the same string");
    for (size_t i = 0; i < words.size(); ++i) {
        string k = key(words[i]);
        bool isNew = (groups.find(k) == groups.end());
        groups[k].push_back(words[i]);
        frame((int)i, isNew ? "is-current" : "is-ok",
              "\"" + words[i] + "\" shifted down by " + to_string(words[i][0] - 'a') +
              " becomes \"" + k + "\"" +
              (isNew ? " - a new group" : " - it joins an existing group"));
    }
    frame(-1, "is-current", to_string(groups.size()) + " shift families");

    cerr << "answer: " << groups.size() << " groups" << endl;
    T.dump(cout, obj({{"input", arrS(words)}, {"stackLabel", str("groups by normal form")}}));
    return 0;
}

/*
time:  O(total characters)
space: O(total characters)

notes to self:
the +26 before the modulo matters - without it a letter before the first one
produces a negative index and a garbage character.
*/
