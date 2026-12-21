// Maximum Depth of Binary Tree
// https://leetcode.com/problems/maximum-depth-of-binary-tree/
//
// depth(node) = 1 + the deeper of its two children. The recursion unwinds
// from the leaves back up, so each node only needs answers it already has.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static vector<int> val = {3, 9, 20, -1, -1, 15, 7};
static const int N = 7;
static Trace T;
static map<int,int> depthOf;
static vector<int> stackPath;

static bool exists(int i) { return i < N && val[i] != -1; }

static void frame(int cur, const string& note) {
    vector<int> solved;
    vector<pair<string,string> > labels;
    for (map<int,int>::iterator it = depthOf.begin(); it != depthOf.end(); ++it) {
        solved.push_back(it->first);
        labels.push_back(make_pair(to_string(it->first),
                                   str(to_string(val[it->first]) + " d" + to_string(it->second))));
    }
    T.add(obj({{"marks", marks({{"is-current", one(cur)}, {"is-visited", solved}})},
               {"labels", obj(labels)},
               {"panels", obj({{"depth so far", num(depthOf.empty() ? 0 : [&]{
                   int m = 0;
                   for (map<int,int>::iterator it = depthOf.begin(); it != depthOf.end(); ++it)
                       m = max(m, it->second);
                   return m; }())}})},
               {"note", str(note)}}));
}

static int depth(int i) {
    if (!exists(i)) return 0;
    frame(i, "enter node " + to_string(val[i]) + " - ask both children first");
    int l = depth(2 * i + 1);
    int r = depth(2 * i + 2);
    int d = 1 + max(l, r);
    depthOf[i] = d;
    frame(i, "node " + to_string(val[i]) + ": 1 + max(" + to_string(l) + ", " + to_string(r) +
             ") = " + to_string(d));
    return d;
}

int main() {
    int ans = depth(0);
    frame(-1, "maximum depth is " + to_string(ans));
    vector<string> js;
    for (int i = 0; i < N; ++i) {
        if (!exists(i)) continue;
        int parent = (i == 0) ? -1 : (i - 1) / 2;
        string side = (i == 0) ? "L" : ((i % 2 == 1) ? "L" : "R");
        js.push_back(obj({{"id", num(i)}, {"parent", num(parent)},
                          {"side", str(side)}, {"label", str(to_string(val[i]))}}));
    }
    T.dump(cout, obj({{"nodes", raw(js)}}), {{"depth", num(ans)}});
}
