// Inorder traversal of a binary tree: left subtree, then the node, then the
// right subtree. On a BST that emits the values in sorted order.
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include <bits/stdc++.h>
using namespace std;
static vector<int> val = {4, 2, 6, 1, 3, 5, 7};   // complete tree, level order
static const int N = 7;
static vector<string> frames;
static vector<int> output;
static vector<int> visited;

static string ids(const vector<int>& v) {
    string s = "[";
    for (size_t i = 0; i < v.size(); ++i) { if (i) s += ","; s += to_string(v[i]); }
    return s + "]";
}
static void emit(int cur, const string& note) {
    string out = "[";
    for (size_t i = 0; i < output.size(); ++i) { if (i) out += ","; out += to_string(output[i]); }
    out += "]";
    frames.push_back("{\"marks\":{\"is-current\":" + (cur >= 0 ? ("[" + to_string(cur) + "]") : string("[]")) +
                     ",\"is-visited\":" + ids(visited) + "}" +
                     ",\"panels\":{\"output\":" + out + "}" +
                     ",\"note\":\"" + note + "\"}");
}
static void inorder(int i) {
    if (i >= N) return;
    emit(i, "enter node " + to_string(val[i]) + " — go left first");
    inorder(2 * i + 1);
    output.push_back(val[i]);
    visited.push_back(i);
    emit(i, "left subtree done — output " + to_string(val[i]));
    inorder(2 * i + 2);
}
int main() {
    inorder(0);
    emit(-1, "traversal complete — the tree is a BST, so the output is sorted");
    cout << "{\n  \"init\": { \"nodes\": [\n";
    for (int i = 0; i < N; ++i) {
        int parent = i == 0 ? -1 : (i - 1) / 2;
        string side = (i == 0) ? "L" : ((i % 2 == 1) ? "L" : "R");
        cout << "    {\"id\":" << i << ",\"parent\":" << parent << ",\"side\":\"" << side
             << "\",\"label\":\"" << val[i] << "\"}" << (i + 1 < N ? ",\n" : "\n");
    }
    cout << "  ] },\n  \"steps\": [\n";
    for (size_t i = 0; i < frames.size(); ++i) cout << "    " << frames[i] << (i + 1 < frames.size() ? ",\n" : "\n");
    cout << "  ]\n}\n";
}
