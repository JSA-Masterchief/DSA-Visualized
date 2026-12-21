// Insert Interval
// https://leetcode.com/problems/insert-interval/
//
// The list is already sorted and disjoint, so it splits into three parts:
// intervals entirely before the new one, the run that overlaps it (which
// all merge into a single widened interval), and those entirely after.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    int S[] = {1, 3, 6, 8, 12};
    int E[] = {2, 5, 7, 10, 16};
    const int n = 5;
    int ns = 4, ne = 9;        // the interval being inserted
    Trace T;

    vector<pair<int,int> > out;
    vector<int> consumed;

    auto bar = [&](int lo, int hi, int row, const string& cls, const string& label) {
        return obj({{"lo", num(lo)}, {"hi", num(hi)}, {"row", num(row)},
                    {"cls", str(cls)}, {"label", str(label)}});
    };
    auto frame = [&](int cur, int curLo, int curHi, const string& note) {
        vector<string> bars;
        for (int i = 0; i < n; ++i) {
            string cls = "";
            for (size_t k = 0; k < consumed.size(); ++k) if (consumed[k] == i) cls = "is-dropped";
            if (i == cur && cls.empty()) cls = "is-current";
            bars.push_back(bar(S[i], E[i], i, cls, to_string(S[i]) + "-" + to_string(E[i])));
        }
        bars.push_back(bar(curLo, curHi, n + 1, "is-current",
                           "new " + to_string(curLo) + "-" + to_string(curHi)));
        for (size_t i = 0; i < out.size(); ++i)
            bars.push_back(bar(out[i].first, out[i].second, n + 3, "is-merged",
                               to_string(out[i].first) + "-" + to_string(out[i].second)));
        T.add(obj({{"bars", raw(bars)},
                   {"panels", obj({{"result count", num((long long)out.size())}})},
                   {"note", str(note)}}));
    };

    frame(-1, ns, ne, "the list is sorted and disjoint - three phases: before, overlapping, after");
    int i = 0;
    while (i < n && E[i] < ns) {
        out.push_back(make_pair(S[i], E[i]));
        frame(i, ns, ne, to_string(S[i]) + "-" + to_string(E[i]) + " ends before the new one starts - copy it through");
        ++i;
    }
    while (i < n && S[i] <= ne) {
        consumed.push_back(i);
        ns = min(ns, S[i]);
        ne = max(ne, E[i]);
        frame(i, ns, ne, to_string(S[i]) + "-" + to_string(E[i]) + " overlaps - absorb it, the new interval widens to " +
                         to_string(ns) + "-" + to_string(ne));
        ++i;
    }
    out.push_back(make_pair(ns, ne));
    frame(-1, ns, ne, "no more overlap - place the widened interval " + to_string(ns) + "-" + to_string(ne));
    while (i < n) {
        out.push_back(make_pair(S[i], E[i]));
        frame(i, ns, ne, to_string(S[i]) + "-" + to_string(E[i]) + " starts after - copy it through");
        ++i;
    }
    frame(-1, ns, ne, "done in one pass - " + to_string(out.size()) + " intervals out");

    int lo = INT_MAX, hi = INT_MIN;
    for (int k = 0; k < n; ++k) { lo = min(lo, S[k]); hi = max(hi, E[k]); }
    T.dump(cout, obj({{"min", num(lo)}, {"max", num(hi)}, {"width", num(440)}}),
           {{"resultCount", num((long long)out.size())}});
}
