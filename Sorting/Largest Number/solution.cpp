// Largest Number
// https://leetcode.com/problems/largest-number/
//
// Sort by a custom rule: a goes before b when a+b reads larger than b+a as a
// string. Comparing the concatenations is what makes 9 beat 30 and 34 beat 3.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

string solve(vector<int> v) {
    vector<string> s;
    for (size_t i = 0; i < v.size(); ++i) s.push_back(to_string(v[i]));
    sort(s.begin(), s.end(), [](const string& a, const string& b) { return a + b > b + a; });
    if (!s.empty() && s[0] == "0") return "0";
    string out;
    for (size_t i = 0; i < s.size(); ++i) out += s[i];
    return out;
}

int main() {
    vector<int> v;
    int raw[] = {3, 30, 34, 5, 9};
    for (int i = 0; i < 5; ++i) v.push_back(raw[i]);
    vector<string> s;
    for (size_t i = 0; i < v.size(); ++i) s.push_back(to_string(v[i]));
    int n = (int)s.size();

    auto joined = [&]() {
        string out;
        for (size_t i = 0; i < s.size(); ++i) out += s[i];
        return out;
    };
    auto frame = [&](int i, int j, const string& cls, const string& note) {
        vector<int> hot;
        if (i >= 0) hot.push_back(i);
        if (j >= 0) hot.push_back(j);
        T.add(obj({{"stack", arrS(s)},
                   {"marks", marks({{cls, hot}})},
                   {"panels", obj({{"order", arrS(s)}, {"reads as", str(joined())}})},
                   {"note", str(note)}}));
    };

    frame(-1, -1, "is-current",
          "numeric order is wrong here: 9 must come before 30, so compare the concatenations instead");

    // insertion sort, so every comparison is visible
    for (int i = 1; i < n; ++i) {
        int j = i;
        while (j > 0) {
            string a = s[j - 1], b = s[j];
            bool swapNeeded = (a + b) < (b + a);
            frame(j - 1, j, swapNeeded ? "is-bad" : "is-ok",
                  "\"" + a + b + "\" vs \"" + b + a + "\" - " +
                  (swapNeeded ? "putting " + b + " first reads larger, so swap"
                              : "the current order already reads larger, stop"));
            if (!swapNeeded) break;
            swap(s[j - 1], s[j]);
            frame(j - 1, j, "is-current", "swapped - order is now " + joined());
            --j;
        }
    }
    string out = joined();
    if (!s.empty() && s[0] == "0") {
        out = "0";
        frame(-1, -1, "is-current",
              "the largest piece is 0, so every number is 0 - the answer is \"0\", not \"000\"");
    }
    frame(-1, -1, "is-ok", "largest number: " + out);

    cerr << "answer: " << solve(v) << endl;
    T.dump(cout, obj({{"stackLabel", str("current order")}}), {{"answer", str(out)}});
    return 0;
}

/*
time:  O(n log n) comparisons, each O(digits)
space: O(n)

notes to self:
a+b > b+a is a valid strict weak ordering (it is transitive), so std::sort
is safe with it. The all-zeros case needs the special check or the output is
a string of zeros.
*/
