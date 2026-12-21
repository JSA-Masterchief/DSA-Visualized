// Jump Game — can you reach the last index?
// Greedy: sweep left to right tracking the furthest index reachable so far.
// If the sweep ever stands beyond that reach, the end is unreachable.
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include <bits/stdc++.h>
using namespace std;
int main() {
    vector<int> a = {2, 3, 1, 1, 4};
    const int n = (int)a.size();
    vector<string> f;
    auto push = [&](const string& body, const string& note) {
        f.push_back("{" + body + ",\"note\":\"" + note + "\"}");
    };
    int reach = 0;
    bool ok = true;
    for (int i = 0; i < n; ++i) {
        if (i > reach) {
            push("\"action\":\"compare\",\"indices\":[" + to_string(i) + "]",
                 "index " + to_string(i) + " is past the furthest reach (" + to_string(reach) + ") — stuck");
            ok = false;
            break;
        }
        push("\"action\":\"visit\",\"index\":" + to_string(i),
             "at index " + to_string(i) + ", which can jump up to " + to_string(a[i]));
        int nr = max(reach, i + a[i]);
        if (nr != reach) {
            reach = min(nr, n - 1);
            push("\"action\":\"window\",\"left\":0,\"right\":" + to_string(reach),
                 "reach extends to index " + to_string(reach));
        } else {
            push("\"action\":\"window\",\"left\":0,\"right\":" + to_string(reach),
                 "reach stays at index " + to_string(reach));
        }
        if (reach >= n - 1) {
            push("\"action\":\"found\",\"index\":" + to_string(n - 1),
                 "reach covers the last index — it is reachable");
            break;
        }
    }
    cout << "{\n  \"init\": { \"array\": [";
    for (int i = 0; i < n; ++i) cout << (i ? ", " : "") << a[i];
    cout << "] },\n  \"canJump\": " << (ok ? "true" : "false") << ",\n  \"steps\": [\n";
    for (size_t i = 0; i < f.size(); ++i) cout << "    " << f[i] << (i + 1 < f.size() ? ",\n" : "\n");
    cout << "  ]\n}\n";
}
