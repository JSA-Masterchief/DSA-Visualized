// Range Sum of BST
// https://leetcode.com/problems/range-sum-of-bst/
//
// The ordering lets whole subtrees be skipped: if a node's value is below
// the range, nothing in its left subtree can be in range either, and the
// mirror holds on the right. That pruning is the entire point.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

//            10
//          /    \
//         5      15
//        / \    /  \
//       3   7  13   18
//      /
//     1
static const int N = 7;
static int val[N]    = {10, 5, 15, 3, 7, 13, 18};
static int parent[N] = {-1, 0, 0, 1, 1, 2, 2};
static const char* side[N] = {"", "L", "R", "L", "R", "L", "R"};
static int L[N], R[N];
static int lo = 6, hi = 15;
static long long total = 0;
static vector<int> counted, skipped;

static void frame(int cur, const string& cls, const string& note) {
    T.add(obj({{"marks", marks({{"is-found", counted}, {"is-dim", skipped},
                                {cls, one(cur)}})},
               {"panels", obj({{"range", str("[" + to_string(lo) + ", " + to_string(hi) + "]")},
                               {"sum", num(total)},
                               {"subtrees skipped", num((int)skipped.size())}})},
               {"note", str(note)}}));
}

static void collectSkipped(int u) {
    if (u < 0) return;
    skipped.push_back(u);
    collectSkipped(L[u]);
    collectSkipped(R[u]);
}

static void walk(int u) {
    if (u < 0) return;
    if (val[u] < lo) {
        frame(u, "is-bad",
              to_string(val[u]) + " is below " + to_string(lo) +
              " - everything in its LEFT subtree is smaller still, so skip that whole side");
        collectSkipped(L[u]);
        walk(R[u]);
        return;
    }
    if (val[u] > hi) {
        frame(u, "is-bad",
              to_string(val[u]) + " is above " + to_string(hi) +
              " - everything in its RIGHT subtree is larger still, so skip that whole side");
        collectSkipped(R[u]);
        walk(L[u]);
        return;
    }
    total += val[u];
    counted.push_back(u);
    frame(u, "is-found",
          to_string(val[u]) + " is inside the range - add it, sum is now " + to_string(total));
    walk(L[u]);
    walk(R[u]);
}

int main() {
    for (int i = 0; i < N; ++i) { L[i] = -1; R[i] = -1; }
    for (int i = 1; i < N; ++i) {
        if (string(side[i]) == "L") L[parent[i]] = i; else R[parent[i]] = i;
    }

    frame(-1, "is-current",
          "sum the values in [" + to_string(lo) + ", " + to_string(hi) +
          "] - the BST ordering lets whole subtrees be discarded unread");
    walk(0);
    frame(-1, "is-current",
          "sum = " + to_string(total) + ", with " + to_string(skipped.size()) +
          " node(s) never visited");

    cerr << "answer: " << total << endl;
    vector<string> ns;
    for (int i = 0; i < N; ++i)
        ns.push_back(obj({{"id", num(i)}, {"label", str(to_string(val[i]))},
                          {"parent", num(parent[i])}, {"side", str(side[i])}}));
    T.dump(cout, obj({{"nodes", raw(ns)}}), {{"answer", num(total)}});
    return 0;
}

/*
time:  O(nodes actually visited), O(n) worst case
space: O(height)

notes to self:
a node outside the range is not a dead end - only ONE of its subtrees can be
discarded, and the other still has to be searched.
*/
