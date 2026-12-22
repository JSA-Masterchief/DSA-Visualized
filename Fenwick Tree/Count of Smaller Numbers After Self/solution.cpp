// Count of Smaller Numbers After Self
// https://leetcode.com/problems/count-of-smaller-numbers-after-self/
//
// Walk the array from the RIGHT, keeping a Fenwick tree over the value
// range. Before inserting a value, the tree already holds exactly the
// elements to its right - so a prefix query counts the smaller ones.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static const int V = 8;    // values are 1..V after compression
static int bit[V + 1];

static void add(int i, int v) { for (; i <= V; i += i & (-i)) bit[i] += v; }
static int query(int i) { int s = 0; for (; i > 0; i -= i & (-i)) s += bit[i]; return s; }

int main() {
    vector<int> a;
    int input[] = {5, 2, 6, 1, 7, 3};
    for (int i = 0; i < 6; ++i) a.push_back(input[i]);
    int n = (int)a.size();
    const int BLANK = INT_MIN;

    memset(bit, 0, sizeof(bit));
    vector<int> counts(n, BLANK);

    auto frame = [&](int i, const vector<int>& touched, const string& cls, const string& note) {
        vector<int> shown(V + 1, BLANK);
        for (int k = 1; k <= V; ++k) shown[k] = bit[k];
        shown[0] = 0;
        vector<string> ans;
        for (int k = 0; k < n; ++k)
            ans.push_back(counts[k] == BLANK ? "?" : to_string(counts[k]));
        T.add(obj({{"cells", arrN(shown, BLANK)},
                   {"marks", marks({{cls, touched}})},
                   {"panels", obj({{"array", str("5 2 6 1 7 3")},
                                   {"answers", arrS(ans)},
                                   {"at index", str(i < 0 ? string("-") : to_string(i))}})},
                   {"note", str(note)}}));
    };

    frame(-1, vector<int>(), "is-current",
          "scan from the right; the tree holds only the values already passed, which are exactly the ones to the right");
    for (int i = n - 1; i >= 0; --i) {
        int v = a[i];
        vector<int> touched;
        int s = 0;
        for (int j = v - 1; j > 0; j -= j & (-j)) { s += bit[j]; touched.push_back(j); }
        counts[i] = s;
        frame(i, touched, "is-compare",
              "a[" + to_string(i) + "] = " + to_string(v) + " - count everything already inserted below " +
              to_string(v) + ": prefix(" + to_string(v - 1) + ") = " + to_string(s));
        touched.clear();
        for (int j = v; j <= V; j += j & (-j)) { bit[j] += 1; touched.push_back(j); }
        frame(i, touched, "is-current",
              "now insert " + to_string(v) + " itself, updating " + to_string(touched.size()) +
              " tree node(s)");
    }
    frame(-1, vector<int>(), "is-current",
          "every answer found in O(log n) rather than by scanning the tail each time");

    // brute force check
    vector<int> brute(n, 0);
    for (int i = 0; i < n; ++i)
        for (int j = i + 1; j < n; ++j) if (a[j] < a[i]) brute[i]++;
    cerr << "answer:"; for (int i = 0; i < n; ++i) cerr << " " << counts[i];
    cerr << " | brute:"; for (int i = 0; i < n; ++i) cerr << " " << brute[i];
    cerr << endl;

    vector<string> cl;
    cl.push_back("-");
    for (int k = 1; k <= V; ++k) cl.push_back("bit" + to_string(k));
    T.dump(cout, obj({{"rows", num(1)}, {"cols", num(V + 1)}, {"colLabels", arrS(cl)}}));
    return 0;
}

/*
time:  O(n log V)
space: O(V)

notes to self:
the query is prefix(v-1), not prefix(v) - equal values are not "smaller".
And the query must happen BEFORE the insert, or the element counts itself.
*/
