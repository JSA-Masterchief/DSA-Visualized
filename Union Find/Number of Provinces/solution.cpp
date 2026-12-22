// Number of Provinces
// https://leetcode.com/problems/number-of-provinces/
//
// Union every connected pair; the number of provinces is the number of
// roots left. Union by size keeps the trees shallow and path compression
// flattens them further, so find is effectively constant time.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static const int N = 7;
static int par[N], sz[N];
static int comps = N;

static int findRoot(int x) { while (par[x] != x) x = par[x]; return x; }

int main() {
    // adjacency pairs
    int E[][2] = {{0,1}, {1,2}, {3,4}, {5,6}, {4,3}, {2,0}};
    const int M = 6;
    int X[] = { 50, 130, 90, 240, 320, 400, 400};
    int Y[] = { 60,  60, 150,  60,  60,  60, 150};

    for (int i = 0; i < N; ++i) { par[i] = i; sz[i] = 1; }

    vector<int> usedEdges;
    auto frame = [&](int e, const vector<int>& hot, const string& cls, const string& note) {
        vector<string> labels;
        for (int i = 0; i < N; ++i)
            labels.push_back(to_string(i) + "->" + to_string(findRoot(i)));
        T.add(obj({{"marks", marks({{cls, hot}})},
                   {"edgeMarks", marks({{"is-path", usedEdges},
                                        {"is-active", e >= 0 ? one(e) : vector<int>()}})},
                   {"labels", arrS(labels)},
                   {"panels", obj({{"provinces", num(comps)}})},
                   {"note", str(note)}}));
    };

    frame(-1, vector<int>(), "is-current",
          "each label is node->its current root; start with " + to_string(N) +
          " separate provinces");
    for (int e = 0; e < M; ++e) {
        int a = E[e][0], b = E[e][1];
        int ra = findRoot(a), rb = findRoot(b);
        frame(e, two(a, b), "is-current",
              "edge " + to_string(a) + "-" + to_string(b) + ": roots are " + to_string(ra) +
              " and " + to_string(rb));
        if (ra == rb) {
            frame(e, two(ra, rb), "is-bad",
                  "same root already - this edge joins nothing new, the count does not change");
            continue;
        }
        if (sz[ra] < sz[rb]) swap(ra, rb);
        par[rb] = ra;
        sz[ra] += sz[rb];
        --comps;
        usedEdges.push_back(e);
        frame(e, two(ra, rb), "is-found",
              "attach the smaller tree (root " + to_string(rb) + ") under the larger (root " +
              to_string(ra) + ") - " + to_string(comps) + " province(s) left");
    }
    frame(-1, vector<int>(), "is-current",
          to_string(comps) + " provinces: that is how many roots remain");

    cerr << "answer: " << comps << endl;
    string xs = "[", ys = "[", es = "[";
    for (int i = 0; i < N; ++i) { if (i) { xs += ","; ys += ","; } xs += to_string(X[i]); ys += to_string(Y[i]); }
    xs += "]"; ys += "]";
    for (int i = 0; i < M; ++i) {
        if (i) es += ",";
        es += "[" + to_string(E[i][0]) + "," + to_string(E[i][1]) + "]";
    }
    es += "]";
    T.dump(cout, obj({{"n", num(N)}, {"x", xs}, {"y", ys}, {"edges", es},
                      {"width", num(460)}, {"height", num(200)}}),
           {{"answer", num(comps)}});
    return 0;
}

/*
time:  near O(M) with union by size - the inverse Ackermann factor never
       exceeds 5 for any realistic input
space: O(N)

notes to self:
attaching the SMALLER tree under the larger is what bounds the depth; doing
it the other way round can build a chain.
*/
