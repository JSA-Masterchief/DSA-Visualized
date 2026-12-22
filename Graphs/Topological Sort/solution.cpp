// Topological Sort  (Kahn's algorithm)
// https://leetcode.com/problems/course-schedule-ii/
//
// Repeatedly take a node with no remaining prerequisites and remove it,
// decrementing its successors' counts. If every node comes out, the order is
// valid; if the process stalls with nodes left, there is a cycle.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int main() {
    const int n = 6;
    // edge u -> v means u must come before v
    vector<pair<int,int> > edges;
    edges.push_back(make_pair(5, 2));
    edges.push_back(make_pair(5, 0));
    edges.push_back(make_pair(4, 0));
    edges.push_back(make_pair(4, 1));
    edges.push_back(make_pair(2, 3));
    edges.push_back(make_pair(3, 1));

    int X[] = { 90, 330, 160, 250,  40, 160};
    int Y[] = {170,  170, 100, 100,  40,  30};

    vector<int> indeg(n, 0);
    for (size_t i = 0; i < edges.size(); ++i) indeg[edges[i].second]++;

    vector<int> order, ready, removedEdges, doneNodes;
    auto frame = [&](int cur, const string& note) {
        vector<string> labels;
        for (int i = 0; i < n; ++i) labels.push_back(to_string(i) + ":" + to_string(indeg[i]));
        vector<string> ord;
        for (size_t i = 0; i < order.size(); ++i) ord.push_back(to_string(order[i]));
        T.add(obj({{"marks", marks({{"is-visited", doneNodes}, {"is-queued", ready},
                                    {"is-current", one(cur)}})},
                   {"edgeMarks", marks({{"is-dim", removedEdges}})},
                   {"labels", arrS(labels)},
                   {"panels", obj({{"order", arrS(ord)},
                                   {"ready (indegree 0)", num((int)ready.size())}})},
                   {"note", str(note)}}));
    };

    frame(-1, "each label is node:indegree - how many prerequisites it still has");
    for (int i = 0; i < n; ++i)
        if (indeg[i] == 0) ready.push_back(i);
    frame(-1, to_string(ready.size()) + " node(s) start with no prerequisites");

    while (!ready.empty()) {
        int u = ready.front();
        ready.erase(ready.begin());
        order.push_back(u);
        doneNodes.push_back(u);
        frame(u, "node " + to_string(u) + " has no prerequisites left - take it next");
        for (size_t i = 0; i < edges.size(); ++i) {
            if (edges[i].first != u) continue;
            int v = edges[i].second;
            indeg[v]--;
            removedEdges.push_back((int)i);
            if (indeg[v] == 0) {
                ready.push_back(v);
                frame(v, "removing " + to_string(u) + " frees node " + to_string(v) +
                         " - its last prerequisite is gone");
            } else {
                frame(v, "node " + to_string(v) + " still needs " + to_string(indeg[v]) +
                         " more prerequisite(s)");
            }
        }
    }
    bool ok = ((int)order.size() == n);
    frame(-1, ok ? "all " + to_string(n) + " nodes came out - the order is valid"
                 : "the process stalled with nodes left - the graph has a cycle");

    cerr << "order:"; for (size_t i = 0; i < order.size(); ++i) cerr << " " << order[i]; cerr << endl;
    string xs = "[", ys = "[", es = "[";
    for (int i = 0; i < n; ++i) { if (i) { xs += ","; ys += ","; } xs += to_string(X[i]); ys += to_string(Y[i]); }
    xs += "]"; ys += "]";
    for (size_t i = 0; i < edges.size(); ++i) {
        if (i) es += ",";
        es += "[" + to_string(edges[i].first) + "," + to_string(edges[i].second) + "]";
    }
    es += "]";
    T.dump(cout, obj({{"n", num(n)}, {"x", xs}, {"y", ys}, {"edges", es},
                      {"width", num(420)}, {"height", num(215)}}),
           {{"valid", boolean(ok)}});
    return 0;
}

/*
time:  O(V + E)
space: O(V + E)

notes to self:
the cycle test is free: a cycle's nodes never reach indegree 0, so they are
exactly the ones missing from the output.
*/
