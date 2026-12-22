// Range Maximum Query (segment tree)
// https://leetcode.com/problems/range-sum-query-mutable/
//
// The same tree shape as a sum tree, with max as the combining operation.
// That is the point: a segment tree works for any associative operation,
// and only the merge function changes.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static const int N = 8;
static int a[N] = {3, 7, 2, 9, 4, 1, 8, 5};
static int mx[4 * N];
static int loOf[4 * N], hiOf[4 * N];

struct NodeInfo { int id; int node; int parent; string side; };
static vector<NodeInfo> layout;
static map<int,int> idOf;

static void buildLayout(int node, int lo, int hi, int parent, const string& side) {
    int id = (int)layout.size();
    NodeInfo ni; ni.id = id; ni.node = node; ni.parent = parent; ni.side = side;
    layout.push_back(ni);
    idOf[node] = id;
    loOf[node] = lo; hiOf[node] = hi;
    if (lo == hi) return;
    int mid = (lo + hi) / 2;
    buildLayout(node * 2, lo, mid, id, "L");
    buildLayout(node * 2 + 1, mid + 1, hi, id, "R");
}

static void build(int node, int lo, int hi) {
    if (lo == hi) { mx[node] = a[lo]; return; }
    int mid = (lo + hi) / 2;
    build(node * 2, lo, mid);
    build(node * 2 + 1, mid + 1, hi);
    mx[node] = max(mx[node * 2], mx[node * 2 + 1]);
}

static vector<int> used;

static void frame(int cur, const string& cls, const string& note, const string& panel) {
    T.add(obj({{"marks", marks({{"is-found", used},
                                {cls, cur >= 0 ? one(idOf[cur]) : vector<int>()}})},
               {"panels", obj({{"status", str(panel)}})},
               {"note", str(note)}}));
}

static int queryMax(int node, int l, int r) {
    int lo = loOf[node], hi = hiOf[node];
    if (r < lo || hi < l) {
        frame(node, "is-dim",
              "[" + to_string(lo) + "," + to_string(hi) + "] does not overlap the query - skip it and everything under it",
              "skipping");
        return INT_MIN;
    }
    if (l <= lo && hi <= r) {
        used.push_back(idOf[node]);
        frame(node, "is-found",
              "[" + to_string(lo) + "," + to_string(hi) + "] lies entirely inside the query - take its max, " +
              to_string(mx[node]) + ", without descending",
              "covered");
        return mx[node];
    }
    frame(node, "is-current",
          "[" + to_string(lo) + "," + to_string(hi) + "] is only partly inside - split and ask both children",
          "descending");
    int a1 = queryMax(node * 2, l, r);
    int b1 = queryMax(node * 2 + 1, l, r);
    return max(a1, b1);
}

int main() {
    layout.clear();
    buildLayout(1, 0, N - 1, -1, "");
    build(1, 0, N - 1);

    frame(-1, "is-current",
          "array 3 7 2 9 4 1 8 5 - each node holds the maximum of its own range",
          "built");
    int l = 2, r = 6;
    int ans = queryMax(1, l, r);
    frame(-1, "is-current",
          "max over indices " + to_string(l) + ".." + to_string(r) + " = " + to_string(ans) +
          ", from " + to_string(used.size()) + " fully covered node(s)",
          "done");

    int brute = INT_MIN;
    for (int i = l; i <= r; ++i) brute = max(brute, a[i]);
    cerr << "answer: " << ans << " (brute force " << brute << ")" << endl;

    vector<string> ns;
    for (size_t i = 0; i < layout.size(); ++i) {
        int nd = layout[i].node;
        ns.push_back(obj({{"id", num(layout[i].id)},
                          {"label", str(to_string(mx[nd]))},
                          {"parent", num(layout[i].parent)},
                          {"side", str(layout[i].side)}}));
    }
    T.dump(cout, obj({{"nodes", raw(ns)}}), {{"answer", num(ans)}});
    return 0;
}

/*
time:  O(log n) per query - a range decomposes into at most 2*log n nodes
space: O(n)

notes to self:
the identity for max is INT_MIN, not 0. Returning 0 for a non-overlapping
node silently breaks any query over negative values.
*/
