// Combination Sum
// https://leetcode.com/problems/combination-sum/
//
// Numbers may be reused, so a branch recurses on the SAME index rather
// than the next one. Not going back to earlier indices is what stops
// [2,3] and [3,2] both being produced.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static vector<int> cand;
static const int TARGET = 7;
struct Node { int parent; string label; };
static vector<Node> nodes;
static Trace T;
static vector<string> results;
static vector<int> path, done;

static int makeNode(int parent, const string& label) {
    Node n; n.parent = parent; n.label = label;
    nodes.push_back(n);
    return (int)nodes.size() - 1;
}
static string pathStr() {
    string s = "[";
    for (size_t i = 0; i < path.size(); ++i) { if (i) s += ","; s += to_string(path[i]); }
    return s + "]";
}
static void frame(int cur, int remaining, const string& note) {
    T.add(obj({{"marks", marks({{"is-current", one(cur)}, {"is-visited", done}})},
               {"panels", obj({{"chosen", str(pathStr())},
                               {"remaining", num(remaining)},
                               {"results", arrS(results)}})},
               {"note", str(note)}}));
}
static void rec(int start, int remaining, int node) {
    if (remaining == 0) {
        results.push_back(pathStr());
        done.push_back(node);
        frame(node, 0, "remaining hit exactly 0 - record " + pathStr());
        return;
    }
    for (int i = start; i < (int)cand.size(); ++i) {
        if (cand[i] > remaining) {
            int c = makeNode(node, to_string(cand[i]) + "x");
            frame(c, remaining, to_string(cand[i]) + " exceeds the remaining " +
                                to_string(remaining) + " - prune this branch");
            continue;
        }
        path.push_back(cand[i]);
        int c = makeNode(node, to_string(cand[i]));
        frame(c, remaining - cand[i], "take " + to_string(cand[i]) + ", " +
                                      to_string(remaining - cand[i]) + " left; recurse from the SAME index so it can repeat");
        rec(i, remaining - cand[i], c);
        path.pop_back();
    }
}
int main() {
    cand.push_back(2); cand.push_back(3); cand.push_back(6); cand.push_back(7);
    int root = makeNode(-1, "0");
    frame(root, TARGET, "target " + to_string(TARGET) + ", numbers may be reused");
    rec(0, TARGET, root);
    frame(-1, 0, to_string(results.size()) + " combination(s) - never going back to an earlier index keeps them unique");

    vector<string> js;
    for (size_t i = 0; i < nodes.size(); ++i)
        js.push_back(obj({{"id", num((long long)i)}, {"parent", num(nodes[i].parent)},
                          {"side", str("L")}, {"label", str(nodes[i].label)}}));
    T.dump(cout, obj({{"nodes", raw(js)}}),
           {{"target", num(TARGET)}, {"count", num((long long)results.size())}});
}
