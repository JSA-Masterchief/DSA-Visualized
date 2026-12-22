// Binary Tree Paths
// https://leetcode.com/problems/binary-tree-paths/
//
// Carry the path down the recursion and record it at every leaf. The
// undo after the recursive call is what keeps the sibling's path from
// inheriting this branch's nodes.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

// A small binary tree:        1
//                           /   \
//                          2     3
//                           \   / \
//                            5 6   7
static const int N = 7;
static int val[N]    = {1, 2, 3, 5, 6, 7, 0};
static int parent[N] = {-1, 0, 0, 1, 2, 2, -1};
static const char* side[N] = {"", "L", "R", "R", "L", "R", ""};
static int leftOf[N], rightOf[N];

static vector<int> path;
static vector<string> results;

static void frame(int cur, const string& note) {
    string p;
    for (size_t i = 0; i < path.size(); ++i)
        p += (i ? "->" : "") + to_string(val[path[i]]);
    T.add(obj({{"marks", marks({{"is-visited", path}, {"is-current", one(cur)}})},
               {"panels", obj({{"current path", str(p.empty() ? "(empty)" : p)},
                               {"paths found", arrS(results)}})},
               {"note", str(note)}}));
}

static void dfs(int u) {
    if (u < 0) return;
    path.push_back(u);
    bool leaf = (leftOf[u] < 0 && rightOf[u] < 0);
    if (leaf) {
        string p;
        for (size_t i = 0; i < path.size(); ++i) p += (i ? "->" : "") + to_string(val[path[i]]);
        results.push_back(p);
        frame(u, to_string(val[u]) + " is a leaf - record the path " + p);
    } else {
        frame(u, "at " + to_string(val[u]) + " - not a leaf, keep descending");
        if (leftOf[u] >= 0) {
            dfs(leftOf[u]);
            frame(u, "back at " + to_string(val[u]) + " - the left subtree is finished");
        }
        if (rightOf[u] >= 0) {
            dfs(rightOf[u]);
            frame(u, "back at " + to_string(val[u]) + " - the right subtree is finished");
        }
    }
    path.pop_back();
}

int main() {
    for (int i = 0; i < N; ++i) { leftOf[i] = -1; rightOf[i] = -1; }
    for (int i = 1; i < 6; ++i) {
        if (string(side[i]) == "L") leftOf[parent[i]] = i;
        else rightOf[parent[i]] = i;
    }

    frame(-1, "collect the root-to-leaf paths; the path is carried down and undone on the way back up");
    dfs(0);
    frame(-1, to_string(results.size()) + " root-to-leaf paths");

    cerr << "answer: " << results.size() << " paths" << endl;
    vector<string> ns;
    for (int i = 0; i < 6; ++i)
        ns.push_back(obj({{"id", num(i)}, {"label", str(to_string(val[i]))},
                          {"parent", num(parent[i])}, {"side", str(side[i])}}));
    T.dump(cout, obj({{"nodes", raw(ns)}}));
    return 0;
}

/*
time:  O(n * height) - each of the n nodes appears in the strings it is on
space: O(height) of recursion, plus the output

notes to self:
path.pop_back() after the recursion is the whole trick; without it the right
subtree's paths start with the left subtree's nodes.
*/
