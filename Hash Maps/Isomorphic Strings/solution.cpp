// Isomorphic Strings
// https://leetcode.com/problems/isomorphic-strings/
//
// A one-to-one mapping has to hold in both directions. Keeping only s -> t
// accepts "badc" -> "baba", because two different source letters are allowed
// to collapse onto the same target. Two maps, checked together, fix that.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

bool solve(const string& s, const string& t) {
    if (s.size() != t.size()) return false;
    char fwd[128] = {0}, rev[128] = {0};
    for (size_t i = 0; i < s.size(); ++i) {
        char a = s[i], b = t[i];
        if (fwd[(int)a] && fwd[(int)a] != b) return false;
        if (rev[(int)b] && rev[(int)b] != a) return false;
        fwd[(int)a] = b; rev[(int)b] = a;
    }
    return true;
}

int main() {
    string s = "paper", t = "title";
    vector<string> chars;
    for (size_t i = 0; i < s.size(); ++i) chars.push_back(string(1, s[i]) + "->" + string(1, t[i]));

    char fwd[128] = {0}, rev[128] = {0};
    auto view = [&]() {
        vector<string> v;
        for (int c = 'a'; c <= 'z'; ++c)
            if (fwd[c]) v.push_back(string(1, (char)c) + " -> " + string(1, fwd[c]));
        return v;
    };
    auto frame = [&](int i, const string& cls, const string& note) {
        T.add(obj({{"stack", arrS(view())},
                   {"marks", marks({{cls, one(i)}})},
                   {"panels", obj({{"s", str(s)}, {"t", str(t)}})},
                   {"note", str(note)}}));
    };

    frame(-1, "is-current",
          "\"" + s + "\" and \"" + t + "\" are isomorphic if the letters map one-to-one, both ways");
    bool ok = true;
    for (size_t i = 0; i < s.size() && ok; ++i) {
        char a = s[i], b = t[i];
        if (fwd[(int)a] && fwd[(int)a] != b) {
            ok = false;
            frame((int)i, "is-bad",
                  string("'") + a + "' was already mapped to '" + string(1, fwd[(int)a]) +
                  "', but here it would need to map to '" + b + "' - not isomorphic");
        } else if (rev[(int)b] && rev[(int)b] != a) {
            ok = false;
            frame((int)i, "is-bad",
                  string("'") + b + "' is already the image of '" + string(1, rev[(int)b]) +
                  "' - two letters cannot share one image");
        } else {
            bool isNew = !fwd[(int)a];
            fwd[(int)a] = b; rev[(int)b] = a;
            frame((int)i, "is-ok",
                  string("'") + a + "' -> '" + b + "'" +
                  (isNew ? " is a new pairing" : " agrees with what was recorded"));
        }
    }
    if (ok) frame(-1, "is-current", "every letter mapped consistently in both directions - true");

    cerr << "answer: " << (solve(s, t) ? "true" : "false") << endl;
    T.dump(cout, obj({{"input", arrS(chars)}, {"stackLabel", str("mapping")}}),
           {{"answer", boolean(ok)}});
    return 0;
}

/*
time:  O(n)
space: O(alphabet)

notes to self:
the reverse map is not optional. With only s -> t, "badc" and "baba" are
wrongly accepted.
*/
