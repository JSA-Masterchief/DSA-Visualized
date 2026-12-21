// Permutations
// https://leetcode.com/problems/permutations/
//
// At each level pick one of the values not used yet, recurse, then put it
// back. The "put it back" is the backtracking - without it the later
// branches would see a polluted state. n! leaves, each a permutation.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static vector<int> nums;
struct Node { int parent; string label; };
static vector<Node> nodes;
static Trace T;
static vector<string> results;
static vector<int> path;
static vector<bool> used;
static vector<int> done;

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
static void frame(int cur, const string& note) {
    T.add(obj({{"marks", marks({{"is-current", one(cur)}, {"is-visited", done}})},
               {"panels", obj({{"path so far", str(pathStr())},
                               {"permutations", arrS(results)}})},
               {"note", str(note)}}));
}
static void rec(int node) {
    if (path.size() == nums.size()) {
        results.push_back(pathStr());
        done.push_back(node);
        frame(node, "all values used - record " + pathStr());
        return;
    }
    for (size_t i = 0; i < nums.size(); ++i) {
        if (used[i]) continue;
        used[i] = true;
        path.push_back(nums[i]);
        int child = makeNode(node, to_string(nums[i]));
        frame(child, "choose " + to_string(nums[i]) + " - path is now " + pathStr());
        rec(child);
        path.pop_back();
        used[i] = false;
        frame(node, "backtrack: put " + to_string(nums[i]) + " back, path returns to " + pathStr());
    }
}

int main() {
    nums.push_back(1); nums.push_back(2); nums.push_back(3);
    used.assign(nums.size(), false);
    int root = makeNode(-1, "[]");
    frame(root, "start with nothing chosen");
    rec(root);
    frame(-1, to_string(nums.size()) + "! = " + to_string(results.size()) + " permutations");

    vector<string> js;
    for (size_t i = 0; i < nodes.size(); ++i)
        js.push_back(obj({{"id", num((long long)i)}, {"parent", num(nodes[i].parent)},
                          {"side", str("L")}, {"label", str(nodes[i].label)}}));
    T.dump(cout, obj({{"nodes", raw(js)}}), {{"count", num((long long)results.size())}});
}
