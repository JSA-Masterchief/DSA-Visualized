// Bitwise AND of Numbers Range
// https://leetcode.com/problems/bitwise-and-of-numbers-range/
//
// ANDing every number from left to right is just their common binary
// prefix. Any bit where they differ flips somewhere inside the range, and a
// flip means some number has a 0 there - so shift both right until they
// agree, then shift back.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static const int W = 8;

static string bin(unsigned v) {
    string s;
    for (int b = W - 1; b >= 0; --b) s += ((v >> b) & 1u) ? '1' : '0';
    return s;
}

int main() {
    unsigned left = 20, right = 27;
    unsigned l = left, r = right;
    int shifts = 0;

    auto frame = [&](const string& note) {
        vector<string> rows;
        rows.push_back(obj({{"label", str("left")}, {"bits", str(bin(l))}, {"value", num(l)}}));
        rows.push_back(obj({{"label", str("right")}, {"bits", str(bin(r))}, {"value", num(r)}}));
        rows.push_back(obj({{"label", str("answer")}, {"bits", str(bin(l << shifts))},
                            {"value", num(l << shifts)}, {"cls", str("is-result")}}));
        T.add(obj({{"rows", raw(rows)},
                   {"marks", marks({})},
                   {"panels", obj({{"range", str(to_string(left) + " .. " + to_string(right))},
                                   {"shifts", num(shifts)}})},
                   {"note", str(note)}}));
    };

    frame("AND every number from " + to_string(left) + " to " + to_string(right) +
          " - the result is exactly their common binary prefix");
    while (l != r) {
        frame("they still differ, so some bit flips inside the range - and a flip means a 0 appears there");
        l >>= 1; r >>= 1; ++shifts;
        frame("shift both right (" + to_string(shifts) + " so far) - now " + to_string(l) +
              " and " + to_string(r));
    }
    unsigned ans = l << shifts;
    frame("the two ends agree - shift back " + to_string(shifts) + " place(s): the answer is " +
          to_string(ans));

    unsigned brute = left;
    for (unsigned v = left; v <= right; ++v) brute &= v;
    cerr << "answer: " << ans << " (brute force " << brute << ")" << endl;
    T.dump(cout, obj({{"width", num(W)}}), {{"answer", num(ans)}});
    return 0;
}

/*
time:  O(number of bits)
space: O(1)

notes to self:
no loop over the range itself - it can span billions of values, which is
the point of the problem.
*/
