// Palindrome Partitioning
// https://leetcode.com/problems/palindrome-partitioning/
//
// At each position, try every prefix that is a palindrome, cut there, and
// recurse on the rest. A prefix that is not a palindrome prunes the entire
// subtree below it, which is what keeps this tractable.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static string s = "aabca";
static vector<string> cuts;
static vector<string> results;

static bool isPal(int l, int r) {
    while (l < r) { if (s[l] != s[r]) return false; ++l; --r; }
    return true;
}

static void frame(int l, int r, const string& cls, const string& note) {
    vector<int> hot, done;
    for (int k = l; k <= r && k >= 0; ++k) hot.push_back(k);
    for (int k = 0; k < l; ++k) done.push_back(k);
    T.add(obj({{"stack", arrS(cuts)},
               {"marks", marks({{"is-done", done}, {cls, hot}})},
               {"panels", obj({{"partition", arrS(cuts)},
                               {"complete", arrS(results)}})},
               {"note", str(note)}}));
}

static void rec(int start) {
    if (start == (int)s.size()) {
        string j;
        for (size_t i = 0; i < cuts.size(); ++i) j += (i ? "|" : "") + cuts[i];
        results.push_back(j);
        frame(-1, -1, "is-ok", "the whole string is used - record the partition " + j);
        return;
    }
    for (int end = start; end < (int)s.size(); ++end) {
        string piece = s.substr(start, end - start + 1);
        if (!isPal(start, end)) {
            frame(start, end, "is-bad",
                  "\"" + piece + "\" is not a palindrome - prune, and with it every partition that would start this way");
            continue;
        }
        cuts.push_back(piece);
        frame(start, end, "is-current",
              "\"" + piece + "\" reads the same both ways - cut here and recurse on the rest");
        rec(end + 1);
        cuts.pop_back();
        frame(start, end, "is-window",
              "undo the cut after \"" + piece + "\" and try a longer prefix");
    }
}

int main() {
    vector<string> chars;
    for (size_t i = 0; i < s.size(); ++i) chars.push_back(string(1, s[i]));

    frame(-1, -1, "is-current",
          "cut \"" + s + "\" so that every piece is a palindrome - try every legal first cut");
    rec(0);
    frame(-1, -1, "is-current", to_string(results.size()) + " valid partitions");

    cerr << "answer: " << results.size() << " partitions" << endl;
    T.dump(cout, obj({{"input", arrS(chars)}, {"stackLabel", str("current cuts")}}));
    return 0;
}

/*
time:  O(n * 2^n) worst case - there can be that many partitions
space: O(n) of recursion depth

notes to self:
the palindrome check can be memoised into an n x n table, which drops the
per-check cost from O(n) to O(1) without changing the search shape.
*/
