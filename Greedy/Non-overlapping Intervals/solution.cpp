// Non-overlapping Intervals
// https://leetcode.com/problems/non-overlapping-intervals/
//
// Sort by END time, not start. Always keeping the interval that finishes
// earliest leaves the most room for everything after it - the classic
// activity-selection exchange argument. Everything that clashes with the
// kept one is removed.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<pair<int,int> > iv;    // stored as (end, start) to sort by end
    int S[] = {1, 2, 3, 1, 8, 5};
    int E[] = {4, 3, 6, 2, 10, 7};
    const int n = 6;
    for (int i = 0; i < n; ++i) iv.push_back(make_pair(E[i], S[i]));
    Trace T;

    sort(iv.begin(), iv.end());
    vector<int> kept, dropped;

    auto bar = [&](int lo, int hi, int row, const string& cls, const string& label) {
        return obj({{"lo", num(lo)}, {"hi", num(hi)}, {"row", num(row)},
                    {"cls", str(cls)}, {"label", str(label)}});
    };
    auto frame = [&](int cur, const string& note) {
        vector<string> bars;
        for (int i = 0; i < n; ++i) {
            string cls = "";
            for (size_t k = 0; k < kept.size(); ++k) if (kept[k] == i) cls = "is-merged";
            for (size_t k = 0; k < dropped.size(); ++k) if (dropped[k] == i) cls = "is-dropped";
            if (i == cur && cls.empty()) cls = "is-current";
            bars.push_back(bar(iv[i].second, iv[i].first, i, cls,
                               to_string(iv[i].second) + "-" + to_string(iv[i].first)));
        }
        T.add(obj({{"bars", raw(bars)},
                   {"panels", obj({{"kept", num((long long)kept.size())},
                                   {"removed", num((long long)dropped.size())}})},
                   {"note", str(note)}}));
    };

    frame(-1, "sorted by END time - finishing early leaves the most room for what follows");
    int lastEnd = INT_MIN;
    for (int i = 0; i < n; ++i) {
        frame(i, "consider " + to_string(iv[i].second) + "-" + to_string(iv[i].first) +
                 " (last kept ends at " + (lastEnd == INT_MIN ? string("nothing") : to_string(lastEnd)) + ")");
        if (iv[i].second >= lastEnd) {
            kept.push_back(i);
            lastEnd = iv[i].first;
            frame(i, "it starts at or after " + to_string(iv[i].second) +
                     " - no clash, keep it; the next one must start at " + to_string(lastEnd) + " or later");
        } else {
            dropped.push_back(i);
            frame(i, "it overlaps the kept interval - remove it (removing the later-ending one is never worse)");
        }
    }
    frame(-1, "removed " + to_string(dropped.size()) + " interval(s) to leave " +
              to_string(kept.size()) + " non-overlapping");

    int lo = INT_MAX, hi = INT_MIN;
    for (int i = 0; i < n; ++i) { lo = min(lo, iv[i].second); hi = max(hi, iv[i].first); }
    T.dump(cout, obj({{"min", num(lo)}, {"max", num(hi)}, {"width", num(440)}}),
           {{"removed", num((long long)dropped.size())}});
}
