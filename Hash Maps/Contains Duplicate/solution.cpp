// Contains Duplicate — one pass with a hash set.
// Remember every value seen; the first repeat is the answer.
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include <bits/stdc++.h>
using namespace std;
int main() {
    vector<int> a = {8, 3, 5, 1, 3, 9};
    vector<string> f;
    auto push = [&](const string& body, const string& note) {
        f.push_back("{" + body + ",\"note\":\"" + note + "\"}");
    };
    unordered_map<int, int> seen;  // value -> index it was first seen at
    bool dup = false;
    for (int i = 0; i < (int)a.size() && !dup; ++i) {
        push("\"action\":\"visit\",\"index\":" + to_string(i),
             "look at nums[" + to_string(i) + "] = " + to_string(a[i]));
        if (seen.count(a[i])) {
            push("\"action\":\"foundPair\",\"indices\":[" + to_string(seen[a[i]]) + "," + to_string(i) + "]",
                 to_string(a[i]) + " is already in the set (first seen at index " +
                 to_string(seen[a[i]]) + ") — duplicate found");
            dup = true;
        } else {
            seen[a[i]] = i;
            push("\"action\":\"insertMap\",\"index\":" + to_string(i),
                 "not in the set yet — store " + to_string(a[i]));
        }
    }
    if (!dup) push("\"action\":\"lock\",\"indices\":[]", "reached the end with no repeats — all values are unique");

    cout << "{\n  \"init\": { \"array\": [";
    for (size_t i = 0; i < a.size(); ++i) cout << (i ? ", " : "") << a[i];
    cout << "] },\n  \"hasDuplicate\": " << (dup ? "true" : "false") << ",\n  \"steps\": [\n";
    for (size_t i = 0; i < f.size(); ++i) cout << "    " << f[i] << (i + 1 < f.size() ? ",\n" : "\n");
    cout << "  ]\n}\n";
}
