// Single Number — every value appears twice except one. XOR them all.
// x ^ x == 0 and x ^ 0 == x, so the pairs cancel and the loner survives.
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include <bits/stdc++.h>
using namespace std;
static const int W = 6;
static string bin(int v) {
    string s;
    for (int b = W - 1; b >= 0; --b) s += char('0' + ((v >> b) & 1));
    return s;
}
int main() {
    vector<int> a = {4, 1, 2, 1, 2};
    vector<string> f;
    int acc = 0;
    auto frame = [&](int i, int accBefore, int accAfter, const string& note) {
        string rows = "[";
        rows += "{\"label\":\"running\",\"bits\":\"" + bin(accBefore) + "\",\"value\":" + to_string(accBefore) + "}";
        if (i >= 0)
            rows += ",{\"label\":\"^ nums[" + to_string(i) + "]\",\"bits\":\"" + bin(a[i]) + "\",\"value\":" + to_string(a[i]) + "}";
        rows += ",{\"label\":\"= result\",\"bits\":\"" + bin(accAfter) + "\",\"value\":" + to_string(accAfter) + ",\"cls\":\"is-result\"}";
        rows += "]";
        f.push_back("{\"rows\":" + rows + ",\"panels\":{\"answer so far\":" + to_string(accAfter) +
                    "},\"note\":\"" + note + "\"}");
    };
    frame(-1, 0, 0, "start with 0 — XOR's identity");
    for (int i = 0; i < (int)a.size(); ++i) {
        int before = acc;
        acc ^= a[i];
        frame(i, before, acc, "XOR in nums[" + to_string(i) + "] = " + to_string(a[i]) +
                              " -> running value " + to_string(acc));
    }
    frame(-1, acc, acc, "every pair cancelled; the number left is " + to_string(acc));

    cout << "{\n  \"init\": { \"width\": " << W << " },\n";
    cout << "  \"nums\": [";
    for (size_t i = 0; i < a.size(); ++i) cout << (i ? ", " : "") << a[i];
    cout << "],\n  \"answer\": " << acc << ",\n  \"steps\": [\n";
    for (size_t i = 0; i < f.size(); ++i) cout << "    " << f[i] << (i + 1 < f.size() ? ",\n" : "\n");
    cout << "  ]\n}\n";
}
