// A trie (prefix tree): insert a few words, then search one.
// Shared prefixes share nodes, so lookup costs O(length of the word) and
// never depends on how many words are stored.
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include <bits/stdc++.h>
using namespace std;
struct TNode { int parent; string label; bool terminal; map<char,int> kids; };
static vector<TNode> t;
static vector<string> frames;
static vector<int> inserted;

static string ids(const vector<int>& v) {
    string s = "[";
    for (size_t i = 0; i < v.size(); ++i) { if (i) s += ","; s += to_string(v[i]); }
    return s + "]";
}
static void emit(int cur, const vector<int>& path, const string& words, const string& note, bool hit) {
    string labels = "{";
    for (size_t i = 0; i < t.size(); ++i) {
        if (i) labels += ",";
        labels += "\"" + to_string(i) + "\":\"" + t[i].label + (t[i].terminal ? "*" : "") + "\"";
    }
    labels += "}";
    frames.push_back(string("{\"marks\":{") +
        "\"is-current\":" + (cur >= 0 ? ("[" + to_string(cur) + "]") : string("[]")) +
        ",\"is-visited\":" + ids(path) +
        (hit ? (",\"is-target\":[" + to_string(cur) + "]") : "") + "}" +
        ",\"labels\":" + labels +
        ",\"panels\":{\"stored\":" + words + ",\"nodes\":" + to_string(t.size()) + "}" +
        ",\"note\":\"" + note + "\"}");
}
static int makeRoot() { TNode r; r.parent = -1; r.label = "."; r.terminal = false; t.push_back(r); return 0; }

int main() {
    makeRoot();
    vector<string> words;
    const char* toInsert[] = {"car", "cat", "dog"};
    for (int w = 0; w < 3; ++w) {
        string word = toInsert[w];
        words.push_back(word);
        int cur = 0;
        vector<int> path; path.push_back(0);
        string stored = "[";
        for (size_t i = 0; i < words.size(); ++i) { if (i) stored += ","; stored += "\"" + words[i] + "\""; }
        stored += "]";
        emit(0, path, stored, "insert \\\"" + word + "\\\" — start at the root", false);
        for (size_t i = 0; i < word.size(); ++i) {
            char c = word[i];
            bool fresh = !t[cur].kids.count(c);
            if (fresh) {
                TNode nd; nd.parent = cur; nd.label = string(1, c); nd.terminal = false;
                t.push_back(nd);
                t[cur].kids[c] = (int)t.size() - 1;
            }
            cur = t[cur].kids[c];
            path.push_back(cur);
            emit(cur, path, stored, fresh ? (string("'") + c + "' is new — add a node")
                                          : (string("'") + c + "' already exists — reuse the shared prefix"), false);
        }
        t[cur].terminal = true;
        emit(cur, path, stored, "mark the end of \\\"" + word + "\\\" (shown with *)", false);
    }
    string stored = "[";
    for (size_t i = 0; i < words.size(); ++i) { if (i) stored += ","; stored += "\"" + words[i] + "\""; }
    stored += "]";

    string q = "cat";
    int cur = 0; vector<int> path; path.push_back(0);
    emit(0, path, stored, "search \\\"" + q + "\\\" — walk down from the root", false);
    bool found = true;
    for (size_t i = 0; i < q.size(); ++i) {
        if (!t[cur].kids.count(q[i])) { found = false; emit(cur, path, stored, string("no '") + q[i] + "' edge — not in the trie", false); break; }
        cur = t[cur].kids[q[i]];
        path.push_back(cur);
        emit(cur, path, stored, string("follow '") + q[i] + "'", false);
    }
    if (found && t[cur].terminal) emit(cur, path, stored, "landed on a node marked * — \\\"" + q + "\\\" is stored", true);
    else if (found) emit(cur, path, stored, "path exists but is not marked * — only a prefix, not a stored word", false);

    cout << "{\n  \"init\": { \"nodes\": [\n";
    for (size_t i = 0; i < t.size(); ++i) {
        cout << "    {\"id\":" << i << ",\"parent\":" << t[i].parent << ",\"side\":\"L\",\"label\":\""
             << t[i].label << "\"}" << (i + 1 < t.size() ? ",\n" : "\n");
    }
    cout << "  ] },\n  \"steps\": [\n";
    for (size_t i = 0; i < frames.size(); ++i) cout << "    " << frames[i] << (i + 1 < frames.size() ? ",\n" : "\n");
    cout << "  ]\n}\n";
}
