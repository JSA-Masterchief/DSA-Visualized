// Construct Binary Tree from Preorder and Inorder Traversal
// https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/
//
// Preorder hands you the root first; inorder tells you how many nodes sit
// to its left. That split is enough to recurse: the next preorder values
// build the left subtree, then the right.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static vector<int> pre, ino;
static map<int,int> posIn;

struct Node { int id; int v; int parent; string side; };
static vector<Node> nodes;
static vector<int> built;
static int preIdx = 0;

static void frame(int cur, int lo, int hi, const string& note) {
    T.add(obj({{"marks", marks({{"is-visited", built}, {"is-current", one(cur)}})},
               {"panels", obj({{"inorder range", str(lo > hi ? string("empty")
                                                     : to_string(lo) + ".." + to_string(hi))},
                               {"next preorder", str(preIdx < (int)pre.size()
                                                     ? to_string(pre[preIdx]) : string("-"))},
                               {"nodes built", num((int)built.size())}})},
               {"note", str(note)}}));
}

static int build(int lo, int hi, int parent, const string& side) {
    if (lo > hi) {
        frame(parent, lo, hi, "the inorder range is empty - no child on this side");
        return -1;
    }
    // Both guards state the invariant rather than trusting it. Inconsistent
    // input used to walk off the end of `pre` and build nodes out of
    // whatever memory followed it.
    assert(preIdx < (int)pre.size());
    int v = pre[preIdx++];
    assert(posIn.count(v));
    int mid = posIn[v];
    assert(mid >= lo && mid <= hi);
    Node nd;
    nd.id = (int)nodes.size(); nd.v = v; nd.parent = parent; nd.side = side;
    nodes.push_back(nd);
    built.push_back(nd.id);
    frame(nd.id, lo, hi,
          "preorder says " + to_string(v) + " is this subtree's root; inorder puts it at index " +
          to_string(mid) + ", so " + to_string(mid - lo) + " node(s) go left and " +
          to_string(hi - mid) + " go right");
    build(lo, mid - 1, nd.id, "L");
    build(mid + 1, hi, nd.id, "R");
    frame(nd.id, lo, hi, "both subtrees of " + to_string(v) + " are finished");
    return nd.id;
}

int main() {
    // Both sequences describe this one tree:
    //        3
    //      /       //     9     20
    //    / \    /     //   1   2  15  7
    // They have to agree - two sequences that describe no common tree send
    // the recursion past the end of the preorder array.
    int p[]  = {3, 9, 1, 2, 20, 15, 7};
    int i2[] = {1, 9, 2, 3, 15, 20, 7};
    for (int i = 0; i < 7; ++i) { pre.push_back(p[i]); ino.push_back(i2[i]); }
    for (int i = 0; i < 7; ++i) posIn[ino[i]] = i;

    frame(-1, 0, 6,
          "preorder 3 9 1 2 20 15 7, inorder 1 9 2 3 15 20 7 - together they pin down one tree");
    build(0, (int)ino.size() - 1, -1, "");
    frame(-1, 0, 6, to_string(nodes.size()) + " nodes placed, each from one preorder value");
    assert(nodes.size() == pre.size());

    cerr << "built " << nodes.size() << " nodes" << endl;
    vector<string> ns;
    for (size_t i = 0; i < nodes.size(); ++i)
        ns.push_back(obj({{"id", num(nodes[i].id)}, {"label", str(to_string(nodes[i].v))},
                          {"parent", num(nodes[i].parent)}, {"side", str(nodes[i].side)}}));
    T.dump(cout, obj({{"nodes", raw(ns)}}));
    return 0;
}

/*
time:  O(n) with the inorder index map; O(n^2) if the split point is searched
space: O(n)

notes to self:
the preorder cursor is shared across the whole recursion and only ever moves
forward - that is what makes "root first, then all of the left, then all of
the right" line up without passing ranges for it too.
*/
