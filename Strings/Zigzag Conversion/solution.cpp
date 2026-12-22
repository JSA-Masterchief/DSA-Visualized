// Zigzag Conversion
// https://leetcode.com/problems/zigzag-conversion/
//
// No geometry needed. Walk the string once keeping a current row and a
// direction that flips at the top and bottom rows, appending each character
// to its row's buffer. Reading the rows in order is the answer.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static const int ROWS = 4;

string solve(const string& s, int rows) {
    if (rows <= 1) return s;
    vector<string> buf(rows);
    int r = 0, d = 1;
    for (size_t i = 0; i < s.size(); ++i) {
        buf[r] += s[i];
        if (r == 0) d = 1;
        else if (r == rows - 1) d = -1;
        r += d;
    }
    string out;
    for (int i = 0; i < rows; ++i) out += buf[i];
    return out;
}

int main() {
    string s = "PAYPALISHIRING";
    int n = (int)s.size();
    const int BLANK = INT_MIN;

    vector<vector<int> > cells(ROWS, vector<int>(n, BLANK));
    vector<string> buf(ROWS);

    auto frame = [&](int r, int c, const string& note) {
        vector<string> rowTexts;
        for (int i = 0; i < ROWS; ++i) rowTexts.push_back(buf[i].empty() ? "-" : buf[i]);
        T.add(obj({{"cells", gridN(cells, BLANK)},
                   {"marks", marksP({{"is-current", oneP(r, c)}})},
                   {"panels", obj({{"rows", arrS(rowTexts)}})},
                   {"note", str(note)}}));
    };

    frame(-1, -1, "lay \"" + s + "\" out in " + to_string(ROWS) +
                  " rows, bouncing between the top and bottom");

    int r = 0, d = 1;
    for (int i = 0; i < n; ++i) {
        cells[r][i] = (int)s[i];
        buf[r] += s[i];
        string why;
        if (r == 0) why = "at the top row, so start going down";
        else if (r == ROWS - 1) why = "at the bottom row, so turn around and go up";
        else why = (d > 0) ? "heading down" : "heading up";
        frame(r, i, string("'") + s[i] + "' goes in row " + to_string(r) + " - " + why);
        if (r == 0) d = 1;
        else if (r == ROWS - 1) d = -1;
        r += d;
    }
    string out;
    for (int i = 0; i < ROWS; ++i) out += buf[i];
    frame(-1, -1, "read the rows top to bottom: " + out);

    cerr << "answer: " << solve(s, ROWS) << endl;
    vector<string> rl, cl;
    for (int i = 0; i < ROWS; ++i) rl.push_back("row " + to_string(i));
    for (int i = 0; i < n; ++i) cl.push_back(string(1, s[i]));
    T.dump(cout, obj({{"rows", num(ROWS)}, {"cols", num(n)},
                      {"rowLabels", arrS(rl)}, {"colLabels", arrS(cl)}}),
           {{"answer", str(out)}});
    return 0;
}

/*
time:  O(n)
space: O(n) for the row buffers

notes to self:
the direction flip is checked after appending, and rows == 1 has to be
special-cased or the direction never flips and r runs off the end.
*/
