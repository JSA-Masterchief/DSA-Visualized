// Delete Node in a BST
// https://leetcode.com/problems/delete-node-in-a-bst/
//
// Three cases. A leaf just goes. A node with one child is replaced by that
// child. A node with two children is overwritten with its in-order
// successor - the smallest value in its right subtree - which is then
// deleted from there instead.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

//            5
//          /   \
//         3     6
//        / \     \
//       2   4     7
static const int N = 6;
static int val[N]    = {5, 3, 6, 2, 4, 7};
static int parent[N] = {-1, 0, 0, 1, 1, 2};
static string sideOf[N] = {"", "L", "R", "L", "R", "R"};
static int L[N], R[N];
static bool dead[N];

static void frame(int cur, const string& cls, const string& note, const string& phase) {
    vector<int> gone;
    for (int i = 0; i < N; ++i) if (dead[i]) gone.push_back(i);
    T.add(obj({{"marks", marks({{"is-dim", gone}, {cls, one(cur)}})},
               {"labels", obj({})},
               {"panels", obj({{"phase", str(phase)}})},
               {"note", str(note)}}));
}

int main() {
    for (int i = 0; i < N; ++i) { L[i] = -1; R[i] = -1; dead[i] = false; }
    for (int i = 1; i < N; ++i) {
        if (sideOf[i] == "L") L[parent[i]] = i; else R[parent[i]] = i;
    }

    int target = 3;
    frame(-1, "is-current", "delete the value " + to_string(target), "search");

    int cur = 0;
    while (cur >= 0 && val[cur] != target) {
        frame(cur, "is-current",
              to_string(target) + (target < val[cur] ? " < " : " > ") + to_string(val[cur]) +
              " - go " + (target < val[cur] ? "left" : "right"), "search");
        cur = (target < val[cur]) ? L[cur] : R[cur];
    }
    frame(cur, "is-found", "found " + to_string(val[cur]), "search");

    if (L[cur] < 0 && R[cur] < 0) {
        dead[cur] = true;
        frame(cur, "is-bad", "it is a leaf - just remove it", "case 1");
    } else if (L[cur] < 0 || R[cur] < 0) {
        int child = (L[cur] >= 0) ? L[cur] : R[cur];
        dead[cur] = true;
        frame(child, "is-found",
              "it has one child - " + to_string(val[child]) + " takes its place", "case 2");
    } else {
        frame(cur, "is-current",
              "it has two children - neither can simply move up, so find its in-order successor",
              "case 3");
        int succ = R[cur];
        frame(succ, "is-queued", "step right once, to " + to_string(val[succ]), "case 3");
        while (L[succ] >= 0) {
            succ = L[succ];
            frame(succ, "is-queued", "then left as far as possible - now at " + to_string(val[succ]),
                  "case 3");
        }
        frame(succ, "is-found",
              to_string(val[succ]) + " is the smallest value larger than " + to_string(val[cur]) +
              " - copy it up", "case 3");
        int moved = val[succ];
        val[cur] = moved;
        dead[succ] = true;
        frame(cur, "is-found",
              "the node now holds " + to_string(moved) +
              ", and the duplicate below is deleted instead - that one has at most one child",
              "case 3");
    }
    frame(-1, "is-current", "the ordering still holds: every left value is smaller, every right value larger",
          "done");

    cerr << "deleted " << target << endl;
    vector<string> ns;
    for (int i = 0; i < N; ++i)
        ns.push_back(obj({{"id", num(i)}, {"label", str(to_string(val[i]))},
                          {"parent", num(parent[i])}, {"side", str(sideOf[i])}}));
    T.dump(cout, obj({{"nodes", raw(ns)}}));
    return 0;
}

/*
time:  O(height)
space: O(1) iteratively

notes to self:
the successor is "right once, then left all the way" - not "the right child".
It always has no left child, which is why deleting it is the easy case.
*/
