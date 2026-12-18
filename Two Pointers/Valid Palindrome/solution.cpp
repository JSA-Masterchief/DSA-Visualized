// Valid Palindrome — two pointers walking inward.
//
// Put one pointer at each end of the string. If the two characters match,
// step both inward and repeat. If they ever differ, it is not a palindrome.
// When the pointers meet or cross, every pair matched, so it is one. O(n)
// time, O(1) space — no reversed copy needed.
//
// Prints its compare trace as JSON for the visualiser:
//     g++ -std=c++17 -O2 "solution.cpp" -o pal && ./pal > steps.json
//
#include <bits/stdc++.h>
using namespace std;

int main() {
    string s = "racecar";
    const int n = s.size();

    vector<string> steps;
    auto add = [&](const string& x){ steps.push_back(x); };
    auto bounds = [&](int l, int r, const string& note){
        add("{\"action\":\"setBounds\",\"left\":" + to_string(l) + ",\"right\":" + to_string(r) +
            ",\"note\":\"" + note + "\"}");
    };
    auto compare = [&](int l, int r, const string& note){
        add("{\"action\":\"compare\",\"indices\":[" + to_string(l) + "," + to_string(r) +
            "],\"note\":\"" + note + "\"}");
    };

    int l = 0, r = n - 1;
    bool ok = true;
    while (l < r) {
        bounds(l, r, "left = " + to_string(l) + ", right = " + to_string(r));
        string cl(1, s[l]), cr(1, s[r]);
        compare(l, r, "'" + cl + "' vs '" + cr + "'" + (s[l] == s[r] ? " — match, move inward" : " — mismatch!"));
        if (s[l] != s[r]) { ok = false; break; }
        ++l; --r;
    }

    // Verdict step: mark every index as part of the answer if it is a palindrome.
    if (ok) {
        string idxs = "[";
        for (int i = 0; i < n; ++i) idxs += (i ? "," : "") + to_string(i);
        idxs += "]";
        add("{\"action\":\"foundPair\",\"indices\":" + idxs +
            ",\"note\":\"pointers met and every pair matched — it's a palindrome\"}");
    }

    cout << "{\n  \"array\": [";
    for (int i = 0; i < n; ++i) cout << (i ? ", " : "") << "\"" << s[i] << "\"";
    cout << "],\n  \"isPalindrome\": " << (ok ? "true" : "false") << ",\n  \"steps\": [\n";
    for (size_t i = 0; i < steps.size(); ++i)
        cout << "    " << steps[i] << (i + 1 < steps.size() ? ",\n" : "\n");
    cout << "  ]\n}\n";
    return 0;
}
