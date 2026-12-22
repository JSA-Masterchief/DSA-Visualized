// Power of Two
// https://leetcode.com/problems/power-of-two/
//
// A power of two has exactly one bit set. Subtracting 1 flips that bit off
// and turns everything below it on, so n & (n-1) clears the lowest set bit -
// and for a power of two that leaves zero.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static const int W = 8;

static string bin(int v) {
    string s;
    for (int b = W - 1; b >= 0; --b) s += ((v >> b) & 1) ? '1' : '0';
    return s;
}

int main() {
    int tests[] = {16, 24, 1, 0, 64};
    const int M = 5;

    auto frame = [&](int n, int minus, int andv, const string& verdict, const string& note) {
        vector<string> rows;
        rows.push_back(obj({{"label", str("n")}, {"bits", str(bin(n))}, {"value", num(n)}}));
        if (minus != INT_MIN)
            rows.push_back(obj({{"label", str("n - 1")}, {"bits", str(bin(minus))},
                                {"value", num(minus)}}));
        if (andv != INT_MIN)
            rows.push_back(obj({{"label", str("n & (n-1)")}, {"bits", str(bin(andv))},
                                {"value", num(andv)}, {"cls", str("is-result")}}));
        T.add(obj({{"rows", raw(rows)},
                   {"marks", marks({})},
                   {"panels", obj({{"verdict", str(verdict)}})},
                   {"note", str(note)}}));
    };

    for (int t = 0; t < M; ++t) {
        int n = tests[t];
        if (n <= 0) {
            frame(n, INT_MIN, INT_MIN, "no",
                  to_string(n) + " is not positive - no power of two is, so reject it before the bit trick");
            continue;
        }
        frame(n, INT_MIN, INT_MIN, "testing",
              "test " + to_string(n) + ": a power of two has exactly one bit set");
        int m = n - 1;
        frame(n, m, INT_MIN, "testing",
              to_string(n) + " - 1 = " + to_string(m) +
              " - subtracting 1 clears the lowest set bit and sets everything below it");
        int andv = n & m;
        bool ok = (andv == 0);
        frame(n, m, andv, ok ? "yes" : "no",
              "n & (n-1) = " + to_string(andv) +
              (ok ? " - nothing left, so there was only one bit: " + to_string(n) +
                    " is a power of two"
                  : " - bits remain, so there was more than one: " + to_string(n) +
                    " is not a power of two"));
    }

    cerr << "16:" << ((16 & 15) == 0) << " 24:" << ((24 & 23) == 0) << endl;
    T.dump(cout, obj({{"width", num(W)}}));
    return 0;
}

/*
time:  O(1)
space: O(1)

notes to self:
the n > 0 guard is required: 0 & -1 is 0, so without it zero is wrongly
reported as a power of two.
*/
