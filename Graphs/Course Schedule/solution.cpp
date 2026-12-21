// Course Schedule (topological sort, Kahn's algorithm)
// https://leetcode.com/problems/course-schedule/
//
// Each course points at the ones that depend on it. Repeatedly take any
// course with no outstanding prerequisites and remove it, which may free
// others. If every course comes out, the plan is possible; if some never
// reach zero, they are stuck in a cycle.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    const int N = 6;
    int eu[] = {0, 0, 1, 2, 3, 4};   // eu must be taken before ev
    int ev[] = {1, 2, 3, 3, 5, 5};
    const int E = 6;
    Trace T;

    vector<vector<int> > out(N);
    vector<int> indeg(N, 0);
    for (int i = 0; i < E; ++i) { out[eu[i]].push_back(ev[i]); indeg[ev[i]]++; }

    deque<int> q;
    vector<int> order, doneEdges;
    for (int i = 0; i < N; ++i) if (indeg[i] == 0) q.push_back(i);

    auto frame = [&](int cur, int edge, const string& note) {
        T.add(obj({{"marks", marks({{"is-current", one(cur)},
                                    {"is-visited", order},
                                    {"is-queued", vector<int>(q.begin(), q.end())}})},
                   {"edgeMarks", obj({{"is-path", arrI(doneEdges)},
                                      {"is-active", arrI(one(edge))}})},
                   {"panels", obj({{"prerequisites left", arrI(indeg)},
                                   {"taken", arrI(order)}})},
                   {"note", str(note)}}));
    };

    frame(-1, -1, "courses with no prerequisites can be taken right away");
    while (!q.empty()) {
        int u = q.front(); q.pop_front();
        order.push_back(u);
        frame(u, -1, "take course " + to_string(u) + " - nothing is blocking it");
        for (size_t k = 0; k < out[u].size(); ++k) {
            int v = out[u][k];
            int ei = -1;
            for (int i = 0; i < E; ++i) if (eu[i] == u && ev[i] == v) ei = i;
            indeg[v]--;
            doneEdges.push_back(ei);
            if (indeg[v] == 0) {
                q.push_back(v);
                frame(u, ei, "course " + to_string(v) + " has no prerequisites left - queue it");
            } else {
                frame(u, ei, "course " + to_string(v) + " still needs " + to_string(indeg[v]) +
                             " more");
            }
        }
    }
    bool ok = (int)order.size() == N;
    frame(-1, -1, ok ? "all " + to_string(N) + " courses scheduled - no cycle"
                     : "some courses never became available - there is a cycle");

    int xs[] = {40, 150, 150, 260, 150, 370};
    int ys[] = {110, 40, 180, 110, 110, 110};
    vector<int> X(xs, xs + N), Y(ys, ys + N);
    vector<string> edges;
    for (int i = 0; i < E; ++i) edges.push_back(arrI(two(eu[i], ev[i])));
    T.dump(cout, obj({{"n", num(N)}, {"width", num(420)}, {"height", num(220)},
                      {"x", arrI(X)}, {"y", arrI(Y)}, {"edges", raw(edges)}}),
           {{"canFinish", boolean(ok)}, {"order", arrI(order)}});
}
