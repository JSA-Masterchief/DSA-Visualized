// Roman to Integer
// https://leetcode.com/problems/roman-to-integer/
//
// Read left to right. A numeral that is smaller than the one after it is a
// subtractive pair (IV, IX, XL ...) so it counts as negative; otherwise it
// adds. That single rule handles every valid Roman numeral.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

static int val(char c) {
    switch (c) {
        case 'I': return 1;    case 'V': return 5;
        case 'X': return 10;   case 'L': return 50;
        case 'C': return 100;  case 'D': return 500;
        case 'M': return 1000;
    }
    return 0;
}

int solve(const string& s) {
    int t = 0;
    for (size_t i = 0; i < s.size(); ++i) {
        if (i + 1 < s.size() && val(s[i]) < val(s[i + 1])) t -= val(s[i]);
        else t += val(s[i]);
    }
    return t;
}

int main() {
    string s = "MCMXCIV";
    vector<string> chars;
    for (size_t i = 0; i < s.size(); ++i) chars.push_back(string(1, s[i]));

    int total = 0;
    T.add(obj({{"stack", arrS(vector<string>())},
               {"marks", marks({})},
               {"panels", obj({{"total", num(0)}, {"rule", str("smaller before bigger means subtract")}})},
               {"note", str("read " + s + " left to right")}}));
    vector<string> log;
    for (size_t i = 0; i < s.size(); ++i) {
        bool sub = (i + 1 < s.size() && val(s[i]) < val(s[i + 1]));
        vector<int> hot;
        hot.push_back((int)i);
        if (i + 1 < s.size()) hot.push_back((int)i + 1);
        T.add(obj({{"stack", arrS(log)},
                   {"marks", marks({{sub ? "is-bad" : "is-current", hot}})},
                   {"panels", obj({{"total", num(total)},
                                   {"rule", str(sub ? "subtractive pair" : "plain addition")}})},
                   {"note", str(string(1, s[i]) + " = " + to_string(val(s[i])) +
                               (sub ? string(", and the next numeral ") + s[i + 1] + " = " +
                                      to_string(val(s[i + 1])) + " is bigger - so subtract"
                                    : ", nothing bigger follows - so add"))}}));
        total += sub ? -val(s[i]) : val(s[i]);
        log.push_back((sub ? "-" : "+") + to_string(val(s[i])));
        T.add(obj({{"stack", arrS(log)},
                   {"marks", marks({{"is-ok", one((int)i)}})},
                   {"panels", obj({{"total", num(total)}, {"rule", str("running total")}})},
                   {"note", str("total is now " + to_string(total))}}));
    }
    T.add(obj({{"stack", arrS(log)}, {"marks", marks({})},
               {"panels", obj({{"total", num(total)}, {"rule", str("done")}})},
               {"note", str(s + " = " + to_string(total))}}));

    cerr << "answer: " << solve(s) << endl;
    T.dump(cout, obj({{"input", arrS(chars)}, {"stackLabel", str("terms")}}),
           {{"answer", num(total)}});
    return 0;
}

/*
time:  O(n)
space: O(1)

notes to self:
no table of the six subtractive pairs is needed - "this numeral is smaller
than the next one" is exactly the condition that defines all of them.
*/
