// Counting Sort
// https://leetcode.com/problems/sort-an-array/
//
// No comparisons at all. Count how many of each value there are, turn the
// counts into running positions, then place each element straight into its
// slot - walking the input backwards, which is what makes it stable.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static const int K = 8;   // values are 0..K-1

vector<int> solve(const vector<int>& a) {
    vector<int> cnt(K, 0), out(a.size());
    for (size_t i = 0; i < a.size(); ++i) cnt[a[i]]++;
    for (int v = 1; v < K; ++v) cnt[v] += cnt[v - 1];
    for (int i = (int)a.size() - 1; i >= 0; --i) out[--cnt[a[i]]] = a[i];
    return out;
}

int main() {
    vector<int> a;
    int raw[] = {4, 2, 7, 1, 4, 0, 2, 4, 6, 1};
    for (int i = 0; i < 10; ++i) a.push_back(raw[i]);
    int n = (int)a.size();
    const int BLANK = INT_MIN;

    vector<int> cnt(K, 0), out(n, BLANK);

    auto frame = [&](const vector<int>& hotCnt, const vector<int>& hotOut, const string& phase,
                     const string& note) {
        vector<string> cv;
        for (int v = 0; v < K; ++v) cv.push_back(to_string(v) + ": " + to_string(cnt[v]));
        T.add(obj({{"cells", arrN(out, BLANK)},
                   {"marks", marks({{"is-current", hotOut}})},
                   {"panels", obj({{phase, arrS(cv)},
                                   {"input", str("4 2 7 1 4 0 2 4 6 1")}})},
                   {"note", str(note)}}));
        (void)hotCnt;
    };

    frame(vector<int>(), vector<int>(), "counts",
          "values are known to be 0.." + to_string(K - 1) + ", so they can be counted instead of compared");
    for (int i = 0; i < n; ++i) {
        cnt[a[i]]++;
        frame(one(a[i]), vector<int>(), "counts",
              "saw " + to_string(a[i]) + " - its count is now " + to_string(cnt[a[i]]));
    }
    for (int v = 1; v < K; ++v) {
        cnt[v] += cnt[v - 1];
        frame(one(v), vector<int>(), "running totals",
              "count[" + to_string(v) + "] += count[" + to_string(v - 1) + "] = " + to_string(cnt[v]) +
              " - this is now 'how many values are <= " + to_string(v) + "'");
    }
    frame(vector<int>(), vector<int>(), "running totals",
          "each running total is one past where that value's block ends");
    for (int i = n - 1; i >= 0; --i) {
        int v = a[i];
        int pos = --cnt[v];
        out[pos] = v;
        frame(one(v), one(pos), "running totals",
              "place input[" + to_string(i) + "] = " + to_string(v) + " at index " + to_string(pos) +
              " and step its counter back");
    }
    frame(vector<int>(), vector<int>(), "running totals",
          "sorted without a single comparison, in O(n + k)");

    vector<int> chk = solve(a);
    cerr << "answer:"; for (size_t i = 0; i < chk.size(); ++i) cerr << " " << chk[i]; cerr << endl;
    vector<string> cl;
    for (int i = 0; i < n; ++i) cl.push_back(to_string(i));
    T.dump(cout, obj({{"rows", num(1)}, {"cols", num(n)}, {"colLabels", arrS(cl)}}));
    return 0;
}

/*
time:  O(n + k)
space: O(n + k)

notes to self:
the placement loop runs backwards. Forwards still sorts, but equal elements
come out in reverse order, so the sort is no longer stable - which matters
the moment this is used as a radix-sort pass.
*/
