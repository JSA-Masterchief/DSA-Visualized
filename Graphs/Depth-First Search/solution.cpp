// Depth-First Search
// https://leetcode.com/problems/find-if-path-exists-in-graph/
//
// DFS commits to one branch and goes as deep as it can before backing up.
// A stack (here, the call stack) holds the way back. Compare with BFS,
// which fans out level by level - same graph, very different order.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static const int N = 6;
static vector<vector<int> > adj(N);
static vector<bool> seen(N, false);
static vector<int> visited, callStack;
static Trace T;

static void frame(int cur, const string& note) {
    vector<string> stackLabels;
    for (size_t i = 0; i < callStack.size(); ++i) stackLabels.push_back(to_string(callStack[i]));
    T.add(obj({{"marks", marks({{"is-current", one(cur)}, {"is-visited", visited}})},
               {"panels", obj({{"call stack", arrS(stackLabels)},
                               {"visit order", arrI(visited)}})},
               {"note", str(note)}}));
}

static void dfs(int u) {
    seen[u] = true;
    visited.push_back(u);
    callStack.push_back(u);
    frame(u, "visit " + to_string(u) + " and dive into its first unseen neighbour");
    for (size_t k = 0; k < adj[u].size(); ++k) {
        int v = adj[u][k];
        if (seen[v]) {
            frame(u, "neighbour " + to_string(v) + " is already visited - skip it");
            continue;
        }
        frame(u, "go deeper from " + to_string(u) + " into " + to_string(v));
        dfs(v);
        frame(u, "back at " + to_string(u) + " after finishing " + to_string(v));
    }
    callStack.pop_back();
}

int main() {
    int eu[] = {0, 0, 1, 2, 3, 2};
    int ev[] = {1, 2, 3, 3, 4, 5};
    const int E = 6;
    for (int i = 0; i < E; ++i) { adj[eu[i]].push_back(ev[i]); adj[ev[i]].push_back(eu[i]); }
    for (int i = 0; i < N; ++i) sort(adj[i].begin(), adj[i].end());

    frame(-1, "depth-first: follow one path to the end before trying anything else");
    dfs(0);
    frame(-1, "visit order was " + [&]{
        string s; for (size_t i = 0; i < visited.size(); ++i) { if (i) s += ", "; s += to_string(visited[i]); }
        return s; }() + " - deep first, not level by level");

    int xs[] = {40, 150, 150, 260, 370, 260};
    int ys[] = {110, 45, 175, 110, 110, 190};
    vector<int> X(xs, xs + N), Y(ys, ys + N);
    vector<string> edges;
    for (int i = 0; i < E; ++i) edges.push_back(arrI(two(eu[i], ev[i])));
    T.dump(cout, obj({{"n", num(N)}, {"width", num(420)}, {"height", num(230)},
                      {"x", arrI(X)}, {"y", arrI(Y)}, {"edges", raw(edges)}}),
           {{"order", arrI(visited)}});
}
