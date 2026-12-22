// Insert into a Binary Search Tree
// https://leetcode.com/problems/insert-into-a-binary-search-tree/
//
// Walk down comparing, and hang the new node off the first missing child
// slot. Nothing is rearranged - the BST property alone decides where the
// value belongs.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

//          8
//        /   \
//       3     10
//      / \      \
//     1   6      14
//        /
//       4
static const int MAXN = 12;
static int val[MAXN], parent[MAXN], L[MAXN], R[MAXN];
static string sideOf[MAXN];
static int count_ = 0;

static int addNode(int v, int par, const char* sd) {
    int id = count_++;
    val[id] = v; parent[id] = par; sideOf[id] = sd; L[id] = -1; R[id] = -1;
    return id;
}

static void frame(int cur, const vector<int>& trail, const string& cls, const string& note,
                  const string& inserted) {
    T.add(obj({{"marks", marks({{"is-visited", trail}, {cls, one(cur)}})},
               {"panels", obj({{"inserting", str(inserted)},
                               {"comparisons", num((int)trail.size())}})},
               {"note", str(note)}}));
}

int main() {
    int n8  = addNode(8,  -1, "");
    int n3  = addNode(3,  n8, "L");  L[n8] = n3;
    int n10 = addNode(10, n8, "R");  R[n8] = n10;
    int n1  = addNode(1,  n3, "L");  L[n3] = n1;
    int n6  = addNode(6,  n3, "R");  R[n3] = n6;
    int n14 = addNode(14, n10, "R"); R[n10] = n14;
    int n4  = addNode(4,  n6, "L");  L[n6] = n4;
    (void)n1; (void)n14; (void)n4;

    int target = 5;
    // The new node is placed in the layout up front so the picture does not
    // reflow at the moment of insertion.
    int fresh = addNode(target, n4, "R");
    R[n4] = -1;   // not linked yet; the walk below attaches it

    vector<int> trail;
    frame(-1, trail, "is-current",
          "insert " + to_string(target) + " - walk down, going left when smaller and right when larger",
          to_string(target));

    int cur = n8;
    while (true) {
        trail.push_back(cur);
        if (target < val[cur]) {
            if (L[cur] < 0) {
                L[cur] = fresh;
                parent[fresh] = cur; sideOf[fresh] = "L";
                frame(cur, trail, "is-found",
                      to_string(target) + " < " + to_string(val[cur]) +
                      " and there is no left child - hang it here", to_string(target));
                break;
            }
            frame(cur, trail, "is-current",
                  to_string(target) + " < " + to_string(val[cur]) + " - go left",
                  to_string(target));
            cur = L[cur];
        } else {
            if (R[cur] < 0) {
                R[cur] = fresh;
                parent[fresh] = cur; sideOf[fresh] = "R";
                frame(cur, trail, "is-found",
                      to_string(target) + " > " + to_string(val[cur]) +
                      " and there is no right child - hang it here", to_string(target));
                break;
            }
            frame(cur, trail, "is-current",
                  to_string(target) + " > " + to_string(val[cur]) + " - go right",
                  to_string(target));
            cur = R[cur];
        }
    }
    trail.push_back(fresh);
    frame(fresh, trail, "is-found",
          to_string(target) + " is in place after " + to_string(trail.size() - 1) +
          " comparison(s); the ordering still holds everywhere", to_string(target));

    cerr << "inserted " << target << " under " << val[parent[fresh]] << endl;
    vector<string> ns;
    for (int i = 0; i < count_; ++i)
        ns.push_back(obj({{"id", num(i)}, {"label", str(to_string(val[i]))},
                          {"parent", num(parent[i])}, {"side", str(sideOf[i])}}));
    T.dump(cout, obj({{"nodes", raw(ns)}}));
    return 0;
}

/*
time:  O(height) - O(log n) balanced, O(n) in a degenerate chain
space: O(1) iteratively

notes to self:
no rebalancing happens here. Inserting a sorted sequence into a plain BST
produces a linked list, which is exactly why AVL and red-black trees exist.
*/
