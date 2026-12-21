// Reverse Bits
// https://leetcode.com/problems/reverse-bits/
//
// Pull the lowest bit off the input and push it onto the bottom of the
// result, shifting the result up each round. After n rounds the first bit
// taken has been pushed all the way to the top - which is exactly a
// reversal.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static const int W = 8;
static string bin(unsigned v) {
    string s;
    for (int b = W - 1; b >= 0; --b) s += char('0' + ((v >> b) & 1u));
    return s;
}
int main() {
    unsigned n = 173;          // 10101101
    const unsigned original = n;
    unsigned res = 0;
    Trace T;

    auto row = [&](const string& label, unsigned v, const string& cls) {
        return obj({{"label", str(label)}, {"bits", str(bin(v))},
                    {"value", num((long long)v)}, {"cls", str(cls)}});
    };
    auto frame = [&](int step, const string& note) {
        vector<string> rows;
        rows.push_back(row("input", n, ""));
        rows.push_back(row("result", res, "is-result"));
        T.add(obj({{"rows", raw(rows)},
                   {"marks", marks({{"is-current", one(W - 1)}})},
                   {"panels", obj({{"bits moved", num(step)}})},
                   {"note", str(note)}}));
    };

    frame(0, "take the lowest bit of the input, push it onto the bottom of the result");
    for (int i = 0; i < W; ++i) {
        unsigned bit = n & 1u;
        res = (res << 1) | bit;
        n >>= 1;
        frame(i + 1, "bit " + to_string(bit) + " moves across; the result shifts up so earlier bits rise");
    }
    frame(W, bin(original) + " reversed is " + bin(res) + " (" + to_string(res) + ")");

    T.dump(cout, obj({{"width", num(W)}}),
           {{"input", num((long long)original)}, {"reversed", num((long long)res)}});
}
