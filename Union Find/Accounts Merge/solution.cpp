// Accounts Merge
// https://leetcode.com/problems/accounts-merge/
//
// Two accounts belong to the same person when they share any email, so
// union each account with the ones it shares an address with. The groups
// that come out are the merged identities.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static const int N = 6;
static int par[N];

static int findRoot(int x) { while (par[x] != x) x = par[x]; return x; }

int main() {
    // account index -> (name, emails)
    vector<string> names;
    vector<vector<string> > mails;
    names.push_back("John");  { vector<string> v; v.push_back("a"); v.push_back("b"); mails.push_back(v); }
    names.push_back("John");  { vector<string> v; v.push_back("b"); v.push_back("c"); mails.push_back(v); }
    names.push_back("Mary");  { vector<string> v; v.push_back("m"); mails.push_back(v); }
    names.push_back("John");  { vector<string> v; v.push_back("d"); mails.push_back(v); }
    names.push_back("Mary");  { vector<string> v; v.push_back("m"); v.push_back("n"); mails.push_back(v); }
    names.push_back("John");  { vector<string> v; v.push_back("c"); v.push_back("d"); mails.push_back(v); }

    int X[] = { 60, 180, 300, 420,  60, 300};
    int Y[] = { 55,  55,  55,  55, 165, 165};

    vector<pair<int,int> > edges;
    for (int i = 0; i < N; ++i)
        for (int j = i + 1; j < N; ++j) {
            bool share = false;
            for (size_t a = 0; a < mails[i].size() && !share; ++a)
                for (size_t b = 0; b < mails[j].size() && !share; ++b)
                    if (mails[i][a] == mails[j][b]) share = true;
            if (share) edges.push_back(make_pair(i, j));
        }
    for (int i = 0; i < N; ++i) par[i] = i;

    vector<int> merged;
    auto groups = [&]() {
        map<int, string> g;
        for (int i = 0; i < N; ++i) {
            int r = findRoot(i);
            g[r] += (g[r].empty() ? "" : ",") + to_string(i);
        }
        vector<string> v;
        for (map<int,string>::iterator it = g.begin(); it != g.end(); ++it)
            v.push_back("{" + it->second + "}");
        return v;
    };
    auto frame = [&](int e, const vector<int>& hot, const string& cls, const string& note) {
        vector<string> labels;
        for (int i = 0; i < N; ++i) {
            string m;
            for (size_t k = 0; k < mails[i].size(); ++k) m += mails[i][k];
            labels.push_back(names[i].substr(0, 1) + ":" + m);
        }
        T.add(obj({{"marks", marks({{cls, hot}})},
                   {"edgeMarks", marks({{"is-path", merged},
                                        {"is-active", e >= 0 ? one(e) : vector<int>()}})},
                   {"labels", arrS(labels)},
                   {"panels", obj({{"groups", arrS(groups())}})},
                   {"note", str(note)}}));
    };

    frame(-1, vector<int>(), "is-current",
          "each node is one account, labelled name:emails; an edge means they share an address");
    for (size_t e = 0; e < edges.size(); ++e) {
        int a = edges[e].first, b = edges[e].second;
        int ra = findRoot(a), rb = findRoot(b);
        frame((int)e, two(a, b), "is-current",
              "accounts " + to_string(a) + " and " + to_string(b) +
              " share an email, so they are the same person");
        if (ra == rb) {
            frame((int)e, two(a, b), "is-bad",
                  "already in the same group - nothing changes");
            continue;
        }
        par[rb] = ra;
        merged.push_back((int)e);
        frame((int)e, two(ra, rb), "is-found",
              "merge group " + to_string(rb) + " into group " + to_string(ra));
    }
    frame(-1, vector<int>(), "is-current",
          to_string(groups().size()) +
          " distinct people - note that the two Johns with no shared address stay separate unless a chain links them");

    cerr << "groups: " << groups().size() << endl;
    string xs = "[", ys = "[", es = "[";
    for (int i = 0; i < N; ++i) { if (i) { xs += ","; ys += ","; } xs += to_string(X[i]); ys += to_string(Y[i]); }
    xs += "]"; ys += "]";
    for (size_t i = 0; i < edges.size(); ++i) {
        if (i) es += ",";
        es += "[" + to_string(edges[i].first) + "," + to_string(edges[i].second) + "]";
    }
    es += "]";
    T.dump(cout, obj({{"n", num(N)}, {"x", xs}, {"y", ys}, {"edges", es},
                      {"width", num(480)}, {"height", num(220)}, {"r", num(24)}}));
    return 0;
}

/*
time:  O(A * L) to find the shared addresses, then near-linear unions
space: O(A * L)

notes to self:
the same NAME does not merge anything - only a shared email does. Two
different people may share a name, which is exactly the trap in this
problem.
*/
