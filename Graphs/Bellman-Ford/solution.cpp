// Bellman-Ford Shortest Paths
// https://leetcode.com/problems/cheapest-flights-within-k-stops/
//
// Relax every edge, V-1 times. After round i, every shortest path using at
// most i edges is correct, and no shortest path uses more than V-1 edges.
// Unlike Dijkstra this survives negative weights - and a V-th round that
// still improves something proves a negative cycle.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int main() {
    const int n = 5;
    // u, v, weight - with a negative edge, which is why Dijkstra is out
    int E[][3] = {{0,1,6}, {0,2,7}, {1,2,8}, {1,3,5}, {1,4,-4},
                  {2,3,-3}, {2,4,9}, {3,1,-2}, {4,3,7}};
    const int M = 9;
    int X[] = { 40, 170, 170, 300, 300};
    int Y[] = {115,  45, 185,  45, 185};

    const int INF = 1000000;
    vector<int> dist(n, INF);
    dist[0] = 0;

    auto frame = [&](int e, int round, const string& note) {
        vector<string> labels;
        for (int i = 0; i < n; ++i)
            labels.push_back(to_string(i) + ":" + (dist[i] >= INF ? string("inf") : to_string(dist[i])));
        vector<int> hot;
        if (e >= 0) hot.push_back(e);
        vector<int> settled;
        for (int i = 0; i < n; ++i) if (dist[i] < INF) settled.push_back(i);
        T.add(obj({{"marks", marks({{"is-visited", settled},
                                    {"is-current", e >= 0 ? two(E[e][0], E[e][1]) : vector<int>()}})},
                   {"edgeMarks", marks({{"is-active", hot}})},
                   {"labels", arrS(labels)},
                   {"panels", obj({{"round", str(round < 0 ? string("-") : to_string(round) + " of " +
                                                   to_string(n - 1))},
                                   {"source", num(0)}})},
                   {"note", str(note)}}));
    };

    frame(-1, -1, "relax every edge n-1 = " + to_string(n - 1) +
                  " times; negative weights are fine, which is why this is not Dijkstra");
    for (int round = 1; round <= n - 1; ++round) {
        bool changed = false;
        for (int e = 0; e < M; ++e) {
            int u = E[e][0], v = E[e][1], w = E[e][2];
            if (dist[u] >= INF) {
                continue;   // nothing to propagate yet
            }
            int cand = dist[u] + w;
            if (cand < dist[v]) {
                int before = dist[v];
                dist[v] = cand;
                changed = true;
                frame(e, round,
                      "edge " + to_string(u) + "->" + to_string(v) + " weight " + to_string(w) +
                      ": " + to_string(dist[u]) + " + " + to_string(w) + " = " + to_string(cand) +
                      " beats " + (before >= INF ? string("infinity") : to_string(before)));
            }
        }
        if (!changed) {
            frame(-1, round, "round " + to_string(round) +
                             " improved nothing - the distances have converged, stop early");
            break;
        }
        frame(-1, round, "round " + to_string(round) +
                         " done: every shortest path using at most " + to_string(round) +
                         " edge(s) is now correct");
    }
    bool negCycle = false;
    for (int e = 0; e < M && !negCycle; ++e) {
        int u = E[e][0], v = E[e][1], w = E[e][2];
        if (dist[u] < INF && dist[u] + w < dist[v]) negCycle = true;
    }
    frame(-1, -1, negCycle
          ? "an extra round still improves something - there is a negative cycle, so no shortest path exists"
          : "an extra round changes nothing - no negative cycle, the distances are final");

    cerr << "dist:"; for (int i = 0; i < n; ++i) cerr << " " << dist[i]; cerr << endl;
    string xs = "[", ys = "[", es = "[";
    for (int i = 0; i < n; ++i) { if (i) { xs += ","; ys += ","; } xs += to_string(X[i]); ys += to_string(Y[i]); }
    xs += "]"; ys += "]";
    for (int i = 0; i < M; ++i) {
        if (i) es += ",";
        es += "[" + to_string(E[i][0]) + "," + to_string(E[i][1]) + "]";
    }
    es += "]";
    T.dump(cout, obj({{"n", num(n)}, {"x", xs}, {"y", ys}, {"edges", es},
                      {"width", num(360)}, {"height", num(230)}}));
    return 0;
}

/*
time:  O(V*E)
space: O(V)

notes to self:
the early exit when a round changes nothing is what makes this usable in
practice; the V*E bound is the worst case, not the normal one.
*/
