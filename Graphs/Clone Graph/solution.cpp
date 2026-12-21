// Clone Graph
// https://leetcode.com/problems/clone-graph/
//
// A deep copy of a cyclic graph needs a map from original node to its
// copy, consulted BEFORE recursing. Without it the recursion follows a
// cycle forever; with it, every node is created exactly once and the
// copy's edges wire up to copies rather than originals.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static const int N = 5;
static vector<vector<int> > adj(N);
static map<int,int> cloned;      // original -> clone id
static vector<int> order;
static Trace T;

static void frame(int cur, const string& note) {
    vector<string> mapped;
    for (map<int,int>::iterator it = cloned.begin(); it != cloned.end(); ++it)
        mapped.push_back(to_string(it->first) + "->c" + to_string(it->second));
    T.add(obj({{"marks", marks({{"is-current", one(cur)}, {"is-visited", order}})},
               {"panels", obj({{"original -> clone", arrS(mapped)},
                               {"clones made", num((long long)cloned.size())}})},
               {"note", str(note)}}));
}
static int clone(int u) {
    if (cloned.count(u)) {
        frame(u, "node " + to_string(u) + " is already in the map - return the existing clone instead of recursing (this is what stops the cycle)");
        return cloned[u];
    }
    int id = (int)cloned.size();
    cloned[u] = id;
    order.push_back(u);
    frame(u, "first visit to " + to_string(u) + " - create clone c" + to_string(id) +
             " and record it BEFORE following its edges");
    for (size_t k = 0; k < adj[u].size(); ++k) {
        frame(u, "follow edge " + to_string(u) + "-" + to_string(adj[u][k]));
        clone(adj[u][k]);
    }
    return id;
}

int main() {
    int eu[] = {0, 0, 1, 2, 3};
    int ev[] = {1, 2, 2, 3, 4};
    const int E = 5;
    for (int i = 0; i < E; ++i) { adj[eu[i]].push_back(ev[i]); adj[ev[i]].push_back(eu[i]); }
    for (int i = 0; i < N; ++i) sort(adj[i].begin(), adj[i].end());

    frame(-1, "the graph has cycles, so a visited map is what keeps the copy from looping forever");
    clone(0);
    frame(-1, "all " + to_string(cloned.size()) + " nodes cloned exactly once");

    int xs[] = {50, 170, 170, 290, 390};
    int ys[] = {110, 45, 180, 110, 50};
    vector<int> X(xs, xs + N), Y(ys, ys + N);
    vector<string> edges;
    for (int i = 0; i < E; ++i) edges.push_back(arrI(two(eu[i], ev[i])));
    T.dump(cout, obj({{"n", num(N)}, {"width", num(430)}, {"height", num(220)},
                      {"x", arrI(X)}, {"y", arrI(Y)}, {"edges", raw(edges)}}),
           {{"clones", num((long long)cloned.size())}});
}
