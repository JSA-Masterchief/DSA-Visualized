// Lowest Common Ancestor of a BST
// https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/
//
// Walk down from the root. While both targets sit on the same side, the
// answer is further down that way. The first node that splits them - or
// that is one of them - is the lowest common ancestor.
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
    vector<int> val = {6, 2, 8, 0, 4, 7, 9};
    const int N = (int)val.size();
    const int p = 0, q = 4;
    Trace T;

    vector<int> path;
    vector<int> targets;
    for (int i = 0; i < N; ++i) if (val[i] == p || val[i] == q) targets.push_back(i);

    auto frame = [&](int cur, int lca, const string& note) {
        T.add(obj({{"marks", marks({{"is-current", one(cur)},
                                    {"is-visited", path},
                                    {"is-target", targets},
                                    {"is-queued", one(lca)}})},
                   {"panels", obj({{"looking for", arrI(two(p, q))},
                                   {"steps", num((long long)path.size())}})},
                   {"note", str(note)}}));
    };

    int i = 0, lca = -1;
    while (i < N) {
        frame(i, -1, "at node " + to_string(val[i]));
        if (p < val[i] && q < val[i]) {
            path.push_back(i);
            frame(i, -1, "both " + to_string(p) + " and " + to_string(q) + " are smaller - go left");
            i = 2 * i + 1;
        } else if (p > val[i] && q > val[i]) {
            path.push_back(i);
            frame(i, -1, "both " + to_string(p) + " and " + to_string(q) + " are larger - go right");
            i = 2 * i + 2;
        } else {
            lca = i;
            frame(i, i, "the targets split here (or one of them is this node) - " +
                        to_string(val[i]) + " is the lowest common ancestor");
            break;
        }
    }
    T.dump(cout, obj({{"nodes", completeNodes(val)}}),
           {{"p", num(p)}, {"q", num(q)}, {"lca", num(lca >= 0 ? val[lca] : -1)}});
}
