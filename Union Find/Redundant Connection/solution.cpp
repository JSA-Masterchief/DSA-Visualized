// Redundant Connection
// https://leetcode.com/problems/redundant-connection/
//
// A tree on n nodes has exactly n-1 edges, so one extra edge closes a
// cycle. Add edges one at a time with union-find: the first edge whose two
// endpoints already share a root is the one that created the cycle.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static const int N = 5;
static int par[N];
static int findRoot(int x) { while (par[x] != x) x = par[x]; return x; }

int main() {
    int eu[] = {0, 1, 0, 3, 2};
    int ev[] = {1, 2, 2, 4, 3};
    const int E = 5;
    Trace T;

    for (int i = 0; i < N; ++i) par[i] = i;
    vector<int> kept;
    int bad = -1;

    auto frame = [&](int edge, const vector<int>& active, const string& note) {
        vector<int> roots;
        for (int i = 0; i < N; ++i) roots.push_back(findRoot(i));
        T.add(obj({{"marks", marks({{"is-current", active}})},
                   {"edgeMarks", obj({{"is-path", arrI(kept)},
                                      {"is-active", arrI(one(edge))}})},
                   {"panels", obj({{"root of each node", arrI(roots)}})},
                   {"note", str(note)}}));
    };

    frame(-1, vector<int>(), "every node starts in its own component");
    for (int e = 0; e < E; ++e) {
        int u = eu[e], v = ev[e];
        frame(e, two(u, v), "consider edge " + to_string(u) + "-" + to_string(v));
        int ru = findRoot(u), rv = findRoot(v);
        if (ru == rv) {
            bad = e;
            frame(e, two(u, v), to_string(u) + " and " + to_string(v) +
                                " are already connected (both root " + to_string(ru) +
                                ") - this edge closes a cycle, so it is the redundant one");
            break;
        }
        par[rv] = ru;
        kept.push_back(e);
        frame(e, two(u, v), "different components - union them and keep the edge");
    }
    frame(-1, vector<int>(), bad >= 0
          ? "the redundant connection is " + to_string(eu[bad]) + "-" + to_string(ev[bad])
          : "no redundant edge found");

    int xs[] = {60, 180, 120, 300, 380};
    int ys[] = {60, 60, 170, 120, 40};
    vector<int> X(xs, xs + N), Y(ys, ys + N);
    vector<string> edges;
    for (int i = 0; i < E; ++i) edges.push_back(arrI(two(eu[i], ev[i])));
    T.dump(cout, obj({{"n", num(N)}, {"width", num(430)}, {"height", num(210)},
                      {"x", arrI(X)}, {"y", arrI(Y)}, {"edges", raw(edges)}}),
           {{"redundant", bad >= 0 ? arrI(two(eu[bad], ev[bad])) : arrI(vector<int>())}});
}
