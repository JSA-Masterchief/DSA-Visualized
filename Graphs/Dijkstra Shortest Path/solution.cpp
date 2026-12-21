// Dijkstra's Shortest Path
// Grow a set of settled nodes. Each round, take the unsettled node with
// the smallest tentative distance - with non-negative weights nothing can
// ever improve it later, so it can be locked in - and relax its edges.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    const int N = 6;
    const int INF = 1000000;
    int eu[] = {0, 0, 1, 1, 2, 3, 4};
    int ev[] = {1, 2, 2, 3, 4, 5, 5};
    int ew[] = {4, 1, 2, 5, 3, 2, 1};
    const int E = 7;
    Trace T;

    vector<vector<pair<int,int> > > adj(N);
    for (int i = 0; i < E; ++i) {
        adj[eu[i]].push_back(make_pair(ev[i], ew[i]));
        adj[ev[i]].push_back(make_pair(eu[i], ew[i]));
    }
    vector<int> dist(N, INF), settled;
    vector<bool> done(N, false);
    vector<int> usedEdges;
    dist[0] = 0;

    auto labelMap = [&]() {
        vector<pair<string,string> > kv;
        for (int i = 0; i < N; ++i)
            kv.push_back(make_pair(to_string(i),
                str(to_string(i) + ":" + (dist[i] >= INF ? string("inf") : to_string(dist[i])))));
        return obj(kv);
    };
    auto frame = [&](int cur, int edge, const string& note) {
        vector<int> frontier;
        for (int i = 0; i < N; ++i) if (!done[i] && dist[i] < INF) frontier.push_back(i);
        T.add(obj({{"marks", marks({{"is-current", one(cur)},
                                    {"is-visited", settled},
                                    {"is-queued", frontier}})},
                   {"edgeMarks", obj({{"is-path", arrI(usedEdges)},
                                      {"is-active", arrI(one(edge))}})},
                   {"labels", labelMap()},
                   {"panels", obj({{"settled", arrI(settled)}})},
                   {"note", str(note)}}));
    };

    frame(-1, -1, "distance to the source is 0, everything else is infinity");
    for (int round = 0; round < N; ++round) {
        int u = -1;
        for (int i = 0; i < N; ++i) if (!done[i] && dist[i] < INF && (u < 0 || dist[i] < dist[u])) u = i;
        if (u < 0) break;
        done[u] = true;
        settled.push_back(u);
        frame(u, -1, "closest unsettled node is " + to_string(u) + " at distance " +
                     to_string(dist[u]) + " - nothing can beat that now, so lock it in");
        for (size_t k = 0; k < adj[u].size(); ++k) {
            int v = adj[u][k].first, w = adj[u][k].second;
            if (done[v]) continue;
            int ei = -1;
            for (int i = 0; i < E; ++i)
                if ((eu[i] == u && ev[i] == v) || (ev[i] == u && eu[i] == v)) ei = i;
            if (dist[u] + w < dist[v]) {
                int old = dist[v];
                dist[v] = dist[u] + w;
                usedEdges.push_back(ei);
                frame(u, ei, "relax " + to_string(u) + "->" + to_string(v) + ": " +
                             (old >= INF ? string("inf") : to_string(old)) + " improves to " +
                             to_string(dist[v]));
            } else {
                frame(u, ei, "edge " + to_string(u) + "->" + to_string(v) + " gives " +
                             to_string(dist[u] + w) + ", no better than " + to_string(dist[v]));
            }
        }
    }
    frame(-1, -1, "shortest distance from 0 to 5 is " + to_string(dist[5]));

    int xs[] = {40, 150, 150, 265, 265, 375};
    int ys[] = {115, 45, 185, 45, 185, 115};
    vector<int> X(xs, xs + N), Y(ys, ys + N);
    vector<string> edges;
    for (int i = 0; i < E; ++i) edges.push_back(arrI(two(eu[i], ev[i])));
    T.dump(cout, obj({{"n", num(N)}, {"width", num(430)}, {"height", num(230)},
                      {"x", arrI(X)}, {"y", arrI(Y)}, {"edges", raw(edges)}}),
           {{"distTo5", num(dist[5])}});
}
