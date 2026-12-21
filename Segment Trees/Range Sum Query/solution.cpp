// Segment tree for range sums: build it bottom-up, then answer a range
// query by taking only the nodes that sit entirely inside the range.
// A query touches O(log n) nodes instead of summing the whole range.
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include <bits/stdc++.h>
using namespace std;
static vector<int> a = {2, 5, 1, 4};
static const int N = 4;            // perfect tree -> 7 nodes, heap indexed
static int sum[7], lo[7], hi[7];
static vector<string> frames;
static vector<int> built;

static string ids(const vector<int>& v) {
    string s = "[";
    for (size_t i = 0; i < v.size(); ++i) { if (i) s += ","; s += to_string(v[i]); }
    return s + "]";
}
static void emit(int cur, const vector<int>& chosen, int running, const string& note) {
    string labels = "{";
    for (int i = 0; i < 7; ++i) {
        if (i) labels += ",";
        bool known = false;
        for (size_t k = 0; k < built.size(); ++k) if (built[k] == i) known = true;
        labels += "\"" + to_string(i) + "\":\"" + (known ? to_string(sum[i]) : string("?")) + "\"";
    }
    labels += "}";
    frames.push_back(string("{\"marks\":{") +
        "\"is-current\":" + (cur >= 0 ? ("[" + to_string(cur) + "]") : string("[]")) +
        ",\"is-visited\":" + ids(built) +
        ",\"is-target\":" + ids(chosen) + "}" +
        ",\"labels\":" + labels +
        ",\"panels\":{\"running total\":" + to_string(running) + "}" +
        ",\"note\":\"" + note + "\"}");
}
static void build(int node, int l, int r) {
    lo[node] = l; hi[node] = r;
    if (l == r) {
        sum[node] = a[l];
        built.push_back(node);
        emit(node, vector<int>(), 0, "leaf [" + to_string(l) + "] = " + to_string(a[l]));
        return;
    }
    int mid = (l + r) / 2;
    build(2 * node + 1, l, mid);
    build(2 * node + 2, mid + 1, r);
    sum[node] = sum[2 * node + 1] + sum[2 * node + 2];
    built.push_back(node);
    emit(node, vector<int>(), 0, "node [" + to_string(l) + ".." + to_string(r) + "] = " +
         to_string(sum[2 * node + 1]) + " + " + to_string(sum[2 * node + 2]) + " = " + to_string(sum[node]));
}
static int running = 0;
static vector<int> chosen;
static void query(int node, int ql, int qr) {
    if (hi[node] < ql || lo[node] > qr) {
        emit(node, chosen, running, "[" + to_string(lo[node]) + ".." + to_string(hi[node]) +
             "] is outside the query — skip the whole subtree");
        return;
    }
    if (ql <= lo[node] && hi[node] <= qr) {
        running += sum[node];
        chosen.push_back(node);
        emit(node, chosen, running, "[" + to_string(lo[node]) + ".." + to_string(hi[node]) +
             "] sits fully inside — take " + to_string(sum[node]) + " (total " + to_string(running) + ")");
        return;
    }
    emit(node, chosen, running, "[" + to_string(lo[node]) + ".." + to_string(hi[node]) +
         "] partly overlaps — split into children");
    query(2 * node + 1, ql, qr);
    query(2 * node + 2, ql, qr);
}
int main() {
    build(0, 0, N - 1);
    const int ql = 1, qr = 3;
    emit(-1, vector<int>(), 0, "tree built. Now query the sum over [" + to_string(ql) + ".." + to_string(qr) + "]");
    query(0, ql, qr);
    emit(-1, chosen, running, "answer = " + to_string(running) + ", from only " +
         to_string(chosen.size()) + " nodes");

    cout << "{\n  \"init\": { \"nodes\": [\n";
    for (int i = 0; i < 7; ++i) {
        int parent = i == 0 ? -1 : (i - 1) / 2;
        string side = (i == 0) ? "L" : ((i % 2 == 1) ? "L" : "R");
        cout << "    {\"id\":" << i << ",\"parent\":" << parent << ",\"side\":\"" << side
             << "\",\"label\":\"?\"}" << (i + 1 < 7 ? ",\n" : "\n");
    }
    cout << "  ] },\n  \"array\": [";
    for (int i = 0; i < N; ++i) cout << (i ? ", " : "") << a[i];
    cout << "],\n  \"query\": [" << ql << ", " << qr << "],\n  \"answer\": " << running << ",\n  \"steps\": [\n";
    for (size_t i = 0; i < frames.size(); ++i) cout << "    " << frames[i] << (i + 1 < frames.size() ? ",\n" : "\n");
    cout << "  ]\n}\n";
}
