// Subsets (the power set)
// https://leetcode.com/problems/subsets/
//
// Every element is either in or out, so the search is a binary decision
// tree of depth n with 2^n leaves. Each leaf is one subset. The tree below
// is the actual recursion: left means skip, right means take.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static vector<int> nums;
struct Node { int parent; string side, label; };
static vector<Node> nodes;
static Trace T;
static vector<string> results;
static vector<int> chosen;
static vector<int> done;

static int makeNode(int parent, const string& side, const string& label) {
    Node n; n.parent = parent; n.side = side; n.label = label;
    nodes.push_back(n);
    return (int)nodes.size() - 1;
}
static string current() {
    string s = "{";
    for (size_t i = 0; i < chosen.size(); ++i) { if (i) s += ","; s += to_string(chosen[i]); }
    return s + "}";
}
static void frame(int cur, const string& note) {
    T.add(obj({{"marks", marks({{"is-current", one(cur)}, {"is-visited", done}})},
               {"panels", obj({{"current subset", str(current())},
                               {"subsets found", arrS(results)}})},
               {"note", str(note)}}));
}
static void rec(int i, int node) {
    if (i == (int)nums.size()) {
        results.push_back(current());
        done.push_back(node);
        frame(node, "end of the line - record the subset " + current());
        return;
    }
    int skip = makeNode(node, "L", "no " + to_string(nums[i]));
    frame(skip, "decision " + to_string(i + 1) + ": leave " + to_string(nums[i]) + " out");
    rec(i + 1, skip);

    chosen.push_back(nums[i]);
    int take = makeNode(node, "R", "+" + to_string(nums[i]));
    frame(take, "now backtrack and try the other branch: take " + to_string(nums[i]));
    rec(i + 1, take);
    chosen.pop_back();
}

int main() {
    nums.push_back(1); nums.push_back(2); nums.push_back(3);
    int root = makeNode(-1, "L", "start");
    frame(root, "every element is either in or out - that is a binary tree of choices");
    rec(0, root);
    frame(-1, "2^" + to_string(nums.size()) + " = " + to_string(results.size()) + " subsets, one per leaf");

    vector<string> js;
    for (size_t i = 0; i < nodes.size(); ++i)
        js.push_back(obj({{"id", num((long long)i)}, {"parent", num(nodes[i].parent)},
                          {"side", str(nodes[i].side)}, {"label", str(nodes[i].label)}}));
    T.dump(cout, obj({{"nodes", raw(js)}}), {{"count", num((long long)results.size())}});
}
