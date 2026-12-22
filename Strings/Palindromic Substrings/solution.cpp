// Palindromic Substrings
// https://leetcode.com/problems/palindromic-substrings/
//
// Expand around every centre. There are 2n-1 centres (each character, and
// each gap between two), and from each one the two pointers walk outwards
// while the characters still match.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int solve(const string& s) {
    int n = (int)s.size(), total = 0;
    for (int c = 0; c < 2 * n - 1; ++c) {
        int l = c / 2, r = l + (c % 2);
        while (l >= 0 && r < n && s[l] == s[r]) { ++total; --l; ++r; }
    }
    return total;
}

int main() {
    string s = "aabaa";
    int n = (int)s.size();
    vector<string> chars;
    for (int i = 0; i < n; ++i) chars.push_back(string(1, s[i]));

    int total = 0;
    vector<string> found;
    T.add(obj({{"stack", arrS(found)}, {"marks", marks({})},
               {"panels", obj({{"count", num(0)}, {"centre", str("-")}})},
               {"note", str("every palindrome has a centre - try all " +
                           to_string(2 * n - 1) + " of them")}}));
    for (int c = 0; c < 2 * n - 1; ++c) {
        int l = c / 2, r = l + (c % 2);
        string kind = (c % 2 == 0) ? "odd (on a character)" : "even (between two)";
        T.add(obj({{"stack", arrS(found)},
                   {"marks", marks({{"is-current", (l == r) ? one(l) : two(l, r)}})},
                   {"panels", obj({{"count", num(total)}, {"centre", str(kind)}})},
                   {"note", str("centre " + to_string(c) + ": " + kind)}}));
        while (l >= 0 && r < n && s[l] == s[r]) {
            ++total;
            string sub = s.substr(l, r - l + 1);
            found.push_back(sub);
            vector<int> span;
            for (int k = l; k <= r; ++k) span.push_back(k);
            T.add(obj({{"stack", arrS(found)},
                       {"marks", marks({{"is-ok", span}})},
                       {"panels", obj({{"count", num(total)}, {"centre", str(kind)}})},
                       {"note", str("\"" + sub + "\" reads the same both ways - count it (" +
                                   to_string(total) + ")")}}));
            --l; ++r;
        }
        if (l >= 0 && r < n) {
            T.add(obj({{"stack", arrS(found)},
                       {"marks", marks({{"is-bad", two(l, r)}})},
                       {"panels", obj({{"count", num(total)}, {"centre", str(kind)}})},
                       {"note", str("'" + string(1, s[l]) + "' != '" + string(1, s[r]) +
                                   "' - this centre cannot grow any further")}}));
        }
    }
    T.add(obj({{"stack", arrS(found)}, {"marks", marks({})},
               {"panels", obj({{"count", num(total)}, {"centre", str("done")}})},
               {"note", str(to_string(total) + " palindromic substrings in \"" + s + "\"")}}));

    cerr << "answer: " << solve(s) << endl;
    T.dump(cout, obj({{"input", arrS(chars)}, {"stackLabel", str("palindromes")}}),
           {{"answer", num(total)}});
    return 0;
}

/*
time:  O(n^2) - each of 2n-1 centres expands O(n) at worst
space: O(1)

notes to self:
the 2n-1 centres trick (l = c/2, r = l + c%2) folds the odd and even cases
into one loop instead of two near-identical ones.
*/
