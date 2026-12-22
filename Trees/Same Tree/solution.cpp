// Same Tree
// https://leetcode.com/problems/same-tree/
//
// Walk both trees in lockstep. Two trees are identical when both are empty,
// or both exist, hold the same value, and their left and right subtrees are
// identical. A structural mismatch is as fatal as a value mismatch.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

// Both trees are drawn in one picture: p is ids 0..4, q is ids 5..9.
//      1            1
//     / \          / \
//    2   3        2   3
//   /            /
//  4            4        (q's node 4 holds a different value)
static int val[10]    = {1, 2, 3, 4, 0,  1, 2, 3, 9, 0};
static int parent[10] = {-1, 0, 0, 1, -1,  -1, 5, 5, 6, -1};
static const char* side[10] = {"", "L", "R", "L", "",  "", "L", "R", "L", ""};
static int L[10], R[10];
static int compared = 0;
static bool same = true;

static void frame(int a, int b, const string& cls, const string& note) {
    vector<int> hot;
    if (a >= 0) hot.push_back(a);
    if (b >= 0) hot.push_back(b);
    T.add(obj({{"marks", marks({{cls, hot}})},
               {"panels", obj({{"pairs compared", num(compared)},
                               {"verdict", str(same ? "identical so far" : "different")}})},
               {"note", str(note)}}));
}

static bool rec(int a, int b) {
    ++compared;
    if (a < 0 && b < 0) {
        frame(a, b, "is-visited", "both sides are empty here - that matches");
        return true;
    }
    if (a < 0 || b < 0) {
        same = false;
        frame(a >= 0 ? a : b, -1, "is-bad",
              "one tree has a node here and the other does not - the shapes differ");
        return false;
    }
    if (val[a] != val[b]) {
        same = false;
        frame(a, b, "is-bad",
              to_string(val[a]) + " vs " + to_string(val[b]) + " - the values differ");
        return false;
    }
    frame(a, b, "is-current",
          "both hold " + to_string(val[a]) + " - now check their subtrees");
    if (!rec(L[a], L[b])) return false;
    if (!rec(R[a], R[b])) return false;
    frame(a, b, "is-visited", "the subtrees under " + to_string(val[a]) + " match too");
    return true;
}

int main() {
    for (int i = 0; i < 10; ++i) { L[i] = -1; R[i] = -1; }
    int live[] = {1, 2, 3, 6, 7, 8};
    for (int k = 0; k < 6; ++k) {
        int i = live[k];
        if (string(side[i]) == "L") L[parent[i]] = i; else R[parent[i]] = i;
    }

    frame(-1, -1, "is-current",
          "walk both trees together - same shape and same values, or they are not the same tree");
    bool ans = rec(0, 5);
    frame(-1, -1, ans ? "is-visited" : "is-bad",
          ans ? "every pair matched - the trees are identical"
              : "a pair disagreed - the trees are different");

    cerr << "answer: " << (ans ? "true" : "false") << endl;
    vector<string> ns;
    int ids[] = {0, 1, 2, 3, 5, 6, 7, 8};
    for (int k = 0; k < 8; ++k) {
        int i = ids[k];
        ns.push_back(obj({{"id", num(i)}, {"label", str(to_string(val[i]))},
                          {"parent", num(parent[i])}, {"side", str(side[i])}}));
    }
    T.dump(cout, obj({{"nodes", raw(ns)}}), {{"answer", boolean(ans)}});
    return 0;
}

/*
time:  O(min(m, n)) - the walk stops at the first disagreement
space: O(height) of recursion

notes to self:
the null checks come before the value check, or dereferencing a missing node
crashes on the very first mismatched shape.
*/
