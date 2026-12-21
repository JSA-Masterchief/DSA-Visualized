// Search a binary search tree. At every node one comparison throws away a
// whole subtree, so the walk is O(height) rather than O(n).
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include <bits/stdc++.h>
using namespace std;
static vector<int> val = {8, 3, 10, 1, 6, 9, 14};
static const int N = 7;
int main() {
    const int target = 6;
    vector<string> frames;
    vector<int> path;
    vector<int> dropped;
    auto subtree = [&](int root, vector<int>& out) {
        vector<int> st; st.push_back(root);
        while (!st.empty()) {
            int i = st.back(); st.pop_back();
            if (i >= N) continue;
            out.push_back(i);
            st.push_back(2 * i + 1); st.push_back(2 * i + 2);
        }
    };
    auto ids = [](const vector<int>& v) {
        string s = "[";
        for (size_t i = 0; i < v.size(); ++i) { if (i) s += ","; s += to_string(v[i]); }
        return s + "]";
    };
    auto emit = [&](int cur, bool found, const string& note) {
        frames.push_back(string("{\"marks\":{") +
            "\"is-current\":" + (cur >= 0 ? ("[" + to_string(cur) + "]") : string("[]")) +
            ",\"is-visited\":" + ids(path) +
            ",\"is-dim\":" + ids(dropped) +
            (found ? (",\"is-target\":[" + to_string(cur) + "]") : "") + "}" +
            ",\"panels\":{\"looking for\":" + to_string(target) +
            ",\"comparisons\":" + to_string(path.size()) + "}" +
            ",\"note\":\"" + note + "\"}");
    };
    int i = 0;
    while (i < N) {
        emit(i, false, "compare " + to_string(target) + " with node " + to_string(val[i]));
        if (val[i] == target) {
            path.push_back(i);
            emit(i, true, "found " + to_string(target) + " after " + to_string(path.size()) + " comparisons");
            break;
        }
        path.push_back(i);
        if (target < val[i]) {
            subtree(2 * i + 2, dropped);
            emit(i, false, to_string(target) + " < " + to_string(val[i]) + " — discard the right subtree, go left");
            i = 2 * i + 1;
        } else {
            subtree(2 * i + 1, dropped);
            emit(i, false, to_string(target) + " > " + to_string(val[i]) + " — discard the left subtree, go right");
            i = 2 * i + 2;
        }
    }
    cout << "{\n  \"init\": { \"nodes\": [\n";
    for (int k = 0; k < N; ++k) {
        int parent = k == 0 ? -1 : (k - 1) / 2;
        string side = (k == 0) ? "L" : ((k % 2 == 1) ? "L" : "R");
        cout << "    {\"id\":" << k << ",\"parent\":" << parent << ",\"side\":\"" << side
             << "\",\"label\":\"" << val[k] << "\"}" << (k + 1 < N ? ",\n" : "\n");
    }
    cout << "  ] },\n  \"target\": " << target << ",\n  \"steps\": [\n";
    for (size_t k = 0; k < frames.size(); ++k) cout << "    " << frames[k] << (k + 1 < frames.size() ? ",\n" : "\n");
    cout << "  ]\n}\n";
}
