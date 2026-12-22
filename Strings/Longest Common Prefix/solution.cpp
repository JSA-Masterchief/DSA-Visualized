// Longest Common Prefix
// https://leetcode.com/problems/longest-common-prefix/
//
// Compare column by column. Every string must agree on column c, and the
// moment one disagrees - or runs out - the prefix ends there.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

string solve(const vector<string>& v) {
    if (v.empty()) return "";
    for (size_t c = 0; c < v[0].size(); ++c)
        for (size_t i = 1; i < v.size(); ++i)
            if (c >= v[i].size() || v[i][c] != v[0][c]) return v[0].substr(0, c);
    return v[0];
}

int main() {
    vector<string> v;
    v.push_back("flowchart");
    v.push_back("flowing");
    v.push_back("flower");
    v.push_back("flow");

    size_t maxLen = 0;
    for (size_t i = 0; i < v.size(); ++i) maxLen = max(maxLen, v[i].size());
    const int BLANK = INT_MIN;

    // Each row is one word, one character per cell, rendered by code point so
    // the C++ never has to build HTML.
    vector<vector<int> > cells;
    for (size_t i = 0; i < v.size(); ++i) {
        vector<int> row;
        for (size_t c = 0; c < maxLen; ++c)
            row.push_back(c < v[i].size() ? (int)v[i][c] : BLANK);
        cells.push_back(row);
    }

    string prefix;
    bool stop = false;
    T.add(obj({{"cells", gridN(cells, BLANK)}, {"marks", marksP({})},
               {"panels", obj({{"prefix", str("(empty)")}})},
               {"note", str("compare the words column by column")}}));

    for (size_t c = 0; c < maxLen && !stop; ++c) {
        vector<pair<int,int> > col;
        for (size_t i = 0; i < v.size(); ++i) col.push_back(make_pair((int)i, (int)c));
        T.add(obj({{"cells", gridN(cells, BLANK)},
                   {"marks", marksP({{"is-compare", col}})},
                   {"panels", obj({{"prefix", str(prefix.empty() ? "(empty)" : prefix)}})},
                   {"note", str("column " + to_string(c) + ": do all four words agree?")}}));
        char want = v[0][c];
        int badRow = -1;
        for (size_t i = 1; i < v.size(); ++i)
            if (c >= v[i].size() || v[i][c] != want) { badRow = (int)i; break; }
        if (badRow >= 0) {
            string why = (c >= v[badRow].size())
                ? string("\"") + v[badRow] + "\" has no column " + to_string(c) + " - it ended"
                : string("\"") + v[badRow] + "\" has '" + string(1, v[badRow][c]) +
                  "' where the others have '" + string(1, want) + "'";
            T.add(obj({{"cells", gridN(cells, BLANK)},
                       {"marks", marksP({{"is-bad", oneP(badRow, (int)c)}})},
                       {"panels", obj({{"prefix", str(prefix.empty() ? "(empty)" : prefix)}})},
                       {"note", str(why + " - the prefix stops before this column")}}));
            stop = true;
        } else {
            prefix += want;
            vector<pair<int,int> > done;
            for (size_t i = 0; i < v.size(); ++i)
                for (size_t k = 0; k <= c; ++k) done.push_back(make_pair((int)i, (int)k));
            T.add(obj({{"cells", gridN(cells, BLANK)},
                       {"marks", marksP({{"is-done", done}})},
                       {"panels", obj({{"prefix", str(prefix)}})},
                       {"note", str("all agree on '" + string(1, want) + "' - prefix is now \"" +
                                   prefix + "\"")}}));
        }
    }
    T.add(obj({{"cells", gridN(cells, BLANK)}, {"marks", marksP({})},
               {"panels", obj({{"prefix", str(prefix.empty() ? "(empty)" : prefix)}})},
               {"note", str("longest common prefix: \"" + prefix + "\"")}}));

    cerr << "answer: " << solve(v) << endl;
    vector<string> rl, cl;
    for (size_t i = 0; i < v.size(); ++i) rl.push_back(v[i]);
    for (size_t c = 0; c < maxLen; ++c) cl.push_back(to_string(c));
    T.dump(cout, obj({{"rows", num((int)v.size())}, {"cols", num((int)maxLen)},
                      {"rowLabels", arrS(rl)}, {"colLabels", arrS(cl)}}),
           {{"answer", str(prefix)}});
    return 0;
}

/*
time:  O(total characters) worst case
space: O(1) beyond the answer

notes to self:
scanning by column rather than by word means the first disagreement anywhere
ends the whole search - no need to finish reading any string.
*/
