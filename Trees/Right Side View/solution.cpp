// Binary Tree Right Side View
// https://leetcode.com/problems/binary-tree-right-side-view/
//
// Standing to the right you see one node per level: the last one in that
// level's order. A level-order traversal already groups nodes by depth, so
// the answer is just the final node of each round.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static vector<int> val = {1, 2, 3, 4, -1, -1, 5};
static const int N = 7;
static bool exists(int i) { return i < N && val[i] != -1; }

int main() {
    Trace T;
    deque<int> q;
    q.push_back(0);
    vector<int> seen, visible;
    int level = 0;

    auto frame = [&](int cur, const string& note) {
        T.add(obj({{"marks", marks({{"is-current", one(cur)},
                                    {"is-visited", seen},
                                    {"is-target", visible}})},
                   {"panels", obj({{"visible from the right", [&]{
                       vector<int> v;
                       for (size_t i = 0; i < visible.size(); ++i) v.push_back(val[visible[i]]);
                       return arrI(v); }()}})},
                   {"note", str(note)}}));
    };

    frame(-1, "walk level by level; the last node of each level is what you see from the right");
    while (!q.empty()) {
        int sz = (int)q.size();
        for (int k = 0; k < sz; ++k) {
            int i = q.front(); q.pop_front();
            seen.push_back(i);
            bool last = (k == sz - 1);
            if (last) visible.push_back(i);
            if (exists(2 * i + 1)) q.push_back(2 * i + 1);
            if (exists(2 * i + 2)) q.push_back(2 * i + 2);
            frame(i, last ? "node " + to_string(val[i]) + " is last on level " + to_string(level) +
                            " - this is the one you can see"
                          : "node " + to_string(val[i]) + " is hidden behind something further right");
        }
        ++level;
    }
    frame(-1, "the right side view is one node per level");

    vector<string> js;
    for (int i = 0; i < N; ++i) {
        if (!exists(i)) continue;
        int parent = (i == 0) ? -1 : (i - 1) / 2;
        string side = (i == 0) ? "L" : ((i % 2 == 1) ? "L" : "R");
        js.push_back(obj({{"id", num(i)}, {"parent", num(parent)},
                          {"side", str(side)}, {"label", str(to_string(val[i]))}}));
    }
    vector<int> out;
    for (size_t i = 0; i < visible.size(); ++i) out.push_back(val[visible[i]]);
    T.dump(cout, obj({{"nodes", raw(js)}}), {{"view", arrI(out)}});
}
