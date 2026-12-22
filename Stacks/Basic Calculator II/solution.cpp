// Basic Calculator II
// https://leetcode.com/problems/basic-calculator-ii/
//
// No parentheses, so no recursion is needed - just precedence. Push each
// number, but apply * and / immediately against the stack top. What is left
// on the stack is a pure sum.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int solve(const string& s) {
    vector<int> st;
    char op = '+';
    long long num = 0;
    for (size_t i = 0; i <= s.size(); ++i) {
        char c = (i < s.size()) ? s[i] : '+';
        if (isdigit((unsigned char)c)) { num = num * 10 + (c - '0'); continue; }
        if (c == ' ') continue;
        if (op == '+') st.push_back((int)num);
        else if (op == '-') st.push_back((int)-num);
        else if (op == '*') { st.back() = (int)(st.back() * num); }
        else { st.back() = (int)(st.back() / num); }
        op = c; num = 0;
    }
    int total = 0;
    for (size_t i = 0; i < st.size(); ++i) total += st[i];
    return total;
}

int main() {
    string s = "3+2*12-18/3";
    vector<string> chars;
    for (size_t i = 0; i < s.size(); ++i) chars.push_back(string(1, s[i]));

    vector<int> st;
    char op = '+';
    long long cur = 0;

    auto view = [&]() {
        vector<string> v;
        for (size_t k = 0; k < st.size(); ++k) v.push_back(to_string(st[k]));
        return v;
    };
    auto frame = [&](int i, const string& cls, const string& note) {
        long long sum = 0;
        for (size_t k = 0; k < st.size(); ++k) sum += st[k];
        T.add(obj({{"stack", arrS(view())},
                   {"marks", marks({{cls, one(i)}})},
                   {"panels", obj({{"pending number", num((long long)cur)},
                                   {"pending operator", str(string(1, op))},
                                   {"sum so far", num(sum)}})},
                   {"note", str(note)}}));
    };

    frame(-1, "is-current",
          "* and / are applied the moment they are known; + and - just push, to be summed at the end");
    for (size_t i = 0; i <= s.size(); ++i) {
        bool last = (i == s.size());
        char c = last ? '+' : s[i];
        if (!last && isdigit((unsigned char)c)) {
            cur = cur * 10 + (c - '0');
            frame((int)i, "is-current",
                  "digit '" + string(1, c) + "' - the number being read is " + to_string(cur));
            continue;
        }
        if (!last && c == ' ') continue;
        string what;
        if (op == '+') { st.push_back((int)cur); what = "push +" + to_string(cur); }
        else if (op == '-') { st.push_back((int)-cur); what = "push -" + to_string(cur); }
        else if (op == '*') {
            long long r = (long long)st.back() * cur;
            what = to_string(st.back()) + " * " + to_string(cur) + " = " + to_string(r) +
                   " - higher precedence, so apply it now";
            st.back() = (int)r;
        } else {
            long long r = (long long)st.back() / cur;
            what = to_string(st.back()) + " / " + to_string(cur) + " = " + to_string(r) +
                   " - higher precedence, so apply it now";
            st.back() = (int)r;
        }
        frame(last ? -1 : (int)i, "is-ok",
              string("the pending operator is '") + op + "' - " + what);
        op = last ? '+' : c;
        cur = 0;
    }
    long long total = 0;
    for (size_t k = 0; k < st.size(); ++k) total += st[k];
    frame(-1, "is-current",
          "the stack is now a plain sum: total = " + to_string(total));

    cerr << "answer: " << solve(s) << endl;
    T.dump(cout, obj({{"input", arrS(chars)}, {"stackLabel", str("terms")}}),
           {{"answer", num(total)}});
    return 0;
}

/*
time:  O(n)
space: O(n)

notes to self:
the operator applied at position i is the one *before* the number, which is
why a sentinel '+' at the end is needed to flush the last term.
*/
