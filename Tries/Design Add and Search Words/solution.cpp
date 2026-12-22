// Design Add and Search Words Data Structure
// https://leetcode.com/problems/design-add-and-search-words-data-structure/
//
// A trie, except '.' matches any single letter. That turns the lookup from
// a walk into a small search: at a '.' every child has to be tried, and the
// first branch that reaches the end wins.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

struct TNode { int id; string label; int parent; int kid[26]; bool word; };
static vector<TNode> trie;
static vector<int> visited;
static string query;
static bool hit = false;

static int newNode(const string& label, int parent) {
    TNode n;
    n.id = (int)trie.size(); n.label = label; n.parent = parent; n.word = false;
    for (int i = 0; i < 26; ++i) n.kid[i] = -1;
    trie.push_back(n);
    return n.id;
}

static void frame(int cur, const string& note) {
    T.add(obj({{"marks", marks({{"is-visited", visited}, {"is-current", one(cur)}})},
               {"panels", obj({{"query", str(query)},
                               {"result", str(hit ? "found" : "searching")}})},
               {"note", str(note)}}));
}

static bool search(int u, size_t i) {
    if (i == query.size()) {
        if (trie[u].word) {
            hit = true;
            frame(u, "end of the query and this node is a complete word - match");
            return true;
        }
        frame(u, "end of the query, but this node is only a prefix - not a match");
        return false;
    }
    char c = query[i];
    if (c != '.') {
        int v = trie[u].kid[c - 'a'];
        if (v < 0) {
            frame(u, string("no child '") + c + "' here - this branch is dead");
            return false;
        }
        visited.push_back(v);
        frame(v, string("'") + c + "' matches exactly - descend");
        if (search(v, i + 1)) return true;
        visited.pop_back();
        return false;
    }
    frame(u, "'.' is a wildcard - every child has to be tried");
    for (int k = 0; k < 26; ++k) {
        int v = trie[u].kid[k];
        if (v < 0) continue;
        visited.push_back(v);
        frame(v, string("try '") + (char)('a' + k) + "' for the wildcard");
        if (search(v, i + 1)) return true;
        visited.pop_back();
        frame(u, string("'") + (char)('a' + k) + "' led nowhere - back up and try another");
    }
    return false;
}

int main() {
    newNode("*", -1);
    vector<string> words;
    words.push_back("bad"); words.push_back("dad");
    words.push_back("mad"); words.push_back("bat");
    for (size_t w = 0; w < words.size(); ++w) {
        int cur = 0;
        for (size_t i = 0; i < words[w].size(); ++i) {
            int c = words[w][i] - 'a';
            if (trie[cur].kid[c] < 0) {
                int id = newNode(string(1, words[w][i]), cur);
                trie[cur].kid[c] = id;
            }
            cur = trie[cur].kid[c];
        }
        trie[cur].word = true;
    }

    query = "pad";
    frame(0, "added bad, dad, mad, bat - now search \"" + query + "\"");
    search(0, 0);
    frame(0, hit ? "\"" + query + "\" is present" : "\"" + query + "\" is not in the structure");

    visited.clear(); hit = false;
    query = ".ad";
    frame(0, "now search \"" + query + "\" - the dot matches any one letter");
    search(0, 0);
    frame(0, hit ? "\"" + query + "\" matched" : "\"" + query + "\" matched nothing");

    cerr << "search(.ad) = " << (hit ? "true" : "false") << endl;
    vector<string> ns;
    for (size_t i = 0; i < trie.size(); ++i)
        ns.push_back(obj({{"id", num(trie[i].id)},
                          {"label", str(trie[i].label + (trie[i].word ? "." : ""))},
                          {"parent", num(trie[i].parent)}}));
    T.dump(cout, obj({{"nodes", raw(ns)}}));
    return 0;
}

/*
time:  O(L) for a plain word, O(26^d * L) worst case with d wildcards
space: O(total characters)

notes to self:
only '.' branches; a literal letter still takes exactly one child, so a
query with no dots costs the same as an ordinary trie lookup.
*/
