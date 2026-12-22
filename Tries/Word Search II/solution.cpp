// Word Search II
// https://leetcode.com/problems/word-search-ii/
//
// Backtracking over the board guided by a trie of the words. The trie lets
// one walk test every word at once: the moment the current prefix leaves
// the trie, that whole branch of the board search is abandoned.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

struct TNode {
    int id;
    string label;
    int parent;
    int kid[26];
    bool word;
};
static vector<TNode> trie;
static vector<string> found;

static int newNode(const string& label, int parent) {
    TNode n;
    n.id = (int)trie.size(); n.label = label; n.parent = parent; n.word = false;
    for (int i = 0; i < 26; ++i) n.kid[i] = -1;
    trie.push_back(n);
    return n.id;
}

static const int R = 3, C = 3;
static char board[R][C] = {
    {'o', 'a', 'n'},
    {'e', 't', 'a'},
    {'i', 'h', 'k'}
};
static bool used[R][C];
static vector<int> onPath;

static void frame(int node, int r, int c, const string& prefix, const string& note) {
    T.add(obj({{"marks", marks({{"is-visited", onPath}, {"is-current", one(node)}})},
               {"panels", obj({{"prefix", str(prefix.empty() ? "(empty)" : prefix)},
                               {"cell", str(r < 0 ? string("-")
                                            : "(" + to_string(r) + "," + to_string(c) + ")")},
                               {"found", arrS(found)}})},
               {"note", str(note)}}));
}

static void dfs(int node, int r, int c, string prefix) {
    char ch = board[r][c];
    int nxt = trie[node].kid[ch - 'a'];
    if (nxt < 0) {
        frame(node, r, c, prefix,
              string("'") + ch + "' at (" + to_string(r) + "," + to_string(c) +
              ") leaves the trie - no word starts with \"" + prefix + ch +
              "\", so abandon this whole branch");
        return;
    }
    prefix += ch;
    onPath.push_back(nxt);
    used[r][c] = true;
    if (trie[nxt].word) {
        found.push_back(prefix);
        trie[nxt].word = false;   // do not report it twice
        frame(nxt, r, c, prefix, "\"" + prefix + "\" is a complete word - record it");
    } else {
        frame(nxt, r, c, prefix,
              string("'") + ch + "' extends the prefix to \"" + prefix + "\" - keep going");
    }
    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    for (int k = 0; k < 4; ++k) {
        int nr = r + dr[k], nc = c + dc[k];
        if (nr < 0 || nr >= R || nc < 0 || nc >= C) continue;
        if (used[nr][nc]) continue;
        dfs(nxt, nr, nc, prefix);
    }
    used[r][c] = false;
    onPath.pop_back();
    frame(node, r, c, prefix.substr(0, prefix.size() - 1),
          "done with \"" + prefix + "\" - release (" + to_string(r) + "," + to_string(c) +
          ") so other words may use it");
}

int main() {
    newNode("root", -1);
    vector<string> words;
    words.push_back("oath");
    words.push_back("oat");
    words.push_back("eat");
    words.push_back("tan");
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

    memset(used, 0, sizeof(used));
    frame(0, -1, -1, "", "the trie holds all four words at once, so one board walk tests them all");
    for (int r = 0; r < R; ++r)
        for (int c = 0; c < C; ++c)
            dfs(0, r, c, "");
    frame(0, -1, -1, "", to_string(found.size()) + " word(s) found on the board");

    cerr << "answer:";
    for (size_t i = 0; i < found.size(); ++i) cerr << " " << found[i];
    cerr << endl;
    vector<string> ns;
    for (size_t i = 0; i < trie.size(); ++i)
        ns.push_back(obj({{"id", num(trie[i].id)}, {"label", str(trie[i].label)},
                          {"parent", num(trie[i].parent)}}));
    T.dump(cout, obj({{"nodes", raw(ns)}}));
    return 0;
}

/*
time:  O(R*C*4^L) worst case, but the trie prunes nearly all of it
space: O(total characters in the word list)

notes to self:
clearing the word flag after a hit is what stops the same word being
reported from two different starting cells.
*/
