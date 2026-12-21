// Number of 1 Bits (Brian Kernighan's trick)
// https://leetcode.com/problems/number-of-1-bits/
//
// n & (n - 1) clears the lowest set bit: subtracting 1 flips that bit to 0
// and everything below it to 1, so the AND wipes the whole tail. The loop
// therefore runs once per set bit, not once per bit.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static const int W = 8;
static string bin(int v) {
    string s;
    for (int b = W - 1; b >= 0; --b) s += char('0' + ((v >> b) & 1));
    return s;
}
int main() {
    int n = 156;   // 10011100
    const int original = n;
    Trace T;
    int count = 0;

    auto row = [&](const string& label, int v, const string& cls) {
        return obj({{"label", str(label)}, {"bits", str(bin(v))},
                    {"value", num(v)}, {"cls", str(cls)}});
    };
    auto frame = [&](int cur, int minus, int res, bool show, const string& note) {
        vector<string> rows;
        rows.push_back(row("n", cur, ""));
        if (show) {
            rows.push_back(row("n - 1", minus, ""));
            rows.push_back(row("n & (n-1)", res, "is-result"));
        }
        T.add(obj({{"rows", raw(rows)},
                   {"panels", obj({{"set bits found", num(count)}})},
                   {"note", str(note)}}));
    };

    frame(n, 0, 0, false, "count the set bits of " + to_string(n) + " - one loop per set bit");
    while (n != 0) {
        int m = n - 1, r = n & m;
        frame(n, m, r, true, "subtracting 1 flips the lowest 1 and fills below it, so the AND clears that bit");
        n = r;
        ++count;
        frame(n, 0, 0, false, "that is " + to_string(count) + " bit(s) cleared; n is now " + to_string(n));
    }
    frame(0, 0, 0, false, to_string(original) + " has " + to_string(count) +
                          " set bits, found in " + to_string(count) + " iterations");

    T.dump(cout, obj({{"width", num(W)}}),
           {{"n", num(original)}, {"bits", num(count)}});
}
