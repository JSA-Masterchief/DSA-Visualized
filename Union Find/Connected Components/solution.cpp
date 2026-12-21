// Union-Find (disjoint set union) counting connected components.
// Union by size keeps the trees shallow; path compression flattens them on
// the way back up, so find() is effectively O(1) in practice.
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include <bits/stdc++.h>
using namespace std;
static const int N = 7;
static int par[N], sz[N];
static vector<string> frames;
static int components = N;

static string listOf(const vector<int>& v) {
    string s = "[";
    for (size_t i = 0; i < v.size(); ++i) { if (i) s += ","; s += to_string(v[i]); }
    return s + "]";
}
static int findRoot(int x) { while (par[x] != x) x = par[x]; return x; }
static void emit(const vector<int>& active, const vector<int>& doneEdges, int curEdge, const string& note) {
    // colour every node by its component root
    string labels = "{";
    for (int i = 0; i < N; ++i) {
        if (i) labels += ",";
        labels += "\"" + to_string(i) + "\":\"" + to_string(i) + "\"";
    }
    labels += "}";
    string parents = "[";
    for (int i = 0; i < N; ++i) { if (i) parents += ","; parents += to_string(findRoot(i)); }
    parents += "]";
    frames.push_back("{\"marks\":{\"is-current\":" + listOf(active) + "}" +
        ",\"edgeMarks\":{\"is-path\":" + listOf(doneEdges) +
        ",\"is-active\":" + (curEdge >= 0 ? ("[" + to_string(curEdge) + "]") : string("[]")) + "}" +
        ",\"labels\":" + labels +
        ",\"panels\":{\"root of each node\":" + parents +
        ",\"components\":" + to_string(components) + "}" +
        ",\"note\":\"" + note + "\"}");
}
int main() {
    int eu[] = {0, 1, 3, 4, 2, 5};
    int ev[] = {1, 2, 4, 5, 0, 6};
    const int E = 6;
    for (int i = 0; i < N; ++i) { par[i] = i; sz[i] = 1; }
    vector<int> merged;
    emit(vector<int>(), merged, -1, "every node starts as its own component — 7 of them");
    for (int e = 0; e < E; ++e) {
        int u = eu[e], v = ev[e];
        vector<int> active; active.push_back(u); active.push_back(v);
        emit(active, merged, e, "look at edge " + to_string(u) + "-" + to_string(v));
        int ru = findRoot(u), rv = findRoot(v);
        if (ru == rv) {
            emit(active, merged, e, to_string(u) + " and " + to_string(v) +
                 " are already in the same component (root " + to_string(ru) + ") — skip");
            continue;
        }
        if (sz[ru] < sz[rv]) { int t = ru; ru = rv; rv = t; }
        par[rv] = ru; sz[ru] += sz[rv];
        --components;
        merged.push_back(e);
        emit(active, merged, e, "union: attach root " + to_string(rv) + " under root " +
             to_string(ru) + " — now " + to_string(components) + " components");
    }
    emit(vector<int>(), merged, -1, "all edges processed — " + to_string(components) + " connected components");

    cout << "{\n  \"init\": { \"n\": " << N << ", \"width\": 440, \"height\": 220,\n";
    int px[] = {40, 130, 85, 250, 340, 390, 300};
    int py[] = {60, 60, 160, 50, 110, 185, 175};
    cout << "    \"x\": ["; for (int i = 0; i < N; ++i) cout << (i ? ", " : "") << px[i]; cout << "],\n";
    cout << "    \"y\": ["; for (int i = 0; i < N; ++i) cout << (i ? ", " : "") << py[i]; cout << "],\n";
    cout << "    \"edges\": [";
    for (int i = 0; i < E; ++i) cout << (i ? ", " : "") << "[" << eu[i] << "," << ev[i] << "]";
    cout << "] },\n  \"components\": " << components << ",\n  \"steps\": [\n";
    for (size_t i = 0; i < frames.size(); ++i) cout << "    " << frames[i] << (i + 1 < frames.size() ? ",\n" : "\n");
    cout << "  ]\n}\n";
}
