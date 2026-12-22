// Simplify Path
// https://leetcode.com/problems/simplify-path/
//
// Split on '/'. An empty piece or "." changes nothing, ".." pops the last
// directory if there is one, and anything else is pushed. The canonical path
// is the stack joined with single slashes.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

static vector<string> split(const string& p) {
    vector<string> out;
    string cur;
    for (size_t i = 0; i <= p.size(); ++i) {
        if (i == p.size() || p[i] == '/') { out.push_back(cur); cur.clear(); }
        else cur += p[i];
    }
    return out;
}

string solve(const string& p) {
    vector<string> st;
    vector<string> parts = split(p);
    for (size_t i = 0; i < parts.size(); ++i) {
        const string& t = parts[i];
        if (t.empty() || t == ".") continue;
        if (t == "..") { if (!st.empty()) st.pop_back(); }
        else st.push_back(t);
    }
    string out;
    for (size_t i = 0; i < st.size(); ++i) out += "/" + st[i];
    return out.empty() ? "/" : out;
}

int main() {
    string p = "/home//foo/../bar/./baz/../../qux";
    vector<string> parts = split(p);
    vector<string> chars;
    for (size_t i = 0; i < parts.size(); ++i)
        chars.push_back(parts[i].empty() ? string("~") : parts[i]);

    vector<string> st;
    auto frame = [&](int i, const string& cls, const string& note) {
        string cur;
        for (size_t k = 0; k < st.size(); ++k) cur += "/" + st[k];
        T.add(obj({{"stack", arrS(st)},
                   {"marks", marks({{cls, one(i)}})},
                   {"panels", obj({{"path so far", str(cur.empty() ? "/" : cur)}})},
                   {"note", str(note)}}));
    };

    frame(-1, "is-current",
          "split on '/' - the pieces are the only thing that matters (~ is an empty piece)");
    for (size_t i = 0; i < parts.size(); ++i) {
        const string& t = parts[i];
        if (t.empty()) {
            frame((int)i, "is-dim", "empty piece (a doubled or trailing slash) - ignore it");
        } else if (t == ".") {
            frame((int)i, "is-dim", "\".\" means this directory - ignore it");
        } else if (t == "..") {
            if (st.empty()) {
                frame((int)i, "is-bad", "\"..\" at the root - there is nothing above /, so ignore it");
            } else {
                string gone = st.back();
                st.pop_back();
                frame((int)i, "is-bad", "\"..\" - go up, dropping \"" + gone + "\"");
            }
        } else {
            st.push_back(t);
            frame((int)i, "is-ok", "\"" + t + "\" is a real directory - push it");
        }
    }
    string out;
    for (size_t k = 0; k < st.size(); ++k) out += "/" + st[k];
    if (out.empty()) out = "/";
    frame(-1, "is-current", "canonical path: " + out);

    cerr << "answer: " << solve(p) << endl;
    T.dump(cout, obj({{"input", arrS(chars)}, {"stackLabel", str("directories")}}),
           {{"answer", str(out)}});
    return 0;
}

/*
time:  O(n)
space: O(n)

notes to self:
".." at the root is a no-op, not an error, and the result never has a
trailing slash unless it is just "/".
*/
