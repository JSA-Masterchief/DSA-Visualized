// Autocomplete with a trie (startsWith + collect)
// https://leetcode.com/problems/implement-trie-prefix-tree/
//
// Walking the prefix costs only its own length. Whatever hangs below the
// node you land on is every stored word with that prefix, so autocomplete
// is a prefix walk plus a small traversal - the number of stored words
// never enters the cost of finding the branch.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

struct TNode { int parent; string label; bool terminal; map<char,int> kids; string word; };
static vector<TNode> t;
static Trace T;

static int addRoot() { TNode r; r.parent = -1; r.label = "."; r.terminal = false; t.push_back(r); return 0; }
static void insert(const string& w) {
    int cur = 0;
    for (size_t i = 0; i < w.size(); ++i) {
        char c = w[i];
        if (!t[cur].kids.count(c)) {
            TNode n; n.parent = cur; n.label = string(1, c); n.terminal = false;
            t.push_back(n);
            t[cur].kids[c] = (int)t.size() - 1;
        }
        cur = t[cur].kids[c];
    }
    t[cur].terminal = true;
    t[cur].word = w;
}
static void collect(int node, vector<int>& sub, vector<string>& words) {
    sub.push_back(node);
    if (t[node].terminal) words.push_back(t[node].word);
    for (map<char,int>::iterator it = t[node].kids.begin(); it != t[node].kids.end(); ++it)
        collect(it->second, sub, words);
}
static void frame(int cur, const vector<int>& path, const vector<int>& sub,
                  const vector<string>& hits, const string& note) {
    vector<pair<string,string> > labels;
    for (size_t i = 0; i < t.size(); ++i)
        labels.push_back(make_pair(to_string(i), str(t[i].label + (t[i].terminal ? "*" : ""))));
    T.add(obj({{"marks", marks({{"is-current", one(cur)},
                                {"is-visited", path},
                                {"is-target", sub}})},
               {"labels", obj(labels)},
               {"panels", obj({{"suggestions", arrS(hits)}, {"nodes", num((long long)t.size())}})},
               {"note", str(note)}}));
}

int main() {
    addRoot();
    const char* words[] = {"car", "card", "care", "cat", "dog"};
    for (int i = 0; i < 5; ++i) insert(words[i]);

    vector<int> none;
    vector<string> nohits;
    frame(0, none, none, nohits, "five words stored; shared prefixes share nodes");

    string prefix = "car";
    int cur = 0;
    vector<int> path; path.push_back(0);
    bool ok = true;
    for (size_t i = 0; i < prefix.size(); ++i) {
        if (!t[cur].kids.count(prefix[i])) { ok = false; break; }
        cur = t[cur].kids[prefix[i]];
        path.push_back(cur);
        frame(cur, path, none, nohits,
              string("follow '") + prefix[i] + "' - " + to_string(i + 1) + " of " +
              to_string(prefix.size()) + " characters of the prefix");
    }
    vector<int> sub;
    vector<string> hits;
    if (ok) {
        collect(cur, sub, hits);
        frame(cur, path, sub, hits,
              "everything hanging below this node starts with \"" + prefix + "\"");
        frame(cur, path, sub, hits,
              to_string(hits.size()) + " suggestion(s) - the cost depended on the prefix length, not on how many words are stored");
    } else {
        frame(cur, path, none, nohits, "no branch for that prefix - no suggestions");
    }

    vector<string> js;
    for (size_t i = 0; i < t.size(); ++i)
        js.push_back(obj({{"id", num((long long)i)}, {"parent", num(t[i].parent)},
                          {"side", str("L")}, {"label", str(t[i].label)}}));
    T.dump(cout, obj({{"nodes", raw(js)}}),
           {{"prefix", str(prefix)}, {"suggestions", arrS(hits)}});
}
