// Partition Labels
// https://leetcode.com/problems/partition-labels/
//
// Every letter must live entirely inside one part, so a part cannot end
// before the last occurrence of any letter it contains. Track the furthest
// such position; when the scan reaches it, cut.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

vector<int> solve(const string& s) {
    int last[26];
    for (int i = 0; i < 26; ++i) last[i] = -1;
    for (int i = 0; i < (int)s.size(); ++i) last[s[i] - 'a'] = i;
    vector<int> out;
    int start = 0, end = 0;
    for (int i = 0; i < (int)s.size(); ++i) {
        end = max(end, last[s[i] - 'a']);
        if (i == end) { out.push_back(end - start + 1); start = i + 1; }
    }
    return out;
}

int main() {
    string s = "ababcbacadefegdehijhklij";
    int n = (int)s.size();
    vector<string> chars;
    for (int i = 0; i < n; ++i) chars.push_back(string(1, s[i]));

    int last[26];
    for (int i = 0; i < 26; ++i) last[i] = -1;
    for (int i = 0; i < n; ++i) last[s[i] - 'a'] = i;

    vector<string> parts;
    int start = 0, end = 0;
    auto frame = [&](int i, const string& cls, const string& note) {
        vector<int> cur;
        for (int k = start; k <= min(end, n - 1); ++k) cur.push_back(k);
        vector<int> cut;
        for (int k = 0; k < start; ++k) cut.push_back(k);
        T.add(obj({{"stack", arrS(parts)},
                   {"marks", marks({{"is-done", cut}, {"is-window", cur}, {cls, one(i)}})},
                   {"panels", obj({{"part must reach", num(end)},
                                   {"sizes", arrS(parts)}})},
                   {"note", str(note)}}));
    };

    frame(-1, "is-current",
          "a letter may not appear in two parts, so a part has to extend to its letters' last occurrences");
    for (int i = 0; i < n; ++i) {
        int lastHere = last[s[i] - 'a'];
        int before = end;
        end = max(end, lastHere);
        if (end > before) {
            frame(i, "is-current",
                  string("'") + s[i] + "' last appears at index " + to_string(lastHere) +
                  " - the part must now stretch at least that far");
        } else {
            frame(i, "is-current",
                  string("'") + s[i] + "' last appears at " + to_string(lastHere) +
                  ", already inside the part");
        }
        if (i == end) {
            parts.push_back(to_string(end - start + 1));
            frame(i, "is-ok",
                  "the scan reached the furthest required index - cut here, part size " +
                  to_string(end - start + 1));
            start = i + 1;
        }
    }
    frame(-1, "is-current", to_string(parts.size()) + " parts, each self-contained");

    vector<int> chk = solve(s);
    cerr << "answer:"; for (size_t i = 0; i < chk.size(); ++i) cerr << " " << chk[i]; cerr << endl;
    T.dump(cout, obj({{"input", arrS(chars)}, {"stackLabel", str("part sizes")}}));
    return 0;
}

/*
time:  O(n), two passes
space: O(1)

notes to self:
the cut condition is i == end, not i == last[s[i]] - a later letter can push
the boundary further out after the current one was read.
*/
