// Satisfiability of Equality Equations
// https://leetcode.com/problems/satisfiability-of-equality-equations/
//
// Process all the "==" first, merging the variables into groups. Then every
// "!=" is a simple check: if its two sides ended up in the same group, the
// system contradicts itself.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static const int N = 6;    // variables a..f
static int par[N];

static int findRoot(int x) { while (par[x] != x) x = par[x]; return x; }

int main() {
    // (left, op, right)
    struct Eq { char a; bool eq; char b; };
    Eq eqs[] = {
        {'a', true,  'b'},
        {'b', true,  'c'},
        {'d', true,  'e'},
        {'a', false, 'd'},
        {'c', true,  'f'},
        {'f', false, 'a'}
    };
    const int M = 6;
    int X[] = { 60, 160, 260, 380, 460, 160};
    int Y[] = { 60,  60,  60,  60, 150, 160};

    for (int i = 0; i < N; ++i) par[i] = i;

    vector<int> usedEdges;
    vector<pair<int,int> > edges;
    for (int i = 0; i < M; ++i) edges.push_back(make_pair(eqs[i].a - 'a', eqs[i].b - 'a'));

    auto groups = [&]() {
        map<int,string> g;
        for (int i = 0; i < N; ++i) g[findRoot(i)] += string(1, (char)('a' + i));
        vector<string> v;
        for (map<int,string>::iterator it = g.begin(); it != g.end(); ++it)
            v.push_back("{" + it->second + "}");
        return v;
    };
    auto frame = [&](int e, const vector<int>& hot, const string& cls, const string& note) {
        vector<string> labels;
        for (int i = 0; i < N; ++i) labels.push_back(string(1, (char)('a' + i)));
        T.add(obj({{"marks", marks({{cls, hot}})},
                   {"edgeMarks", marks({{"is-path", usedEdges},
                                        {"is-active", e >= 0 ? one(e) : vector<int>()}})},
                   {"labels", arrS(labels)},
                   {"panels", obj({{"groups", arrS(groups())}})},
                   {"note", str(note)}}));
    };

    frame(-1, vector<int>(), "is-current",
          "pass 1: merge everything joined by '=='. The '!=' checks have to wait until the groups are final");
    for (int i = 0; i < M; ++i) {
        if (!eqs[i].eq) continue;
        int a = eqs[i].a - 'a', b = eqs[i].b - 'a';
        int ra = findRoot(a), rb = findRoot(b);
        if (ra == rb) {
            frame(i, two(a, b), "is-current",
                  string(1, eqs[i].a) + " == " + string(1, eqs[i].b) +
                  " - already in the same group");
            continue;
        }
        par[rb] = ra;
        usedEdges.push_back(i);
        frame(i, two(a, b), "is-found",
              string(1, eqs[i].a) + " == " + string(1, eqs[i].b) + " - merge the two groups");
    }
    bool ok = true;
    for (int i = 0; i < M && ok; ++i) {
        if (eqs[i].eq) continue;
        int a = eqs[i].a - 'a', b = eqs[i].b - 'a';
        bool same = (findRoot(a) == findRoot(b));
        if (same) {
            ok = false;
            frame(i, two(a, b), "is-bad",
                  string(1, eqs[i].a) + " != " + string(1, eqs[i].b) +
                  " - but they ended up in the same group, so the system contradicts itself");
        } else {
            frame(i, two(a, b), "is-current",
                  string(1, eqs[i].a) + " != " + string(1, eqs[i].b) +
                  " - different groups, so this is satisfiable");
        }
    }
    frame(-1, vector<int>(), ok ? "is-found" : "is-bad",
          ok ? "every inequality holds - the system is satisfiable"
             : "an inequality was violated - no assignment can work");

    cerr << "answer: " << (ok ? "true" : "false") << endl;
    string xs = "[", ys = "[", es = "[";
    for (int i = 0; i < N; ++i) { if (i) { xs += ","; ys += ","; } xs += to_string(X[i]); ys += to_string(Y[i]); }
    xs += "]"; ys += "]";
    for (size_t i = 0; i < edges.size(); ++i) {
        if (i) es += ",";
        es += "[" + to_string(edges[i].first) + "," + to_string(edges[i].second) + "]";
    }
    es += "]";
    vector<string> labels;
    for (int i = 0; i < N; ++i) labels.push_back(string(1, (char)('a' + i)));
    T.dump(cout, obj({{"n", num(N)}, {"x", xs}, {"y", ys}, {"edges", es},
                      {"labels", arrS(labels)}, {"width", num(520)}, {"height", num(205)}}),
           {{"answer", boolean(ok)}});
    return 0;
}

/*
time:  near linear in the number of equations
space: O(variables)

notes to self:
the two passes cannot be interleaved - checking a '!=' before all the '=='
have been merged can pass something that a later merge would contradict.
*/
