// Balanced Binary Tree
// https://leetcode.com/problems/balanced-binary-tree/
//
// Calling height() at every node from a separate isBalanced() walk is
// O(n^2). Instead let the height function itself report failure - once any
// subtree is unbalanced the answer is already known and the recursion can
// stop measuring.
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

// deliberately lopsided: 3 has a long left spine, 20 is a leaf
static vector<int> val = {1, 2, 3, 4, -1, -1, -1, 8, -1, -1, -1, -1, -1, -1, -1};
static const int N = 15;
static Trace T;
static map<int,int> height;
static int culprit = -1;

static bool exists(int i) { return i < N && val[i] != -1; }
static void frame(int cur, const string& note) {
    vector<int> solved;
    vector<pair<string,string> > labels;
    for (map<int,int>::iterator it = height.begin(); it != height.end(); ++it) {
        solved.push_back(it->first);
        labels.push_back(make_pair(to_string(it->first),
                                   str(to_string(val[it->first]) + " h" + to_string(it->second))));
    }
    T.add(obj({{"marks", marks({{"is-current", one(cur)}, {"is-visited", solved},
                                {"is-target", one(culprit)}})},
               {"labels", obj(labels)},
               {"panels", obj({{"balanced so far", boolean(culprit < 0)}})},
               {"note", str(note)}}));
}
static int h(int i) {
    if (!exists(i)) return 0;
    frame(i, "measure the subtree at " + to_string(val[i]));
    int l = h(2 * i + 1);
    if (l < 0) return -1;
    int r = h(2 * i + 2);
    if (r < 0) return -1;
    if (abs(l - r) > 1) {
        culprit = i;
        frame(i, "children of " + to_string(val[i]) + " differ by " + to_string(abs(l - r)) +
                 " (" + to_string(l) + " vs " + to_string(r) +
                 ") - more than 1, so the tree is unbalanced; stop here");
        return -1;
    }
    height[i] = 1 + max(l, r);
    frame(i, to_string(val[i]) + ": children " + to_string(l) + " and " + to_string(r) +
             " differ by at most 1 - height " + to_string(height[i]));
    return height[i];
}
int main() {
    bool ok = h(0) >= 0;
    frame(-1, ok ? "every node is balanced" :
                   "unbalanced at " + to_string(val[culprit]) +
                   " - and the single pass stopped as soon as that was known");
    vector<string> js;
    for (int i = 0; i < N; ++i) {
        if (!exists(i)) continue;
        int parent = (i == 0) ? -1 : (i - 1) / 2;
        string side = (i == 0) ? "L" : ((i % 2 == 1) ? "L" : "R");
        js.push_back(obj({{"id", num(i)}, {"parent", num(parent)},
                          {"side", str(side)}, {"label", str(to_string(val[i]))}}));
    }
    T.dump(cout, obj({{"nodes", raw(js)}}), {{"balanced", boolean(ok)}});
}
