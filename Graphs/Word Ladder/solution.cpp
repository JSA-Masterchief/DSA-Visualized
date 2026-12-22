// Word Ladder
// https://leetcode.com/problems/word-ladder/
//
// A shortest-path problem in disguise: words are nodes, and two words are
// adjacent when they differ in exactly one letter. BFS from the start word
// finds the shortest chain, because every edge has the same cost.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

static bool adjacent(const string& a, const string& b) {
    int diff = 0;
    for (size_t i = 0; i < a.size(); ++i) if (a[i] != b[i]) ++diff;
    return diff == 1;
}

int main() {
    vector<string> words;
    words.push_back("hit"); words.push_back("hot"); words.push_back("dot");
    words.push_back("dog"); words.push_back("lot"); words.push_back("log");
    words.push_back("cog"); words.push_back("hig");
    int n = (int)words.size();
    int startId = 0, endId = 6;

    // Fixed positions so the graph reads as a graph rather than a scribble.
    int X[] = { 40, 130, 220, 310, 220, 310, 400, 130};
    int Y[] = {115,  115,  55,  55, 175, 175, 115, 195};

    vector<pair<int,int> > edges;
    for (int i = 0; i < n; ++i)
        for (int j = i + 1; j < n; ++j)
            if (adjacent(words[i], words[j])) edges.push_back(make_pair(i, j));

    vector<int> dist(n, -1), par(n, -1);
    vector<int> frontier, done;
    auto edgeIndex = [&](int u, int v) {
        for (size_t i = 0; i < edges.size(); ++i)
            if ((edges[i].first == u && edges[i].second == v) ||
                (edges[i].first == v && edges[i].second == u)) return (int)i;
        return -1;
    };
    vector<int> treeEdges;
    auto frame = [&](int cur, const string& note) {
        vector<string> labels;
        for (int i = 0; i < n; ++i)
            labels.push_back(words[i] + (dist[i] >= 0 ? ":" + to_string(dist[i]) : ""));
        T.add(obj({{"marks", marks({{"is-visited", done}, {"is-queued", frontier},
                                    {"is-current", one(cur)}, {"is-target", one(endId)}})},
                   {"edgeMarks", marks({{"is-path", treeEdges}})},
                   {"labels", arrS(labels)},
                   {"panels", obj({{"queue", num((int)frontier.size())},
                                   {"target", str(words[endId])}})},
                   {"note", str(note)}}));
    };

    frame(-1, "two words are joined when they differ in exactly one letter - so this is BFS");
    deque<int> q;
    dist[startId] = 1;
    q.push_back(startId);
    frontier.push_back(startId);
    frame(startId, "start at \"" + words[startId] + "\" at depth 1");

    int answer = 0;
    while (!q.empty()) {
        int u = q.front(); q.pop_front();
        frontier.erase(remove(frontier.begin(), frontier.end(), u), frontier.end());
        done.push_back(u);
        if (u == endId) {
            answer = dist[u];
            frame(u, "reached \"" + words[u] + "\" - BFS visits in distance order, so " +
                     to_string(answer) + " is the shortest chain length");
            break;
        }
        frame(u, "take \"" + words[u] + "\" (depth " + to_string(dist[u]) +
                 ") and look at its neighbours");
        for (int v = 0; v < n; ++v) {
            if (v == u || !adjacent(words[u], words[v])) continue;
            if (dist[v] >= 0) {
                frame(u, "\"" + words[v] + "\" already has depth " + to_string(dist[v]) +
                         " - BFS never improves on a depth it has already assigned");
                continue;
            }
            dist[v] = dist[u] + 1;
            par[v] = u;
            int e = edgeIndex(u, v);
            if (e >= 0) treeEdges.push_back(e);
            q.push_back(v);
            frontier.push_back(v);
            frame(v, "\"" + words[v] + "\" differs from \"" + words[u] +
                     "\" by one letter - depth " + to_string(dist[v]));
        }
    }
    frame(-1, answer ? "shortest transformation is " + to_string(answer) + " words long"
                     : "the target word is unreachable");

    cerr << "answer: " << answer << endl;
    string xs = "[", ys = "[", es = "[";
    for (int i = 0; i < n; ++i) { if (i) { xs += ","; ys += ","; } xs += to_string(X[i]); ys += to_string(Y[i]); }
    xs += "]"; ys += "]";
    for (size_t i = 0; i < edges.size(); ++i) {
        if (i) es += ",";
        es += "[" + to_string(edges[i].first) + "," + to_string(edges[i].second) + "]";
    }
    es += "]";
    vector<string> labels;
    for (int i = 0; i < n; ++i) labels.push_back(words[i]);
    T.dump(cout, obj({{"n", num(n)}, {"x", xs}, {"y", ys}, {"edges", es},
                      {"labels", arrS(labels)}, {"width", num(460)}, {"height", num(240)},
                      {"r", num(22)}}),
           {{"answer", num(answer)}});
    return 0;
}

/*
time:  O(N * L^2) building the adjacency, O(V + E) for the BFS
space: O(V + E)

notes to self:
BFS, not DFS: every edge costs the same, so the first time a word is reached
is already by a shortest chain. DFS would wander and need a full search.
*/
