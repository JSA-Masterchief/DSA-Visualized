// Fenwick Tree: range update, point query
// https://leetcode.com/problems/range-sum-query-mutable/
//
// The usual Fenwick does point update and prefix query. Flipping it around:
// store a difference array in the tree, so "add v to [l,r]" becomes two
// point updates (+v at l, -v at r+1) and reading a[i] becomes a prefix sum.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static const int N = 8;
static int bit[N + 1];
static int base_[N] = {5, 3, 8, 1, 4, 7, 2, 6};

static void add(int i, int v) {
    for (++i; i <= N; i += i & (-i)) bit[i] += v;
}
static int prefix(int i) {
    int s = 0;
    for (++i; i > 0; i -= i & (-i)) s += bit[i];
    return s;
}

int main() {
    const int BLANK = INT_MIN;
    memset(bit, 0, sizeof(bit));

    auto frame = [&](const vector<int>& hot, const string& phase, const string& note) {
        vector<int> shown(N + 1, BLANK);
        for (int i = 1; i <= N; ++i) shown[i] = bit[i];
        shown[0] = 0;
        vector<string> vals;
        for (int i = 0; i < N; ++i) vals.push_back(to_string(base_[i] + prefix(i)));
        T.add(obj({{"cells", arrN(shown, BLANK)},
                   {"marks", marks({{"is-current", hot}})},
                   {"panels", obj({{"effective array", arrS(vals)},
                                   {"phase", str(phase)}})},
                   {"note", str(note)}}));
    };

    frame(vector<int>(), "start",
          "the tree stores a DIFFERENCE array, so a range add is two point updates and reading one element is a prefix sum");

    // range add +4 over [2,5]
    int l = 2, r = 5, v = 4;
    {
        vector<int> touched;
        for (int i = l + 1; i <= N; i += i & (-i)) { bit[i] += v; touched.push_back(i); }
        frame(touched, "range add",
              "+" + to_string(v) + " at index " + to_string(l) +
              " - that lifts every element from " + to_string(l) +
              " rightwards; the tree nodes covering it are updated");
    }
    {
        vector<int> touched;
        for (int i = r + 2; i <= N; i += i & (-i)) { bit[i] -= v; touched.push_back(i); }
        frame(touched, "range add",
              "-" + to_string(v) + " at index " + to_string(r + 1) +
              " - that cancels the lift from " + to_string(r + 1) +
              " onwards, leaving exactly [" + to_string(l) + "," + to_string(r) + "] raised");
    }

    // point queries
    int qs[3] = {1, 3, 6};
    for (int k = 0; k < 3; ++k) {
        int i = qs[k];
        vector<int> touched;
        int s = 0;
        for (int j = i + 1; j > 0; j -= j & (-j)) { s += bit[j]; touched.push_back(j); }
        frame(touched, "point query",
              "a[" + to_string(i) + "] = base " + to_string(base_[i]) + " + prefix(" +
              to_string(i) + ") = " + to_string(base_[i]) + " + " + to_string(s) + " = " +
              to_string(base_[i] + s) + " - read by walking " + to_string(touched.size()) +
              " node(s), not " + to_string(i + 1));
    }
    frame(vector<int>(), "done",
          "both the update and the read touched O(log n) nodes");

    cerr << "a[3] = " << base_[3] + prefix(3) << endl;
    vector<string> cl;
    cl.push_back("-");
    for (int i = 1; i <= N; ++i) cl.push_back("bit" + to_string(i));
    T.dump(cout, obj({{"rows", num(1)}, {"cols", num(N + 1)}, {"colLabels", arrS(cl)}}));
    return 0;
}

/*
time:  O(log n) per range update and per point query
space: O(n)

notes to self:
i & (-i) isolates the lowest set bit - that is the span each tree node
covers, and why both walks take log n steps.
*/
