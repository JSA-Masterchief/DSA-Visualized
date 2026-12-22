// Find the Index of the First Occurrence in a String  (KMP)
// https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/
//
// Knuth-Morris-Pratt. The failure table says, for each prefix of the needle,
// how much of it is also a suffix of itself. On a mismatch that lets the
// needle slide forward without the haystack pointer ever going backwards.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

static vector<int> failure(const string& p) {
    vector<int> f(p.size(), 0);
    for (size_t i = 1, k = 0; i < p.size(); ++i) {
        while (k > 0 && p[i] != p[k]) k = f[k - 1];
        if (p[i] == p[k]) ++k;
        f[i] = (int)k;
    }
    return f;
}

int solve(const string& h, const string& p) {
    if (p.empty()) return 0;
    vector<int> f = failure(p);
    for (size_t i = 0, k = 0; i < h.size(); ++i) {
        while (k > 0 && h[i] != p[k]) k = f[k - 1];
        if (h[i] == p[k]) ++k;
        if (k == p.size()) return (int)(i - k + 1);
    }
    return -1;
}

int main() {
    string h = "ababcabcabababd", p = "ababd";
    vector<string> chars;
    for (size_t i = 0; i < h.size(); ++i) chars.push_back(string(1, h[i]));
    vector<int> f = failure(p);

    string ftab;
    for (size_t i = 0; i < f.size(); ++i)
        ftab += (i ? " " : "") + string(1, p[i]) + ":" + to_string(f[i]);

    vector<string> state;
    T.add(obj({{"stack", arrS(state)}, {"marks", marks({})},
               {"panels", obj({{"needle", str(p)}, {"failure", str(ftab)},
                               {"matched", num(0)}})},
               {"note", str("search for \"" + p + "\"; the failure table says how far to fall back")}}));

    int ans = -1;
    size_t k = 0;
    for (size_t i = 0; i < h.size() && ans < 0; ++i) {
        while (k > 0 && h[i] != p[k]) {
            size_t nk = f[k - 1];
            T.add(obj({{"stack", arrS(state)},
                       {"marks", marks({{"is-bad", one((int)i)}})},
                       {"panels", obj({{"needle", str(p)}, {"failure", str(ftab)},
                                       {"matched", num((int)k)}})},
                       {"note", str("'" + string(1, h[i]) + "' breaks the match at needle position " +
                                   to_string(k) + " - fall back to " + to_string(nk) +
                                   ", the haystack pointer does not move")}}));
            k = nk;
        }
        if (h[i] == p[k]) {
            ++k;
            vector<int> span;
            for (size_t q = i + 1 - k; q <= i; ++q) span.push_back((int)q);
            T.add(obj({{"stack", arrS(state)},
                       {"marks", marks({{"is-ok", span}, {"is-current", one((int)i)}})},
                       {"panels", obj({{"needle", str(p)}, {"failure", str(ftab)},
                                       {"matched", num((int)k)}})},
                       {"note", str("'" + string(1, h[i]) + "' matches - " + to_string(k) +
                                   " of " + to_string(p.size()) + " characters aligned")}}));
        } else {
            T.add(obj({{"stack", arrS(state)},
                       {"marks", marks({{"is-dim", one((int)i)}})},
                       {"panels", obj({{"needle", str(p)}, {"failure", str(ftab)},
                                       {"matched", num((int)k)}})},
                       {"note", str("'" + string(1, h[i]) + "' does not start a match - move on")}}));
        }
        if (k == p.size()) {
            ans = (int)(i - k + 1);
            vector<int> span;
            for (size_t q = i + 1 - k; q <= i; ++q) span.push_back((int)q);
            T.add(obj({{"stack", arrS(state)},
                       {"marks", marks({{"is-ok", span}})},
                       {"panels", obj({{"needle", str(p)}, {"failure", str(ftab)},
                                       {"matched", num((int)k)}})},
                       {"note", str("whole needle matched - it starts at index " + to_string(ans))}}));
        }
    }
    if (ans < 0) {
        T.add(obj({{"stack", arrS(state)}, {"marks", marks({})},
                   {"panels", obj({{"needle", str(p)}, {"failure", str(ftab)}, {"matched", num(0)}})},
                   {"note", str("haystack exhausted - not found, answer is -1")}}));
    }

    cerr << "answer: " << solve(h, p) << endl;
    T.dump(cout, obj({{"input", arrS(chars)}, {"stackLabel", str("notes")}}),
           {{"answer", num(ans)}});
    return 0;
}

/*
time:  O(|h| + |p|) - the haystack pointer only ever moves forward, and the
       total fallback is bounded by the total advance
space: O(|p|) for the failure table

notes to self:
f[i] = length of the longest proper prefix of p[0..i] that is also a suffix
of it. That is what makes a fallback safe: those characters are known to
match already.
*/
