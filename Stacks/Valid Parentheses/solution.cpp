// Valid Parentheses — the canonical stack problem.
//
// Scan left to right. Every opening bracket gets pushed. Every closing bracket
// must match the most recent unmatched opener — i.e. the top of the stack — so
// pop and check it. If it doesn't match (or the stack is empty), the string is
// invalid. If the stack is empty at the end, every bracket was matched.
//
// Prints a push/pop trace (with a full stack snapshot per step) as JSON:
//     g++ -std=c++17 -O2 "solution.cpp" -o paren && ./paren > steps.json
//
#include <bits/stdc++.h>
using namespace std;

int main() {
    string s = "{[()]}";
    const int n = s.size();

    auto isOpen = [](char c){ return c == '(' || c == '[' || c == '{'; };
    auto match  = [](char o, char c){
        return (o == '(' && c == ')') || (o == '[' && c == ']') || (o == '{' && c == '}');
    };

    vector<string> steps;
    vector<pair<char,int>> st;          // (char, source index)
    vector<int> greens;                 // indices confirmed matched
    bool valid = true;

    auto snapshot = [&](int cur, int bad, const string& op, const string& note){
        string stackJson = "[";
        for (size_t i = 0; i < st.size(); ++i)
            stackJson += (i ? "," : "") + string("{\"ch\":\"") + st[i].first + "\",\"at\":" + to_string(st[i].second) + "}";
        stackJson += "]";
        string greenJson = "[";
        for (size_t i = 0; i < greens.size(); ++i) greenJson += (i ? "," : "") + to_string(greens[i]);
        greenJson += "]";
        steps.push_back(
            "{\"index\":" + to_string(cur) + ",\"bad\":" + to_string(bad) +
            ",\"op\":\"" + op + "\",\"stack\":" + stackJson + ",\"greens\":" + greenJson +
            ",\"note\":\"" + note + "\"}");
    };

    for (int i = 0; i < n && valid; ++i) {
        char c = s[i];
        if (isOpen(c)) {
            st.push_back({c, i});
            snapshot(i, -1, "push", string("'") + c + "' is an opener — push it");
        } else {
            if (st.empty() || !match(st.back().first, c)) {
                valid = false;
                snapshot(i, i, "mismatch", string("'") + c + "' has no matching opener on top — invalid");
            } else {
                int openIdx = st.back().second;
                char openCh = st.back().first;
                st.pop_back();
                greens.push_back(openIdx);
                greens.push_back(i);
                snapshot(i, -1, "pop", string("'") + c + "' closes '" + openCh + "' — pop the match");
            }
        }
    }
    if (valid) valid = st.empty();
    snapshot(-1, -1, "done", valid ? "stack is empty — every bracket matched, valid" :
                                     "unmatched brackets remain — invalid");

    cout << "{\n  \"chars\": [";
    for (int i = 0; i < n; ++i) cout << (i ? ", " : "") << "\"" << s[i] << "\"";
    cout << "],\n  \"valid\": " << (valid ? "true" : "false") << ",\n  \"steps\": [\n";
    for (size_t i = 0; i < steps.size(); ++i)
        cout << "    " << steps[i] << (i + 1 < steps.size() ? ",\n" : "\n");
    cout << "  ]\n}\n";
    return 0;
}
