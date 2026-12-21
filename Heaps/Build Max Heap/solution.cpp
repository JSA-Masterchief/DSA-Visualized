// Build a max-heap in place: sift down from the last internal node back to
// the root. Each sift pushes a too-small value down until both children are
// smaller than it. Bottom-up heapify is O(n), not O(n log n).
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include <bits/stdc++.h>
using namespace std;
int main() {
    vector<int> a = {3, 9, 2, 1, 4, 5, 8};
    const int n = (int)a.size();
    vector<string> frames;
    vector<int> settled;

    auto ids = [](const vector<int>& v) {
        string s = "[";
        for (size_t i = 0; i < v.size(); ++i) { if (i) s += ","; s += to_string(v[i]); }
        return s + "]";
    };
    auto emit = [&](int cur, const vector<int>& comparing, const string& note) {
        string labels = "{";
        for (int i = 0; i < n; ++i) {
            if (i) labels += ",";
            labels += "\"" + to_string(i) + "\":\"" + to_string(a[i]) + "\"";
        }
        labels += "}";
        string arr = "[";
        for (int i = 0; i < n; ++i) { if (i) arr += ","; arr += to_string(a[i]); }
        arr += "]";
        frames.push_back(string("{\"marks\":{") +
            "\"is-current\":" + (cur >= 0 ? ("[" + to_string(cur) + "]") : string("[]")) +
            ",\"is-queued\":" + ids(comparing) +
            ",\"is-visited\":" + ids(settled) + "}" +
            ",\"labels\":" + labels +
            ",\"panels\":{\"array\":" + arr + "}" +
            ",\"note\":\"" + note + "\"}");
    };

    for (int start = n / 2 - 1; start >= 0; --start) {
        int i = start;
        emit(i, vector<int>(), "sift down from index " + to_string(i) + " (value " + to_string(a[i]) + ")");
        while (true) {
            int l = 2 * i + 1, r = 2 * i + 2, big = i;
            vector<int> kids;
            if (l < n) kids.push_back(l);
            if (r < n) kids.push_back(r);
            if (kids.empty()) break;
            emit(i, kids, "compare " + to_string(a[i]) + " with its children");
            if (l < n && a[l] > a[big]) big = l;
            if (r < n && a[r] > a[big]) big = r;
            if (big == i) { emit(i, kids, to_string(a[i]) + " is already bigger than both children — stop"); break; }
            swap(a[i], a[big]);
            emit(big, kids, "swap " + to_string(a[big]) + " up and " + to_string(a[i]) + " down");
            i = big;
        }
        settled.push_back(start);
    }
    emit(-1, vector<int>(), "every parent now beats its children — this is a max-heap");

    cout << "{\n  \"init\": { \"nodes\": [\n";
    vector<int> orig = {3, 9, 2, 1, 4, 5, 8};
    for (int i = 0; i < n; ++i) {
        int parent = i == 0 ? -1 : (i - 1) / 2;
        string side = (i == 0) ? "L" : ((i % 2 == 1) ? "L" : "R");
        cout << "    {\"id\":" << i << ",\"parent\":" << parent << ",\"side\":\"" << side
             << "\",\"label\":\"" << orig[i] << "\"}" << (i + 1 < n ? ",\n" : "\n");
    }
    cout << "  ] },\n  \"result\": [";
    for (int i = 0; i < n; ++i) cout << (i ? ", " : "") << a[i];
    cout << "],\n  \"steps\": [\n";
    for (size_t i = 0; i < frames.size(); ++i) cout << "    " << frames[i] << (i + 1 < frames.size() ? ",\n" : "\n");
    cout << "  ]\n}\n";
}
