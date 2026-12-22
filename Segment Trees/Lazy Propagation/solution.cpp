// Segment Tree with Lazy Propagation (range add, range sum)
// https://leetcode.com/problems/range-sum-query-mutable/
//
// Adding a value to a whole range would be O(n) if every leaf were touched.
// Instead a node that is fully covered records a pending "+v for everyone
// below me" and stops; the debt is only pushed down when some later query
// actually needs to look inside.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static const int N = 8;
static long long sum[4 * N], lazy[4 * N];
static int loOf[4 * N], hiOf[4 * N];
static int a[N] = {3, 1, 4, 1, 5, 9, 2, 6};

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
    lazy[node] = 0;
    if (lo == hi) { sum[node] = a[lo]; return; }
    int mid = (lo + hi) / 2;
    build(node * 2, lo, mid);
    build(node * 2 + 1, mid + 1, hi);
    sum[node] = sum[node * 2] + sum[node * 2 + 1];
}

static void frame(int cur, const string& cls, const string& note) {
    vector<string> labels;
    for (size_t i = 0; i < layout.size(); ++i) {
        int nd = layout[i].node;
        string s = to_string(sum[nd]);
        if (lazy[nd]) s += "+" + to_string(lazy[nd]);
        labels.push_back(s);
    }
    vector<string> lab;
    for (size_t i = 0; i < layout.size(); ++i) lab.push_back(labels[i]);
    T.add(obj({{"marks", marks({{cls, cur >= 0 ? one(idOf[cur]) : vector<int>()}})},
               {"labels", arrS(lab)},
               {"panels", obj({{"array", str("3 1 4 1 5 9 2 6")}})},
               {"note", str(note)}}));
}

static void push(int node) {
    if (!lazy[node] || loOf[node] == hiOf[node]) return;
    for (int k = 0; k < 2; ++k) {
        int c = node * 2 + k;
        lazy[c] += lazy[node];
        sum[c] += lazy[node] * (hiOf[c] - loOf[c] + 1);
    }
    frame(node, "is-queued",
          "push the pending +" + to_string(lazy[node]) + " from this node down to its two children");
    lazy[node] = 0;
}

static void rangeAdd(int node, int l, int r, long long v) {
    int lo = loOf[node], hi = hiOf[node];
    if (r < lo || hi < l) {
        frame(node, "is-dim",
              "range [" + to_string(lo) + "," + to_string(hi) + "] is outside the update - skip");
        return;
    }
    if (l <= lo && hi <= r) {
        sum[node] += v * (hi - lo + 1);
        lazy[node] += v;
        frame(node, "is-found",
              "[" + to_string(lo) + "," + to_string(hi) +
              "] is entirely inside the update - add " + to_string(v * (hi - lo + 1)) +
              " to its sum and park a +" + to_string(v) + " debt here instead of descending");
        return;
    }
    frame(node, "is-current",
          "[" + to_string(lo) + "," + to_string(hi) + "] is only partly covered - must descend");
    push(node);
    rangeAdd(node * 2, l, r, v);
    rangeAdd(node * 2 + 1, l, r, v);
    sum[node] = sum[node * 2] + sum[node * 2 + 1];
    frame(node, "is-visited",
          "recompute this node from its children: " + to_string(sum[node]));
}

static long long rangeSum(int node, int l, int r) {
    int lo = loOf[node], hi = hiOf[node];
    if (r < lo || hi < l) return 0;
    if (l <= lo && hi <= r) {
        frame(node, "is-found",
              "[" + to_string(lo) + "," + to_string(hi) + "] is fully inside the query - take its sum " +
              to_string(sum[node]));
        return sum[node];
    }
    push(node);
    long long res = rangeSum(node * 2, l, r) + rangeSum(node * 2 + 1, l, r);
    return res;
}

int main() {
    layout.clear();
    buildLayout(1, 0, N - 1, -1, "");
    build(1, 0, N - 1);

    frame(-1, "is-current",
          "each node shows its range sum, and a +d suffix is a debt not yet pushed to its children");
    rangeAdd(1, 2, 6, 10);
    frame(-1, "is-current",
          "added 10 to indices 2..6 by touching a handful of nodes, not five leaves");
    long long q = rangeSum(1, 4, 7);
    frame(-1, "is-current", "sum of 4..7 = " + to_string(q));

    cerr << "sum(4..7) = " << q << endl;
    vector<string> ns;
    for (size_t i = 0; i < layout.size(); ++i) {
        int nd = layout[i].node;
        ns.push_back(obj({{"id", num(layout[i].id)},
                          {"label", str(to_string(sum[nd]))},
                          {"parent", num(layout[i].parent)},
                          {"side", str(layout[i].side)}}));
    }
    T.dump(cout, obj({{"nodes", raw(ns)}}), {{"answer", num(q)}});
    return 0;
}

/*
time:  O(log n) per range update and per range query
space: O(n)

notes to self:
a node's own sum is updated immediately; only the CHILDREN's updates are
deferred. Forgetting that makes queries read stale sums.
*/
