// Merge Intervals
// https://leetcode.com/problems/merge-intervals/
//
// Sort by start time. Then each interval either overlaps the one being
// built - in which case just stretch its end - or it starts after it ends,
// and a new block begins. Sorting is what makes one pass enough.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<pair<int,int> > iv;
    iv.push_back(make_pair(1, 3));
    iv.push_back(make_pair(8, 10));
    iv.push_back(make_pair(2, 6));
    iv.push_back(make_pair(15, 18));
    iv.push_back(make_pair(9, 12));
    Trace T;

    vector<pair<int,int> > merged;
    auto bar = [&](int lo, int hi, int row, const string& cls, const string& label) {
        return obj({{"lo", num(lo)}, {"hi", num(hi)}, {"row", num(row)},
                    {"cls", str(cls)}, {"label", str(label)}});
    };
    auto frame = [&](int cur, const string& note) {
        vector<string> bars;
        // one lane per input interval: overlapping ones drawn on a shared
        // lane sit on top of each other and cannot be read
        for (size_t i = 0; i < iv.size(); ++i) {
            string cls = ((int)i == cur) ? "is-current" : "";
            bars.push_back(bar(iv[i].first, iv[i].second, (int)i, cls,
                               to_string(iv[i].first) + "-" + to_string(iv[i].second)));
        }
        for (size_t i = 0; i < merged.size(); ++i)
            bars.push_back(bar(merged[i].first, merged[i].second, (int)iv.size() + 1, "is-merged",
                               to_string(merged[i].first) + "-" + to_string(merged[i].second)));
        vector<string> mstr;
        for (size_t i = 0; i < merged.size(); ++i)
            mstr.push_back("[" + to_string(merged[i].first) + "," + to_string(merged[i].second) + "]");
        T.add(obj({{"bars", raw(bars)},
                   {"panels", obj({{"merged", arrS(mstr)}})},
                   {"note", str(note)}}));
    };

    frame(-1, "the input intervals, unsorted - row below will hold the merged result");
    sort(iv.begin(), iv.end());
    frame(-1, "sorted by start time - now one pass is enough");

    for (size_t i = 0; i < iv.size(); ++i) {
        frame((int)i, "look at [" + to_string(iv[i].first) + "," + to_string(iv[i].second) + "]");
        if (!merged.empty() && iv[i].first <= merged.back().second) {
            int before = merged.back().second;
            merged.back().second = max(merged.back().second, iv[i].second);
            frame((int)i, "it starts at " + to_string(iv[i].first) + ", before the current block ends at " +
                          to_string(before) + " - overlap, so stretch the end to " +
                          to_string(merged.back().second));
        } else {
            merged.push_back(iv[i]);
            frame((int)i, "no overlap with the previous block - start a new one");
        }
    }
    frame(-1, to_string(iv.size()) + " intervals collapsed into " + to_string(merged.size()));

    int lo = iv[0].first, hi = 0;
    for (size_t i = 0; i < iv.size(); ++i) hi = max(hi, iv[i].second);
    T.dump(cout, obj({{"min", num(lo)}, {"max", num(hi)}, {"width", num(440)}}),
           {{"mergedCount", num((long long)merged.size())}});
}
