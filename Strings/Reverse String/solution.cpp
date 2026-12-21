// Reverse a string in place — two pointers walking toward each other.
// Swap the ends, step both inwards, stop when they meet.
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include <bits/stdc++.h>
using namespace std;
int main() {
    string s = "ALGORITHM";
    const int n = (int)s.size();
    vector<string> f;
    auto push = [&](const string& body, const string& note) {
        f.push_back("{" + body + ",\"note\":\"" + note + "\"}");
    };
    int l = 0, r = n - 1;
    push("\"action\":\"setBounds\",\"left\":0,\"right\":" + to_string(r),
         "two pointers: left at 0, right at " + to_string(r));
    while (l < r) {
        push("\"action\":\"compare\",\"indices\":[" + to_string(l) + "," + to_string(r) + "]",
             string("about to swap '") + s[l] + "' and '" + s[r] + "'");
        swap(s[l], s[r]);
        push("\"action\":\"swap\",\"indices\":[" + to_string(l) + "," + to_string(r) + "]",
             string("swapped — '") + s[l] + "' is now at " + to_string(l));
        push("\"action\":\"lock\",\"indices\":[" + to_string(l) + "," + to_string(r) + "]",
             "those two are final; move both pointers inward");
        ++l; --r;
        if (l < r)
            push("\"action\":\"setBounds\",\"left\":" + to_string(l) + ",\"right\":" + to_string(r),
                 "left = " + to_string(l) + ", right = " + to_string(r));
    }
    if (l == r) push("\"action\":\"lock\",\"indices\":[" + to_string(l) + "]",
                     "odd length — the middle character stays put");
    push("\"action\":\"lock\",\"indices\":[]", "pointers crossed — the string is reversed: " + s);

    cout << "{\n  \"init\": { \"array\": [";
    string orig = "ALGORITHM";
    for (int i = 0; i < n; ++i) cout << (i ? ", " : "") << "\"" << orig[i] << "\"";
    cout << "] },\n  \"result\": \"" << s << "\",\n  \"steps\": [\n";
    for (size_t i = 0; i < f.size(); ++i) cout << "    " << f[i] << (i + 1 < f.size() ? ",\n" : "\n");
    cout << "  ]\n}\n";
}
