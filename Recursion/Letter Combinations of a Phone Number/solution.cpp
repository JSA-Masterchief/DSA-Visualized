// Letter Combinations of a Phone Number
// https://leetcode.com/problems/letter-combinations-of-a-phone-number/
//
// One level of recursion per digit. At each level, try every letter that
// digit can produce and recurse; the leaves of the recursion tree are
// exactly the answers.
//
// The whole tree is laid out up front so the renderer never has to move a
// node mid-animation. The frames only say which node is current and which
// ones are on the path from the root - the recursion itself walks the same
// node ids it was given.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static const char* MAP[10] = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};
static string digits = "23";

struct Node {
    int id;
    string label;
    int parent;
    vector<int> kids;
};
static vector<Node> nodes;
static vector<int> path;
static vector<string> results;

static void frame(int cur, const string& built, const string& note) {
    T.add(obj({{"marks", marks({{"is-visited", path}, {"is-current", one(cur)}})},
               {"panels", obj({{"building", str(built.empty() ? "(empty)" : built)},
                               {"results", arrS(results)}})},
               {"note", str(note)}}));
}

static void rec(int u, int depth, const string& built) {
    if (depth == (int)digits.size()) {
        results.push_back(built);
        frame(u, built,
              "all " + to_string(digits.size()) + " digits used - \"" + built +
              "\" is a complete combination");
        return;
    }
    const vector<int>& ch = nodes[u].kids;
    for (size_t k = 0; k < ch.size(); ++k) {
        int c = ch[k];
        path.push_back(c);
        frame(c, built + nodes[c].label,
              string("digit '") + digits[depth] + "' can be '" + nodes[c].label +
              "' - go one level deeper");
        rec(c, depth + 1, built + nodes[c].label);
        path.pop_back();
        frame(u, built,
              "done with '" + nodes[c].label + "' - back up and try the next letter");
    }
}

int main() {
    // Build the complete tree first: one level per digit.
    Node root;
    root.id = 0; root.label = "*"; root.parent = -1;
    nodes.push_back(root);
    vector<int> level;
    level.push_back(0);
    for (size_t d = 0; d < digits.size(); ++d) {
        vector<int> nextLevel;
        const char* letters = MAP[digits[d] - '0'];
        for (size_t k = 0; k < level.size(); ++k) {
            for (const char* p = letters; *p; ++p) {
                Node nd;
                nd.id = (int)nodes.size();
                nd.label = string(1, *p);
                nd.parent = level[k];
                nodes.push_back(nd);
                nodes[level[k]].kids.push_back(nd.id);
                nextLevel.push_back(nd.id);
            }
        }
        level = nextLevel;
    }

    frame(0, "", "two digits with three letters each - the recursion tree has 9 leaves");
    rec(0, 0, "");
    frame(0, "", to_string(results.size()) + " combinations, one per leaf of the tree");

    cerr << "answer: " << results.size() << " combinations:";
    for (size_t i = 0; i < results.size(); ++i) cerr << " " << results[i];
    cerr << endl;

    vector<string> ns;
    for (size_t i = 0; i < nodes.size(); ++i)
        ns.push_back(obj({{"id", num(nodes[i].id)},
                          {"label", str(nodes[i].label)},
                          {"parent", num(nodes[i].parent)}}));
    T.dump(cout, obj({{"nodes", raw(ns)}}));
    return 0;
}

/*
time:  O(4^n * n) - at most four letters per digit, and each leaf builds a
       string of length n
space: O(n) of recursion depth, plus the output

notes to self:
7 and 9 have four letters, not three. An empty input returns an empty list,
not a list containing the empty string.
*/
