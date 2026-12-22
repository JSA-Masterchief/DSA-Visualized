// Pow(x, n)
// https://leetcode.com/problems/powx-n/
//
// Fast exponentiation. x^n = (x^(n/2))^2 for even n, and x * x^(n-1) for odd
// n, so the exponent halves every couple of steps instead of decreasing by
// one - O(log n) multiplications rather than O(n).
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

double solve(double x, long long n) {
    bool neg = n < 0;
    unsigned long long m = neg ? (unsigned long long)(-(n + 1)) + 1ULL : (unsigned long long)n;
    double r = 1.0;
    while (m) {
        if (m & 1ULL) r *= x;
        x *= x;
        m >>= 1;
    }
    return neg ? 1.0 / r : r;
}

int main() {
    double x = 2.0;
    long long n = 13;

    // Nodes of the recursion: one per halving step.
    vector<string> nodes;
    vector<string> trail;
    double base = x;
    unsigned long long m = (unsigned long long)n;
    double acc = 1.0;
    int step = 0;

    auto frame = [&](const string& note, const string& detail) {
        ostringstream a, b;
        a << acc; b << base;
        T.add(obj({{"stack", arrS(trail)},
                   {"marks", marks({})},
                   {"panels", obj({{"exponent left", num((long long)m)},
                                   {"base", str(b.str())},
                                   {"result so far", str(a.str())},
                                   {"rule", str(detail)}})},
                   {"note", str(note)}}));
    };

    frame("compute " + to_string((int)x) + "^" + to_string(n) +
          " by squaring, not by multiplying " + to_string(n) + " times",
          "13 in binary is 1101");
    while (m) {
        ostringstream bs; bs << base;
        if (m & 1ULL) {
            acc *= base;
            ostringstream as; as << acc;
            trail.push_back("x " + bs.str());
            frame("the exponent is odd (" + to_string((long long)m) +
                  ") - fold the current base " + bs.str() + " into the result, now " + as.str(),
                  "odd: take this power");
        } else {
            frame("the exponent is even (" + to_string((long long)m) +
                  ") - this power is not needed",
                  "even: skip this power");
        }
        base *= base;
        m >>= 1;
        ++step;
        if (m) {
            ostringstream nb; nb << base;
            frame("square the base to " + nb.str() + " and halve the exponent to " +
                  to_string((long long)m),
                  "step " + to_string(step));
        }
    }
    ostringstream fin; fin << acc;
    frame(to_string((int)x) + "^" + to_string(n) + " = " + fin.str() + " in " +
          to_string(step) + " squarings", "done");

    cerr << "answer: " << solve(x, n) << endl;
    T.dump(cout, obj({{"stackLabel", str("powers taken")}}), {{"answer", dec(acc)}});
    return 0;
}

/*
time:  O(log n)
space: O(1) iteratively, O(log n) as a recursion

notes to self:
negating n overflows for LLONG_MIN, which is why the sign is handled through
an unsigned magnitude rather than -n.
*/
