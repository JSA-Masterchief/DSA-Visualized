// Sum of Two Integers
// https://leetcode.com/problems/sum-of-two-integers/
//
// Addition without +. XOR gives the sum of each column ignoring carries;
// AND gives exactly the columns that carry, shifted left one place. Repeat
// until nothing carries.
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
    unsigned a = 23, b = 45;
    unsigned x = a, y = b;
    int round = 0;

    auto frame = [&](unsigned sum, unsigned carry, const string& note) {
        vector<string> rows;
        rows.push_back(obj({{"label", str("a")}, {"bits", str(bin(x))}, {"value", num(x)}}));
        rows.push_back(obj({{"label", str("b")}, {"bits", str(bin(y))}, {"value", num(y)}}));
        if (sum != 0xFFFFFFFFu)
            rows.push_back(obj({{"label", str("a XOR b")}, {"bits", str(bin(sum))},
                                {"value", num(sum)}}));
        if (carry != 0xFFFFFFFFu)
            rows.push_back(obj({{"label", str("carry")}, {"bits", str(bin(carry))},
                                {"value", num(carry)}, {"cls", str("is-result")}}));
        T.add(obj({{"rows", raw(rows)},
                   {"marks", marks({})},
                   {"panels", obj({{"round", num(round)},
                                   {"target", num((long long)(a + b))}})},
                   {"note", str(note)}}));
    };

    frame(0xFFFFFFFFu, 0xFFFFFFFFu,
          "add " + to_string(a) + " + " + to_string(b) + " without using +");
    while (y) {
        ++round;
        unsigned sum = x ^ y;
        unsigned carry = (x & y) << 1;
        frame(sum, 0xFFFFFFFFu,
              "XOR adds each column and ignores the carries: " + to_string(sum));
        frame(sum, carry,
              "AND finds the columns that DO carry, shifted left one place: " + to_string(carry));
        x = sum; y = carry;
        frame(0xFFFFFFFFu, 0xFFFFFFFFu,
              "feed the partial sum and the carry back in as the new a and b");
    }
    frame(0xFFFFFFFFu, 0xFFFFFFFFu,
          "nothing carries any more, so the answer is " + to_string(x) + " after " +
          to_string(round) + " round(s)");

    cerr << "answer: " << x << " (expected " << a + b << ")" << endl;
    T.dump(cout, obj({{"width", num(W)}}), {{"answer", num(x)}});
    return 0;
}

/*
time:  O(number of bits) - each round clears at least one carry position
space: O(1)

notes to self:
unsigned arithmetic throughout. Left-shifting a negative signed int is
undefined behaviour, which is the usual way this one goes wrong.
*/
