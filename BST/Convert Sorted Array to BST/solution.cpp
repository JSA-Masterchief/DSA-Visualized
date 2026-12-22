// Convert Sorted Array to Binary Search Tree
// https://leetcode.com/problems/convert-sorted-array-to-binary-search-tree/
//
// Take the middle element as the root; everything left of it becomes the
// left subtree and everything right becomes the right. Splitting in the
// middle is what makes the result height-balanced.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static vector<int> a;

struct Node { int id; int v; int parent; string side; };
static vector<Node> nodes;
static vector<int> built;

static void frame(int lo, int hi, int cur, const string& note) {
    T.add(obj({{"marks", marks({{"is-visited", built}, {"is-current", one(cur)}})},
               {"panels", obj({{"range", str(lo > hi ? string("empty")
                                             : to_string(lo) + ".." + to_string(hi))},
                               {"nodes placed", num((int)built.size())}})},
               {"note", str(note)}}));
}

static int build(int lo, int hi, int parent, const string& side) {
    if (lo > hi) {
        frame(lo, hi, parent, "the range is empty - nothing to attach on this side");
        return -1;
    }
    int mid = lo + (hi - lo) / 2;
    Node nd;
    nd.id = (int)nodes.size(); nd.v = a[mid]; nd.parent = parent; nd.side = side;
    nodes.push_back(nd);
    built.push_back(nd.id);
    frame(lo, hi, nd.id,
          "range " + to_string(lo) + ".." + to_string(hi) + ": the middle value " +
          to_string(a[mid]) + " becomes this subtree's root");
    build(lo, mid - 1, nd.id, "L");
    build(mid + 1, hi, nd.id, "R");
    frame(lo, hi, nd.id, "both sides of " + to_string(a[mid]) + " are built");
    return nd.id;
}

int main() {
    int input[] = {-10, -3, 0, 5, 9, 12, 20};
    for (int i = 0; i < 7; ++i) a.push_back(input[i]);

    frame(0, (int)a.size() - 1, -1,
          "the array is sorted, so the middle element has exactly half the values on each side");
    build(0, (int)a.size() - 1, -1, "");
    frame(0, (int)a.size() - 1, -1,
          to_string(nodes.size()) + " nodes, height " +
          to_string((int)ceil(log2((double)a.size() + 1))) + " - balanced by construction");

    cerr << "built " << nodes.size() << " nodes" << endl;
    vector<string> ns;
    for (size_t i = 0; i < nodes.size(); ++i)
        ns.push_back(obj({{"id", num(nodes[i].id)}, {"label", str(to_string(nodes[i].v))},
                          {"parent", num(nodes[i].parent)}, {"side", str(nodes[i].side)}}));
    T.dump(cout, obj({{"nodes", raw(ns)}}));
    return 0;
}

/*
time:  O(n) - each element becomes exactly one node
space: O(log n) of recursion

notes to self:
any middle choice works; taking lo + (hi-lo)/2 consistently just makes the
output deterministic, which is what lets this trace be checked against the
C++.
*/
