// Breadth-First Search — explore a graph level by level.
//
// BFS uses a FIFO queue. Dequeue a node, visit it, and enqueue its not-yet-seen
// neighbours. Because the queue hands back nodes in the order they were found,
// everything one hop from the source is visited before anything two hops away —
// which is why BFS finds shortest paths in an unweighted graph.
//
// Mark a node "seen" the moment you ENQUEUE it, not when you dequeue it, or it
// can be queued twice.
//
// Prints the traversal trace (queue + visited snapshots) as JSON:
//     g++ -std=c++17 -O2 "solution.cpp" -o bfs && ./bfs > steps.json
//
#include <bits/stdc++.h>
using namespace std;

int main() {
    const int n = 6;
    // fixed positions so the web page can draw the same graph every time
    int X[n] = {60, 170, 170, 290, 290, 400};
    int Y[n] = {110, 40, 180, 40, 180, 110};
    vector<pair<int,int>> edges = {{0,1},{0,2},{1,3},{2,3},{2,4},{3,5},{4,5}};

    vector<vector<int>> adj(n);
    for (auto& e : edges) { adj[e.first].push_back(e.second); adj[e.second].push_back(e.first); }
    for (auto& v : adj) sort(v.begin(), v.end());

    vector<string> steps;
    vector<int> visited;
    auto snap = [&](int cur, const deque<int>& q, const string& note){
        string qs = "["; for (size_t i = 0; i < q.size(); ++i) qs += (i ? "," : "") + to_string(q[i]); qs += "]";
        string vs = "["; for (size_t i = 0; i < visited.size(); ++i) vs += (i ? "," : "") + to_string(visited[i]); vs += "]";
        steps.push_back("{\"current\":" + to_string(cur) + ",\"queue\":" + qs +
                        ",\"visited\":" + vs + ",\"note\":\"" + note + "\"}");
    };

    deque<int> q;
    vector<bool> seen(n, false);
    q.push_back(0); seen[0] = true;
    snap(-1, q, "start at node 0 — enqueue it");

    while (!q.empty()) {
        int u = q.front(); q.pop_front();
        visited.push_back(u);
        vector<int> added;
        for (int v : adj[u]) if (!seen[v]) { seen[v] = true; q.push_back(v); added.push_back(v); }
        string addNote;
        if (added.empty()) addNote = "no new neighbours";
        else { addNote = "enqueue "; for (size_t i = 0; i < added.size(); ++i) addNote += (i ? ", " : "") + to_string(added[i]); }
        snap(u, q, "visit " + to_string(u) + " — " + addNote);
    }
    snap(-1, q, "queue empty — BFS complete");

    auto arr = [&](const char* name, int* a){
        cout << "  \"" << name << "\": ["; for (int i = 0; i < n; ++i) cout << (i ? "," : "") << a[i]; cout << "],\n";
    };
    cout << "{\n  \"n\": " << n << ",\n";
    arr("x", X); arr("y", Y);
    cout << "  \"edges\": [";
    for (size_t i = 0; i < edges.size(); ++i) cout << (i ? "," : "") << "[" << edges[i].first << "," << edges[i].second << "]";
    cout << "],\n  \"steps\": [\n";
    for (size_t i = 0; i < steps.size(); ++i)
        cout << "    " << steps[i] << (i + 1 < steps.size() ? ",\n" : "\n");
    cout << "  ]\n}\n";
    return 0;
}
