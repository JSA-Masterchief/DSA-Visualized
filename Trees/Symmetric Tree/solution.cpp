// Symmetric Tree
// https://leetcode.com/problems/symmetric-tree/
//
// Not "is the tree equal to itself" - compare the left subtree against the
// right one as MIRRORS: left's left against right's right, and left's right
// against right's left.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

//          1
//        /   \
//       2     2
//      / \   / \
//     3   4 4   3
static const int N = 7;
static int val[N]    = {1, 2, 2, 3, 4, 4, 3};
static int parent[N] = {-1, 0, 0, 1, 1, 2, 2};
static const char* side[N] = {"", "L", "R", "L", "R", "L", "R"};
static int L[N], R[N];
static int checks = 0;
static bool sym = true;

static void frame(int a, int b, const string& cls, const string& note) {
    vector<int> hot;
    if (a >= 0) hot.push_back(a);
    if (b >= 0) hot.push_back(b);
    T.add(obj({{"marks", marks({{cls, hot}})},
               {"panels", obj({{"mirror checks", num(checks)},
                               {"verdict", str(sym ? "symmetric so far" : "not symmetric")}})},
               {"note", str(note)}}));
}

static bool mirror(int a, int b) {
    ++checks;
    if (a < 0 && b < 0) {
        frame(a, b, "is-visited", "both sides are empty - still mirrored");
        return true;
    }
    if (a < 0 || b < 0) {
        sym = false;
        frame(a >= 0 ? a : b, -1, "is-bad", "one side has a node and the mirror side does not");
        return false;
    }
    if (val[a] != val[b]) {
        sym = false;
        frame(a, b, "is-bad", to_string(val[a]) + " does not mirror " + to_string(val[b]));
        return false;
    }
    frame(a, b, "is-current",
          to_string(val[a]) + " mirrors " + to_string(val[b]) +
          " - now cross the children over");
    if (!mirror(L[a], R[b])) return false;
    if (!mirror(R[a], L[b])) return false;
    frame(a, b, "is-visited",
          "everything under " + to_string(val[a]) + " and " + to_string(val[b]) + " mirrors too");
    return true;
}

int main() {
    for (int i = 0; i < N; ++i) { L[i] = -1; R[i] = -1; }
    for (int i = 1; i < N; ++i) {
        if (string(side[i]) == "L") L[parent[i]] = i; else R[parent[i]] = i;
    }

    frame(0, 0, "is-current",
          "compare the two halves as mirrors: left-left against right-right, left-right against right-left");
    bool ans = mirror(L[0], R[0]);
    frame(-1, -1, ans ? "is-visited" : "is-bad",
          ans ? "every mirrored pair matched - the tree is symmetric"
              : "a mirrored pair disagreed - not symmetric");

    cerr << "answer: " << (ans ? "true" : "false") << endl;
    vector<string> ns;
    for (int i = 0; i < N; ++i)
        ns.push_back(obj({{"id", num(i)}, {"label", str(to_string(val[i]))},
                          {"parent", num(parent[i])}, {"side", str(side[i])}}));
    T.dump(cout, obj({{"nodes", raw(ns)}}), {{"answer", boolean(ans)}});
    return 0;
}

/*
time:  O(n)
space: O(height)

notes to self:
the crossed recursion - (L.left, R.right) and (L.right, R.left) - is the
whole problem. Comparing (L.left, R.left) tests equality, not symmetry.
*/
