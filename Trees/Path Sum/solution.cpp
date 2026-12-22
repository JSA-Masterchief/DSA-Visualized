// Path Sum
// https://leetcode.com/problems/path-sum/
//
// Subtract as you descend. At a leaf, the path works exactly when the
// remaining target equals that leaf's value - no running total has to be
// carried back up.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

//            5
//          /   \
//         4     8
//        /     / \
//      11     13  4
//     /  \         \
//    7    2         1
static const int N = 9;
static int val[N]    = {5, 4, 8, 11, 13, 4, 7, 2, 1};
static int parent[N] = {-1, 0, 0, 1, 2, 2, 3, 3, 5};
static const char* side[N] = {"", "L", "R", "L", "L", "R", "L", "R", "R"};
static int L[N], R[N];
static int target = 22;
static vector<int> path;
static bool found = false;

static void frame(int cur, int remain, const string& cls, const string& note) {
    string p;
    for (size_t i = 0; i < path.size(); ++i) p += (i ? "+" : "") + to_string(val[path[i]]);
    T.add(obj({{"marks", marks({{"is-visited", path}, {cls, one(cur)}})},
               {"panels", obj({{"target", num(target)},
                               {"remaining", num(remain)},
                               {"path", str(p.empty() ? "(empty)" : p)}})},
               {"note", str(note)}}));
}

static bool rec(int u, int remain) {
    if (u < 0) return false;
    path.push_back(u);
    int left = remain - val[u];
    bool leaf = (L[u] < 0 && R[u] < 0);
    if (leaf) {
        if (left == 0) {
            found = true;
            frame(u, left, "is-found",
                  "leaf " + to_string(val[u]) + " brings the remainder to exactly 0 - this path sums to " +
                  to_string(target));
            return true;
        }
        frame(u, left, "is-bad",
              "leaf " + to_string(val[u]) + " leaves " + to_string(left) +
              " - this path misses the target");
        path.pop_back();
        return false;
    }
    frame(u, left, "is-current",
          "subtract " + to_string(val[u]) + " - " + to_string(left) + " still to find below");
    if (rec(L[u], left)) return true;
    if (rec(R[u], left)) return true;
    frame(u, left, "is-queued",
          "nothing under " + to_string(val[u]) + " works - back up");
    path.pop_back();
    return false;
}

int main() {
    for (int i = 0; i < N; ++i) { L[i] = -1; R[i] = -1; }
    for (int i = 1; i < N; ++i) {
        if (string(side[i]) == "L") L[parent[i]] = i; else R[parent[i]] = i;
    }

    frame(-1, target, "is-current",
          "is there a root-to-leaf path summing to " + to_string(target) + "?");
    rec(0, target);
    frame(-1, 0, found ? "is-found" : "is-bad",
          found ? "yes - a path summing to " + to_string(target) + " exists"
                : "no root-to-leaf path reaches " + to_string(target));

    cerr << "answer: " << (found ? "true" : "false") << endl;
    vector<string> ns;
    for (int i = 0; i < N; ++i)
        ns.push_back(obj({{"id", num(i)}, {"label", str(to_string(val[i]))},
                          {"parent", num(parent[i])}, {"side", str(side[i])}}));
    T.dump(cout, obj({{"nodes", raw(ns)}}), {{"answer", boolean(found)}});
    return 0;
}

/*
time:  O(n) worst case
space: O(height)

notes to self:
the leaf test is "no children", not "remaining == 0 somewhere" - a partial
sum hitting the target mid-tree does not count.
*/
