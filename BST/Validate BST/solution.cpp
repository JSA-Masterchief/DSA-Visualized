// Validate Binary Search Tree
// https://leetcode.com/problems/validate-binary-search-tree/
//
// Checking only node > left child and node < right child is the classic
// wrong answer: it misses values that break the rule further up the tree.
// Every node actually has to fit inside a (low, high) range inherited from
// its ancestors, which narrows on the way down.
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

static vector<int> val = {8, 3, 10, 1, 12, 9, 14};
static const int N = 7;
static Trace T;
static vector<int> okNodes;
static bool valid = true;

static string bound(long long v, bool inf) { return inf ? string("inf") : to_string(v); }

static void frame(int cur, int bad, const string& note) {
    T.add(obj({{"marks", marks({{"is-current", one(cur)},
                                {"is-visited", okNodes},
                                {"is-target", one(bad)}})},
               {"panels", obj({{"valid so far", boolean(valid)}})},
               {"note", str(note)}}));
}

static bool check(int i, long long lo, bool loInf, long long hi, bool hiInf) {
    if (i >= N) return true;
    string range = "(" + (loInf ? string("-inf") : to_string(lo)) + ", " +
                   (hiInf ? string("+inf") : to_string(hi)) + ")";
    frame(i, -1, "node " + to_string(val[i]) + " must lie in " + range);
    if ((!loInf && val[i] <= lo) || (!hiInf && val[i] >= hi)) {
        valid = false;
        frame(-1, i, "node " + to_string(val[i]) + " breaks " + range +
                     " - it is on the wrong side of an ancestor, so this is not a BST");
        return false;
    }
    okNodes.push_back(i);
    frame(i, -1, to_string(val[i]) + " fits - now the left child must be below " +
                 to_string(val[i]) + ", the right child above it");
    if (!check(2 * i + 1, lo, loInf, val[i], false)) return false;
    if (!check(2 * i + 2, val[i], false, hi, hiInf)) return false;
    return true;
}

int main() {
    bool ok = check(0, 0, true, 0, true);
    frame(-1, -1, ok ? "every node respected its range - valid BST"
                     : "a node escaped its inherited range - not a valid BST");
    T.dump(cout, obj({{"nodes", completeNodes(val)}}), {{"isValid", boolean(ok)}});
}
