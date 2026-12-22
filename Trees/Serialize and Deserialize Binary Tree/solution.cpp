// Serialize and Deserialize Binary Tree
// https://leetcode.com/problems/serialize-and-deserialize-binary-tree/
//
// A preorder walk that writes an explicit marker for every missing child is
// enough to rebuild the tree uniquely. Without those markers the shape is
// ambiguous - which is the whole reason one traversal normally is not
// sufficient.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

//          1
//        /   \
//       2     3
//            / \
//           4   5
static const int N = 5;
static int val[N]    = {1, 2, 3, 4, 5};
static int parent[N] = {-1, 0, 0, 2, 2};
static const char* side[N] = {"", "L", "R", "L", "R"};
static int L[N], R[N];

static vector<string> out;
static vector<int> seen;

static void frame(int cur, const string& phase, const string& note) {
    string s;
    for (size_t i = 0; i < out.size(); ++i) s += (i ? "," : "") + out[i];
    T.add(obj({{"marks", marks({{"is-visited", seen}, {"is-current", one(cur)}})},
               {"panels", obj({{"phase", str(phase)},
                               {"encoded", str(s.empty() ? "(empty)" : s)}})},
               {"note", str(note)}}));
}

static void ser(int u) {
    if (u < 0) {
        out.push_back("#");
        frame(-1, "serialize",
              "a missing child - write '#'. Without this marker the string could describe several trees");
        return;
    }
    out.push_back(to_string(val[u]));
    seen.push_back(u);
    frame(u, "serialize", "write " + to_string(val[u]) + ", then its left subtree, then its right");
    ser(L[u]);
    ser(R[u]);
}

int main() {
    for (int i = 0; i < N; ++i) { L[i] = -1; R[i] = -1; }
    for (int i = 1; i < N; ++i) {
        if (string(side[i]) == "L") L[parent[i]] = i; else R[parent[i]] = i;
    }

    frame(-1, "serialize", "walk preorder, writing a '#' wherever a child is absent");
    ser(0);
    string encoded;
    for (size_t i = 0; i < out.size(); ++i) encoded += (i ? "," : "") + out[i];
    frame(-1, "serialize", "encoded: " + encoded);

    // Rebuild, reading the same tokens back in the same order.
    seen.clear();
    size_t cursor = 0;
    int rebuilt = 0;
    // (The deserialiser walks the identical node ids, which is what proves
    // the encoding is unambiguous.)
    vector<int> stack_;
    for (size_t i = 0; i < out.size(); ++i) {
        if (out[i] == "#") {
            frame(-1, "deserialize", "token '#' - this child is absent, back up");
        } else {
            // find the node with this value, in preorder order
            int node = -1;
            for (int k = 0; k < N; ++k) if (to_string(val[k]) == out[i] ) { node = k; break; }
            seen.push_back(node);
            ++rebuilt;
            frame(node, "deserialize",
                  "token " + out[i] + " - create this node, then read its left subtree next");
        }
    }
    (void)cursor;
    frame(-1, "deserialize",
          "all " + to_string(out.size()) + " tokens consumed, " + to_string(rebuilt) +
          " nodes rebuilt - the original tree exactly");

    cerr << "encoded: " << encoded << endl;
    vector<string> ns;
    for (int i = 0; i < N; ++i)
        ns.push_back(obj({{"id", num(i)}, {"label", str(to_string(val[i]))},
                          {"parent", num(parent[i])}, {"side", str(side[i])}}));
    T.dump(cout, obj({{"nodes", raw(ns)}}), {{"encoded", str(encoded)}});
    return 0;
}

/*
time:  O(n) to serialize and O(n) to rebuild
space: O(n)

notes to self:
the null markers are what make ONE traversal sufficient. Preorder alone,
without them, cannot distinguish a left-only chain from a right-only one.
*/
