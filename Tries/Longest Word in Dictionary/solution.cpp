// Longest Word in Dictionary
// https://leetcode.com/problems/longest-word-in-dictionary/
//
// A word only qualifies if every one of its prefixes is also a word. In a
// trie that is exactly "a path from the root where every node is marked as
// a word", so a DFS that refuses to pass an unmarked node answers it.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

struct TNode {
    int id; string label; int parent;
    int kid[26];
    bool word;
};
static vector<TNode> trie;
static vector<int> path;
static string best;

static int newNode(const string& label, int parent) {
    TNode n;
    n.id = (int)trie.size(); n.label = label; n.parent = parent; n.word = false;
    for (int i = 0; i < 26; ++i) n.kid[i] = -1;
    trie.push_back(n);
    return n.id;
}

static void frame(int cur, const string& built, const string& note) {
    T.add(obj({{"marks", marks({{"is-visited", path}, {"is-current", one(cur)}})},
               {"panels", obj({{"word so far", str(built.empty() ? "(root)" : built)},
                               {"best", str(best.empty() ? "(none)" : best)}})},
               {"note", str(note)}}));
}

static void dfs(int u, string built) {
    for (int c = 0; c < 26; ++c) {
        int v = trie[u].kid[c];
        if (v < 0) continue;
        string next = built + string(1, (char)('a' + c));
        if (!trie[v].word) {
            frame(v, built,
                  "\"" + next + "\" is a prefix in the trie but not a word itself - stop here, " +
                  "nothing below it can qualify");
            continue;
        }
        path.push_back(v);
        bool better = (next.size() > best.size()) ||
                      (next.size() == best.size() && next < best);
        if (better) {
            best = next;
            frame(v, next, "\"" + next + "\" is a word and every prefix of it is too - new best");
        } else {
            frame(v, next, "\"" + next + "\" qualifies but is not better than \"" + best + "\"");
        }
        dfs(v, next);
        path.pop_back();
    }
}

int main() {
    newNode("*", -1);
    vector<string> words;
    words.push_back("w"); words.push_back("wo"); words.push_back("wor");
    words.push_back("worl"); words.push_back("world");
    words.push_back("a"); words.push_back("ap"); words.push_back("appl");
    words.push_back("banana");
    for (size_t w = 0; w < words.size(); ++w) {
        int cur = 0;
        for (size_t i = 0; i < words[w].size(); ++i) {
            int c = words[w][i] - 'a';
            if (trie[cur].kid[c] < 0) {
                // newNode push_backs into `trie`, which can reallocate. Taking
                // the address of trie[cur].kid[c] before that call leaves a
                // dangling write - so the id is captured first.
                int id = newNode(string(1, words[w][i]), cur);
                trie[cur].kid[c] = id;
            }
            cur = trie[cur].kid[c];
        }
        trie[cur].word = true;
    }

    frame(0, "", "walk down, but only through nodes that are themselves complete words");
    dfs(0, "");
    frame(0, "", "longest word buildable one letter at a time: \"" + best + "\"");

    cerr << "answer: " << best << endl;
    vector<string> ns;
    for (size_t i = 0; i < trie.size(); ++i)
        ns.push_back(obj({{"id", num(trie[i].id)},
                          {"label", str(trie[i].label + (trie[i].word ? "." : ""))},
                          {"parent", num(trie[i].parent)}}));
    T.dump(cout, obj({{"nodes", raw(ns)}}), {{"answer", str(best)}});
    return 0;
}

/*
time:  O(total characters)
space: O(total characters)

notes to self:
ties go to the lexicographically smaller word, which is why the comparison
is on length first and then on the string.
*/
