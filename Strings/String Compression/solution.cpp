// String Compression
// https://leetcode.com/problems/string-compression/
//
// Run-length encode in place. A read pointer measures each run, a write
// pointer lays down the character followed by the run length in digits (and
// nothing at all when the run is 1).
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int solve(vector<char>& a) {
    int w = 0, r = 0, n = (int)a.size();
    while (r < n) {
        char c = a[r];
        int run = 0;
        while (r < n && a[r] == c) { ++r; ++run; }
        a[w++] = c;
        if (run > 1) {
            string d = to_string(run);
            for (size_t k = 0; k < d.size(); ++k) a[w++] = d[k];
        }
    }
    return w;
}

int main() {
    string s = "aabbbbbbbbbbbbc";
    vector<char> a(s.begin(), s.end());
    int n = (int)a.size();
    vector<string> chars;
    for (int i = 0; i < n; ++i) chars.push_back(string(1, s[i]));

    vector<string> outBuf;
    int w = 0, r = 0;
    T.add(obj({{"stack", arrS(outBuf)}, {"marks", marks({})},
               {"panels", obj({{"write", num(0)}, {"output", str("(empty)")}})},
               {"note", str("run-length encode \"" + s + "\" in place")}}));
    while (r < n) {
        char c = a[r];
        int start = r, run = 0;
        while (r < n && a[r] == c) { ++r; ++run; }
        vector<int> span;
        for (int k = start; k < r; ++k) span.push_back(k);
        T.add(obj({{"stack", arrS(outBuf)},
                   {"marks", marks({{"is-window", span}})},
                   {"panels", obj({{"write", num(w)}, {"output", str(outBuf.empty() ? "(empty)" : "...")}})},
                   {"note", str("'" + string(1, c) + "' runs " + to_string(run) +
                               " time(s), indices " + to_string(start) + ".." + to_string(r - 1))}}));
        outBuf.push_back(string(1, c));
        ++w;
        if (run > 1) {
            string d = to_string(run);
            for (size_t k = 0; k < d.size(); ++k) { outBuf.push_back(string(1, d[k])); ++w; }
            T.add(obj({{"stack", arrS(outBuf)},
                       {"marks", marks({{"is-done", span}})},
                       {"panels", obj({{"write", num(w)}, {"output", str("...")}})},
                       {"note", str("write '" + string(1, c) + "' then the digits of " +
                                   to_string(run) + " - " + to_string(d.size()) +
                                   " character(s), not one")}}));
        } else {
            T.add(obj({{"stack", arrS(outBuf)},
                       {"marks", marks({{"is-done", span}})},
                       {"panels", obj({{"write", num(w)}, {"output", str("...")}})},
                       {"note", str("a run of 1 writes just '" + string(1, c) +
                                   "' - no count, or it would get longer")}}));
        }
    }
    string out;
    for (size_t i = 0; i < outBuf.size(); ++i) out += outBuf[i];
    T.add(obj({{"stack", arrS(outBuf)}, {"marks", marks({})},
               {"panels", obj({{"write", num(w)}, {"output", str(out)}})},
               {"note", str("compressed length " + to_string(w) + ": \"" + out + "\"")}}));

    vector<char> chk(s.begin(), s.end());
    cerr << "answer: " << solve(chk) << endl;
    T.dump(cout, obj({{"input", arrS(chars)}, {"stackLabel", str("output buffer")}}),
           {{"answer", num(w)}});
    return 0;
}

/*
time:  O(n)
space: O(1) - the write pointer never overtakes the read pointer

notes to self:
a count of 12 costs two cells, not one; forgetting that is the classic bug.
And a run of 1 must write no digit at all.
*/
