// Decode String
// https://leetcode.com/problems/decode-string/
//
// k[encoded] can nest, so the state before a '[' has to be remembered: push
// the string built so far and the repeat count, start fresh inside the
// brackets, and on ']' pop them back and splice the repeated piece in.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

string solve(const string& s) {
    vector<string> strs;
    vector<int> nums;
    string cur;
    int k = 0;
    for (size_t i = 0; i < s.size(); ++i) {
        char c = s[i];
        if (isdigit((unsigned char)c)) k = k * 10 + (c - '0');
        else if (c == '[') { strs.push_back(cur); nums.push_back(k); cur.clear(); k = 0; }
        else if (c == ']') {
            string rep;
            for (int r = 0; r < nums.back(); ++r) rep += cur;
            cur = strs.back() + rep;
            strs.pop_back(); nums.pop_back();
        } else cur += c;
    }
    return cur;
}

int main() {
    string s = "3[a2[bc]]d";
    vector<string> chars;
    for (size_t i = 0; i < s.size(); ++i) chars.push_back(string(1, s[i]));

    vector<string> strs;
    vector<int> nums;
    string cur;
    int k = 0;

    auto stackView = [&]() {
        vector<string> v;
        for (size_t i = 0; i < strs.size(); ++i)
            v.push_back(to_string(nums[i]) + " x [" + (strs[i].empty() ? "" : strs[i]) + "...]");
        return v;
    };
    auto frame = [&](int i, const string& cls, const string& note) {
        T.add(obj({{"stack", arrS(stackView())},
                   {"marks", marks({{cls, one(i)}})},
                   {"panels", obj({{"building", str(cur.empty() ? "(empty)" : cur)},
                                   {"pending count", num(k)},
                                   {"depth", num((int)strs.size())}})},
                   {"note", str(note)}}));
    };

    frame(-1, "is-current", "decode \"" + s + "\" - brackets can nest, so the stack holds the outer state");
    for (size_t i = 0; i < s.size(); ++i) {
        char c = s[i];
        if (isdigit((unsigned char)c)) {
            k = k * 10 + (c - '0');
            frame((int)i, "is-current",
                  "digit '" + string(1, c) + "' - the pending repeat count is now " + to_string(k));
        } else if (c == '[') {
            strs.push_back(cur);
            nums.push_back(k);
            frame((int)i, "is-current",
                  "'[' - push what was built so far (\"" + (cur.empty() ? string("empty") : cur) +
                  "\") and the count " + to_string(k) + ", then start fresh inside");
            cur.clear(); k = 0;
        } else if (c == ']') {
            int times = nums.back();
            string inner = cur;
            string rep;
            for (int r = 0; r < times; ++r) rep += inner;
            cur = strs.back() + rep;
            strs.pop_back(); nums.pop_back();
            frame((int)i, "is-ok",
                  "']' - repeat \"" + inner + "\" " + to_string(times) + " times and glue it back on: \"" +
                  cur + "\"");
        } else {
            cur += c;
            frame((int)i, "is-ok", "letter '" + string(1, c) + "' - append it: \"" + cur + "\"");
        }
    }
    frame(-1, "is-current", "decoded: \"" + cur + "\"");

    cerr << "answer: " << solve(s) << endl;
    T.dump(cout, obj({{"input", arrS(chars)}, {"stackLabel", str("saved outer state")}}),
           {{"answer", str(cur)}});
    return 0;
}

/*
time:  O(length of the decoded output)
space: O(nesting depth) for the stack

notes to self:
two stacks, or one stack of pairs - the string prefix and the count have to
be saved together, since they are both part of the suspended state.
*/
