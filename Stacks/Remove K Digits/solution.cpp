// Remove K Digits
// https://leetcode.com/problems/remove-k-digits/
//
// To make the smallest number, remove a digit whenever it is larger than
// the one after it - that peak is what makes the number big. A monotonic
// stack does exactly that in one pass.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

string solve(const string& s, int k) {
    string st;
    for (size_t i = 0; i < s.size(); ++i) {
        while (k > 0 && !st.empty() && st[st.size() - 1] > s[i]) { st.erase(st.size() - 1); --k; }
        st += s[i];
    }
    while (k-- > 0 && !st.empty()) st.erase(st.size() - 1);
    size_t p = st.find_first_not_of('0');
    st = (p == string::npos) ? "0" : st.substr(p);
    return st;
}

int main() {
    string s = "1432219";
    int k = 3;
    vector<string> chars;
    for (size_t i = 0; i < s.size(); ++i) chars.push_back(string(1, s[i]));

    string st;
    int left = k;
    auto view = [&]() {
        vector<string> v;
        for (size_t i = 0; i < st.size(); ++i) v.push_back(string(1, st[i]));
        return v;
    };
    auto frame = [&](int i, const string& cls, const string& note) {
        T.add(obj({{"stack", arrS(view())},
                   {"marks", marks({{cls, one(i)}})},
                   {"panels", obj({{"kept", str(st.empty() ? "(empty)" : st)},
                                   {"removals left", num(left)}})},
                   {"note", str(note)}}));
    };

    frame(-1, "is-current",
          "remove " + to_string(k) +
          " digits to make the smallest number - a digit bigger than the one after it is what inflates the value");
    for (size_t i = 0; i < s.size(); ++i) {
        while (left > 0 && !st.empty() && st[st.size() - 1] > s[i]) {
            char gone = st[st.size() - 1];
            st.erase(st.size() - 1);
            --left;
            frame((int)i, "is-bad",
                  string("'") + gone + "' is bigger than the next digit '" + s[i] +
                  "' - dropping it makes the number smaller, " + to_string(left) + " removals left");
        }
        st += s[i];
        frame((int)i, "is-ok", string("keep '") + s[i] + "' - current prefix \"" + st + "\"");
    }
    while (left > 0 && !st.empty()) {
        char gone = st[st.size() - 1];
        st.erase(st.size() - 1);
        --left;
        frame(-1, "is-bad",
              "the digits are now non-decreasing, so nothing is a peak - drop from the end instead ('" +
              string(1, gone) + "')");
    }
    string ans = st;
    size_t p = ans.find_first_not_of('0');
    string trimmed = (p == string::npos) ? "0" : ans.substr(p);
    if (trimmed != ans)
        frame(-1, "is-current", "strip the leading zeros: \"" + ans + "\" becomes \"" + trimmed + "\"");
    frame(-1, "is-current", "smallest result: " + trimmed);

    cerr << "answer: " << solve(s, k) << endl;
    T.dump(cout, obj({{"input", arrS(chars)}, {"stackLabel", str("digits kept")}}),
           {{"answer", str(trimmed)}});
    return 0;
}

/*
time:  O(n) - each digit is pushed once and popped at most once
space: O(n)

notes to self:
if removals remain after the pass, the kept digits are already ascending, so
the biggest ones are at the END - that is why the leftovers come off the back.
*/
