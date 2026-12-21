// Diameter of Binary Tree
// https://leetcode.com/problems/diameter-of-binary-tree/
//
// The longest path between any two nodes need not pass through the root.
// At each node the best path THROUGH it is leftHeight + rightHeight, so
// one height computation can record the diameter as a side effect.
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

static vector<int> val = {1, 2, 3, 4, 5, 6, 7};
static const int N = 7;
static Trace T;
static map<int,int> height;
static int best = 0, bestNode = -1;

static void frame(int cur, const string& note) {
    vector<int> solved;
    vector<pair<string,string> > labels;
    for (map<int,int>::iterator it = height.begin(); it != height.end(); ++it) {
        solved.push_back(it->first);
        labels.push_back(make_pair(to_string(it->first),
                                   str(to_string(val[it->first]) + " h" + to_string(it->second))));
    }
    T.add(obj({{"marks", marks({{"is-current", one(cur)}, {"is-visited", solved},
                                {"is-target", one(bestNode)}})},
               {"labels", obj(labels)},
               {"panels", obj({{"best diameter", num(best)}})},
               {"note", str(note)}}));
}
static int h(int i) {
    if (i >= N) return 0;
    frame(i, "enter node " + to_string(val[i]) + " - need both child heights first");
    int l = h(2 * i + 1), r = h(2 * i + 2);
    if (l + r > best) {
        best = l + r; bestNode = i;
        height[i] = 1 + max(l, r);
        frame(i, "path through " + to_string(val[i]) + " is " + to_string(l) + " + " +
                 to_string(r) + " = " + to_string(l + r) + " edges - a new best diameter");
    } else {
        height[i] = 1 + max(l, r);
        frame(i, "path through " + to_string(val[i]) + " is " + to_string(l + r) +
                 " edges - not better than " + to_string(best));
    }
    return height[i];
}
int main() {
    h(0);
    frame(-1, "diameter is " + to_string(best) + " edges, through node " + to_string(val[bestNode]) +
              " - note it does not have to pass through the root");
    T.dump(cout, obj({{"nodes", completeNodes(val)}}), {{"diameter", num(best)}});
}
