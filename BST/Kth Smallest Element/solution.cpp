// Kth Smallest Element in a BST
// https://leetcode.com/problems/kth-smallest-element-in-a-bst/
//
// Inorder on a BST emits values in sorted order, so the kth value emitted
// is the answer - and the walk can stop the moment it is reached rather
// than traversing the whole tree.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static vector<int> val = {5, 3, 7, 2, 4, 6, 8};
static const int N = 7;
static const int K = 3;
static Trace T;
static vector<int> emitted;
static int answer = -1, answerNode = -1;

static void frame(int cur, const string& note) {
    vector<int> vals;
    for (size_t i = 0; i < emitted.size(); ++i) vals.push_back(val[emitted[i]]);
    T.add(obj({{"marks", marks({{"is-current", one(cur)},
                                {"is-visited", emitted},
                                {"is-target", one(answerNode)}})},
               {"panels", obj({{"emitted so far", arrI(vals)},
                               {"k", num(K)}})},
               {"note", str(note)}}));
}
static void inorder(int i) {
    if (i >= N || answer >= 0) return;
    frame(i, "enter " + to_string(val[i]) + " - go left first, smaller values come out first");
    inorder(2 * i + 1);
    if (answer >= 0) return;
    emitted.push_back(i);
    if ((int)emitted.size() == K) {
        answer = val[i]; answerNode = i;
        frame(i, "that is value number " + to_string(K) + " - the answer is " + to_string(answer) +
                 ", and the walk can stop right here");
        return;
    }
    frame(i, "emit " + to_string(val[i]) + " (" + to_string(emitted.size()) + " of " + to_string(K) + ")");
    inorder(2 * i + 2);
}
int main() {
    inorder(0);
    frame(-1, to_string(K) + "rd smallest is " + to_string(answer) +
              " - the rest of the tree was never visited");
    vector<string> js;
    for (int i = 0; i < N; ++i) {
        int parent = (i == 0) ? -1 : (i - 1) / 2;
        string side = (i == 0) ? "L" : ((i % 2 == 1) ? "L" : "R");
        js.push_back(obj({{"id", num(i)}, {"parent", num(parent)},
                          {"side", str(side)}, {"label", str(to_string(val[i]))}}));
    }
    T.dump(cout, obj({{"nodes", raw(js)}}), {{"k", num(K)}, {"answer", num(answer)}});
}
