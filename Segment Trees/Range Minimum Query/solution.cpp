// Range Minimum Query with a segment tree
// Same shape as the range-sum tree, but each node stores the minimum of
// its range instead of the sum. That is the point of a segment tree: any
// associative operation works, and a query still only touches O(log n)
// nodes.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static vector<int> a;
static int mn[7], lo[7], hi[7];
static Trace T;
static vector<int> built, chosen;
static int running = 1000000;

static void frame(int cur, const string& note) {
    vector<pair<string,string> > labels;
    for (int i = 0; i < 7; ++i) {
        bool known = false;
        for (size_t k = 0; k < built.size(); ++k) if (built[k] == i) known = true;
        labels.push_back(make_pair(to_string(i), str(known ? to_string(mn[i]) : string("?"))));
    }
    T.add(obj({{"marks", marks({{"is-current", one(cur)},
                                {"is-visited", built},
                                {"is-target", chosen}})},
               {"labels", obj(labels)},
               {"panels", obj({{"best so far", running >= 1000000 ? str("-") : num(running)}})},
               {"note", str(note)}}));
}
static void build(int node, int l, int r) {
    lo[node] = l; hi[node] = r;
    if (l == r) {
        mn[node] = a[l];
        built.push_back(node);
        frame(node, "leaf [" + to_string(l) + "] = " + to_string(a[l]));
        return;
    }
    int mid = (l + r) / 2;
    build(2 * node + 1, l, mid);
    build(2 * node + 2, mid + 1, r);
    mn[node] = min(mn[2 * node + 1], mn[2 * node + 2]);
    built.push_back(node);
    frame(node, "node [" + to_string(l) + ".." + to_string(r) + "] = min(" +
                to_string(mn[2 * node + 1]) + ", " + to_string(mn[2 * node + 2]) + ") = " +
                to_string(mn[node]));
}
static void query(int node, int ql, int qr) {
    if (hi[node] < ql || lo[node] > qr) {
        frame(node, "[" + to_string(lo[node]) + ".." + to_string(hi[node]) +
                    "] is outside the query - skip this whole subtree");
        return;
    }
    if (ql <= lo[node] && hi[node] <= qr) {
        running = min(running, mn[node]);
        chosen.push_back(node);
        frame(node, "[" + to_string(lo[node]) + ".." + to_string(hi[node]) +
                    "] is fully inside - its minimum " + to_string(mn[node]) +
                    " folds in (best now " + to_string(running) + ")");
        return;
    }
    frame(node, "[" + to_string(lo[node]) + ".." + to_string(hi[node]) +
                "] only partly overlaps - split into children");
    query(2 * node + 1, ql, qr);
    query(2 * node + 2, ql, qr);
}

int main() {
    a.push_back(5); a.push_back(2); a.push_back(8); a.push_back(1);
    build(0, 0, 3);
    const int ql = 0, qr = 2;
    frame(-1, "tree built - now ask for the minimum over [" + to_string(ql) + ".." + to_string(qr) + "]");
    query(0, ql, qr);
    frame(-1, "minimum over [" + to_string(ql) + ".." + to_string(qr) + "] is " + to_string(running) +
              ", from only " + to_string(chosen.size()) + " node(s)");

    vector<string> js;
    for (int i = 0; i < 7; ++i) {
        int parent = (i == 0) ? -1 : (i - 1) / 2;
        string side = (i == 0) ? "L" : ((i % 2 == 1) ? "L" : "R");
        js.push_back(obj({{"id", num(i)}, {"parent", num(parent)},
                          {"side", str(side)}, {"label", str("?")}}));
    }
    T.dump(cout, obj({{"nodes", raw(js)}}),
           {{"array", arrI(a)}, {"query", arrI(two(ql, qr))}, {"answer", num(running)}});
}
