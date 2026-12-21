// Naive recursive Fibonacci, drawn as the call tree it actually builds.
// Each call becomes a node; a node lights up when it is entered and turns
// green with its answer when it returns. The repeated subtrees are the
// whole argument for memoisation.
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include <bits/stdc++.h>
using namespace std;

struct Node { int parent; string side, label; };
static vector<Node> nodes;
static vector<string> frames;
static map<int, string> resolved;   // id -> "n=value" once it has returned
static vector<int> callStack;

static string joinIds(const vector<int>& v) {
    string s = "[";
    for (size_t i = 0; i < v.size(); ++i) { if (i) s += ","; s += to_string(v[i]); }
    return s + "]";
}
static void emit(int current, const string& note) {
    vector<int> done;
    string labels = "{";
    bool first = true;
    for (map<int, string>::iterator it = resolved.begin(); it != resolved.end(); ++it) {
        done.push_back(it->first);
        if (!first) labels += ",";
        labels += "\"" + to_string(it->first) + "\":\"" + it->second + "\"";
        first = false;
    }
    labels += "}";
    string stack = "[";
    for (size_t i = 0; i < callStack.size(); ++i) {
        if (i) stack += ",";
        stack += "\"fib(" + to_string(callStack[i]) + ")\"";
    }
    stack += "]";
    frames.push_back("{\"marks\":{\"is-current\":" + (current >= 0 ? ("[" + to_string(current) + "]") : string("[]")) +
                     ",\"is-visited\":" + joinIds(done) + "}" +
                     ",\"labels\":" + labels +
                     ",\"panels\":{\"call stack\":" + stack + "}" +
                     ",\"note\":\"" + note + "\"}");
}
static int makeNode(int parent, const string& side, int n) {
    Node nd; nd.parent = parent; nd.side = side; nd.label = to_string(n);
    nodes.push_back(nd);
    return (int)nodes.size() - 1;
}
static int fib(int n, int parent, const string& side) {
    int id = makeNode(parent, side, n);
    callStack.push_back(n);
    emit(id, "call fib(" + to_string(n) + ")");
    int v;
    if (n < 2) {
        v = n;
        resolved[id] = to_string(n) + "=" + to_string(v);
        emit(id, "fib(" + to_string(n) + ") is a base case — return " + to_string(v));
    } else {
        int a = fib(n - 1, id, "L");
        int b = fib(n - 2, id, "R");
        v = a + b;
        resolved[id] = to_string(n) + "=" + to_string(v);
        emit(id, "fib(" + to_string(n) + ") = " + to_string(a) + " + " + to_string(b) + " = " + to_string(v));
    }
    callStack.pop_back();
    return v;
}
int main() {
    const int N = 4;
    int ans = fib(N, -1, "L");
    emit(-1, "every call has returned — fib(" + to_string(N) + ") = " + to_string(ans));

    cout << "{\n  \"init\": { \"nodes\": [\n";
    for (size_t i = 0; i < nodes.size(); ++i) {
        cout << "    {\"id\":" << i << ",\"parent\":" << nodes[i].parent
             << ",\"side\":\"" << nodes[i].side << "\",\"label\":\"" << nodes[i].label << "\"}"
             << (i + 1 < nodes.size() ? ",\n" : "\n");
    }
    cout << "  ] },\n  \"answer\": " << ans << ",\n  \"steps\": [\n";
    for (size_t i = 0; i < frames.size(); ++i) cout << "    " << frames[i] << (i + 1 < frames.size() ? ",\n" : "\n");
    cout << "  ]\n}\n";
}
