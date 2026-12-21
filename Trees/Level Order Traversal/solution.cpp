// Binary Tree Level Order Traversal (BFS)
// https://leetcode.com/problems/binary-tree-level-order-traversal/
//
// A queue visits the tree level by level. Taking exactly the number of
// nodes already in the queue at the start of each round is what keeps the
// levels separated.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static string completeNodes(const vector<int>& v) {
    vector<string> js;
    for (size_t i = 0; i < v.size(); ++i) {
        int parent = (i == 0) ? -1 : (int)((i - 1) / 2);
        string side = (i == 0) ? "L" : ((i % 2 == 1) ? "L" : "R");
        js.push_back(obj({{"id", num((long long)i)}, {"parent", num(parent)},
                          {"side", str(side)}, {"label", str(to_string(v[i]))}}));
    }
    return raw(js);
}

int main() {
    vector<int> val = {3, 9, 20, 1, 2, 15, 7};
    const int N = (int)val.size();
    Trace T;

    deque<int> q;
    vector<int> visited;
    vector<string> levels;
    q.push_back(0);
    int level = 0;

    auto qPanel = [&]() {
        vector<int> v(q.begin(), q.end());
        vector<int> labels;
        for (size_t i = 0; i < v.size(); ++i) labels.push_back(val[v[i]]);
        return arrI(labels);
    };
    auto frame = [&](int cur, const string& note) {
        T.add(obj({{"marks", marks({{"is-current", one(cur)},
                                    {"is-visited", visited},
                                    {"is-queued", vector<int>(q.begin(), q.end())}})},
                   {"panels", obj({{"queue", qPanel()},
                                   {"levels", arrS(levels)}})},
                   {"note", str(note)}}));
    };

    frame(-1, "start with the root in the queue");
    while (!q.empty()) {
        int count = (int)q.size();
        string line = "";
        frame(-1, "level " + to_string(level) + " has exactly " + to_string(count) +
                  " node(s) waiting - take that many");
        for (int k = 0; k < count; ++k) {
            int i = q.front(); q.pop_front();
            visited.push_back(i);
            line += (line.empty() ? "" : ",") + to_string(val[i]);
            if (2 * i + 1 < N) q.push_back(2 * i + 1);
            if (2 * i + 2 < N) q.push_back(2 * i + 2);
            frame(i, "visit " + to_string(val[i]) + " and queue its children");
        }
        levels.push_back("[" + line + "]");
        frame(-1, "level " + to_string(level) + " complete: [" + line + "]");
        ++level;
    }
    frame(-1, "all " + to_string(level) + " levels read off in order");

    T.dump(cout, obj({{"nodes", completeNodes(val)}}), {{"levels", arrS(levels)}});
}
