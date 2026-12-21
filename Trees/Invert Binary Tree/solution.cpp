// Invert Binary Tree
// https://leetcode.com/problems/invert-binary-tree/
//
// Swap every node's two children, top to bottom. The positions below stay
// fixed so you can watch the values trade places - that is exactly what
// the swap does to the tree.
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

static vector<int> val = {4, 2, 7, 1, 3, 6, 9};
static const int N = 7;
static Trace T;
static vector<int> doneNodes;

static void frame(int cur, const vector<int>& swapped, const string& note) {
    vector<pair<string,string> > labels;
    for (int i = 0; i < N; ++i)
        labels.push_back(make_pair(to_string(i), str(to_string(val[i]))));
    T.add(obj({{"marks", marks({{"is-current", one(cur)},
                                {"is-target", swapped},
                                {"is-visited", doneNodes}})},
               {"labels", obj(labels)},
               {"panels", obj({{"level order", arrI(val)}})},
               {"note", str(note)}}));
}

static void swapSubtrees(int a, int b) {
    // the subtrees rooted at a and b are mirror positions - swap them whole
    if (a >= N || b >= N) return;
    swap(val[a], val[b]);
    swapSubtrees(2 * a + 1, 2 * b + 1);
    swapSubtrees(2 * a + 2, 2 * b + 2);
}

static void invert(int i) {
    if (i >= N) return;
    frame(i, vector<int>(), "at node " + to_string(val[i]) + " - swap its two children");
    if (2 * i + 1 < N && 2 * i + 2 < N) {
        swapSubtrees(2 * i + 1, 2 * i + 2);
        frame(i, two(2 * i + 1, 2 * i + 2),
              "left and right subtrees of " + to_string(val[i]) + " have traded places");
    }
    doneNodes.push_back(i);
    invert(2 * i + 1);
    invert(2 * i + 2);
}

int main() {
    vector<int> original = val;
    frame(-1, vector<int>(), "invert means mirroring the tree left to right");
    invert(0);
    frame(-1, vector<int>(), "every node's children are swapped - the tree is mirrored");
    T.dump(cout, obj({{"nodes", completeNodes(original)}}), {{"inverted", arrI(val)}});
}
