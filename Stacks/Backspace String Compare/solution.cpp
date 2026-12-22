// Backspace String Compare
// https://leetcode.com/problems/backspace-string-compare/
//
// '#' is a backspace. Build each string with a stack - push a letter, pop on
// '#' - and compare the results. (There is an O(1)-space version that walks
// both strings backwards; the stack version is the clear one.)
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

static string typed(const string& s) {
    string st;
    for (size_t i = 0; i < s.size(); ++i) {
        if (s[i] == '#') { if (!st.empty()) st.erase(st.size() - 1); }
        else st += s[i];
    }
    return st;
}

bool solve(const string& a, const string& b) { return typed(a) == typed(b); }

int main() {
    string A = "ab#cd##c", B = "ad##abc#";
    string combined = A + " " + B;
    vector<string> chars;
    for (size_t i = 0; i < combined.size(); ++i)
        chars.push_back(combined[i] == ' ' ? string("|") : string(1, combined[i]));

    string sa, sb;
    auto view = [&]() {
        vector<string> v;
        v.push_back("A: " + (sa.empty() ? string("(empty)") : sa));
        v.push_back("B: " + (sb.empty() ? string("(empty)") : sb));
        return v;
    };
    auto frame = [&](int i, const string& cls, const string& note) {
        T.add(obj({{"stack", arrS(view())},
                   {"marks", marks({{cls, one(i)}})},
                   {"panels", obj({{"A", str(sa.empty() ? "(empty)" : sa)},
                                   {"B", str(sb.empty() ? "(empty)" : sb)}})},
                   {"note", str(note)}}));
    };

    frame(-1, "is-current", "'#' is a backspace; | separates the two strings");
    for (size_t i = 0; i < A.size(); ++i) {
        if (A[i] == '#') {
            if (sa.empty()) frame((int)i, "is-bad", "A: backspace on an empty string does nothing");
            else {
                char gone = sa[sa.size() - 1];
                sa.erase(sa.size() - 1);
                frame((int)i, "is-bad", string("A: backspace deletes '") + gone + "'");
            }
        } else {
            sa += A[i];
            frame((int)i, "is-ok", string("A: type '") + A[i] + "' -> \"" + sa + "\"");
        }
    }
    int off = (int)A.size() + 1;
    for (size_t i = 0; i < B.size(); ++i) {
        int col = off + (int)i;
        if (B[i] == '#') {
            if (sb.empty()) frame(col, "is-bad", "B: backspace on an empty string does nothing");
            else {
                char gone = sb[sb.size() - 1];
                sb.erase(sb.size() - 1);
                frame(col, "is-bad", string("B: backspace deletes '") + gone + "'");
            }
        } else {
            sb += B[i];
            frame(col, "is-ok", string("B: type '") + B[i] + "' -> \"" + sb + "\"");
        }
    }
    bool ans = (sa == sb);
    frame(-1, "is-current",
          "\"" + sa + "\" vs \"" + sb + "\" - " + (ans ? "equal, true" : "different, false"));

    cerr << "answer: " << (solve(A, B) ? "true" : "false") << endl;
    T.dump(cout, obj({{"input", arrS(chars)}, {"stackLabel", str("typed so far")}}),
           {{"answer", boolean(ans)}});
    return 0;
}

/*
time:  O(|a| + |b|)
space: O(|a| + |b|) here; O(1) is possible by scanning from the right and
       counting pending backspaces

notes to self:
a backspace on an empty buffer is a no-op, not an error - the usual off-by-one.
*/
