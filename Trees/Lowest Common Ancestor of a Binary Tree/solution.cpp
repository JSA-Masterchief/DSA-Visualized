// Lowest Common Ancestor of a Binary Tree
// https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/
//
// No BST ordering to exploit here. Recurse: a node reports back "I found
// one of them" if it is p or q, or if either subtree did. The first node
// where BOTH sides report success is the answer.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

//            3
//          /   \
//         5     1
//        / \   / \
//       6   2 0   8
//          / \
//         7   4
static const int N = 9;
static int val[N]    = {3, 5, 1, 6, 2, 0, 8, 7, 4};
static int parent[N] = {-1, 0, 0, 1, 1, 2, 2, 4, 4};
static const char* side[N] = {"", "L", "R", "L", "R", "L", "R", "L", "R"};
static int L[N], R[N];
static int p = 3, q = 8;   // node ids: values 6 and 4
static int answer = -1;

static void frame(int cur, const vector<int>& hits, const string& cls, const string& note) {
    T.add(obj({{"marks", marks({{"is-visited", hits},
                                {"is-queued", two(p, q)},
                                {cls, one(cur)}})},
               {"panels", obj({{"looking for", str(to_string(val[p]) + " and " + to_string(val[q]))},
                               {"answer", str(answer < 0 ? "not found yet" : to_string(val[answer]))}})},
               {"note", str(note)}}));
}

static vector<int> hits;

static int lca(int u) {
    if (u < 0) return -1;
    if (u == p || u == q) {
        hits.push_back(u);
        frame(u, hits, "is-found",
              "this is " + to_string(val[u]) + ", one of the two targets - report it upward");
        return u;
    }
    frame(u, hits, "is-current", "at " + to_string(val[u]) + " - search both subtrees");
    int a = lca(L[u]);
    int b = lca(R[u]);
    if (a >= 0 && b >= 0) {
        if (answer < 0) answer = u;
        frame(u, hits, "is-found",
              "one target came back from the left and one from the right - " +
              to_string(val[u]) + " is the lowest node that sees both");
        return u;
    }
    int up = (a >= 0) ? a : b;
    frame(u, hits, "is-queued",
          up >= 0 ? "only one target is below " + to_string(val[u]) + " - pass it further up"
                  : "neither target is below " + to_string(val[u]));
    return up;
}

int main() {
    for (int i = 0; i < N; ++i) { L[i] = -1; R[i] = -1; }
    for (int i = 1; i < N; ++i) {
        if (string(side[i]) == "L") L[parent[i]] = i; else R[parent[i]] = i;
    }

    frame(-1, hits, "is-current",
          "find the deepest node with " + to_string(val[p]) + " in one subtree and " +
          to_string(val[q]) + " in the other");
    lca(0);
    frame(answer, hits, "is-found",
          "lowest common ancestor of " + to_string(val[p]) + " and " + to_string(val[q]) +
          " is " + to_string(val[answer]));

    cerr << "answer: " << val[answer] << endl;
    vector<string> ns;
    for (int i = 0; i < N; ++i)
        ns.push_back(obj({{"id", num(i)}, {"label", str(to_string(val[i]))},
                          {"parent", num(parent[i])}, {"side", str(side[i])}}));
    T.dump(cout, obj({{"nodes", raw(ns)}}), {{"answer", num(val[answer])}});
    return 0;
}

/*
time:  O(n) - one pass
space: O(height)

notes to self:
a node that IS p returns immediately without searching below it. That is
correct even when q is a descendant of p: p is then the answer.
*/
