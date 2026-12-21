// Generate Parentheses
// https://leetcode.com/problems/generate-parentheses/
//
// Build the string one bracket at a time under two rules: you may open
// while opens remain, and you may close only while closes outnumber the
// opens used. Those rules make every leaf valid, so nothing ever needs
// checking afterwards.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static const int N = 3;
struct Node { int parent; string label; };
static vector<Node> nodes;
static Trace T;
static vector<string> results;
static vector<int> done;
static string cur;

static int makeNode(int parent, const string& label) {
    Node n; n.parent = parent; n.label = label;
    nodes.push_back(n);
    return (int)nodes.size() - 1;
}
static void frame(int node, const string& note) {
    T.add(obj({{"marks", marks({{"is-current", one(node)}, {"is-visited", done}})},
               {"panels", obj({{"building", str(cur.empty() ? string("(empty)") : cur)},
                               {"complete", arrS(results)}})},
               {"note", str(note)}}));
}
static void rec(int node, int open, int close) {
    if ((int)cur.size() == 2 * N) {
        results.push_back(cur);
        done.push_back(node);
        frame(node, "length " + to_string(2 * N) + " reached - " + cur + " is valid by construction");
        return;
    }
    if (open < N) {
        cur += "(";
        int c = makeNode(node, "(");
        frame(c, "opens used " + to_string(open) + " of " + to_string(N) + " - may open: " + cur);
        rec(c, open + 1, close);
        cur.erase(cur.size() - 1);
    }
    if (close < open) {
        cur += ")";
        int c = makeNode(node, ")");
        frame(c, "closes (" + to_string(close) + ") still trail opens (" + to_string(open) +
                 ") - may close: " + cur);
        rec(c, open, close + 1);
        cur.erase(cur.size() - 1);
    }
}

int main() {
    int root = makeNode(-1, "start");
    frame(root, "two rules keep every branch valid: open while any remain, close only while behind");
    rec(root, 0, 0);
    frame(-1, to_string(results.size()) + " valid strings - the " + to_string(N) +
             "rd Catalan number, and none had to be discarded");

    vector<string> js;
    for (size_t i = 0; i < nodes.size(); ++i)
        js.push_back(obj({{"id", num((long long)i)}, {"parent", num(nodes[i].parent)},
                          {"side", str("L")}, {"label", str(nodes[i].label)}}));
    T.dump(cout, obj({{"nodes", raw(js)}}), {{"count", num((long long)results.size())}});
}
