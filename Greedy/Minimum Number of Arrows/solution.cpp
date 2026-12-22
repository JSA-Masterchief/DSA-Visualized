// Minimum Number of Arrows to Burst Balloons
// https://leetcode.com/problems/minimum-number-of-arrows-to-burst-balloons/
//
// Sort by right edge and always shoot at the current right edge. That arrow
// bursts every balloon it can reach; the next balloon that starts after it
// needs a new arrow. This is the interval-scheduling argument.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int main() {
    vector<pair<int,int> > b;
    b.push_back(make_pair(1, 6));
    b.push_back(make_pair(2, 8));
    b.push_back(make_pair(7, 12));
    b.push_back(make_pair(10, 16));
    b.push_back(make_pair(3, 5));
    b.push_back(make_pair(14, 18));
    sort(b.begin(), b.end(),
         [](const pair<int,int>& x, const pair<int,int>& y) { return x.second < y.second; });
    int n = (int)b.size();

    int lo = 0, hi = 0;
    for (int i = 0; i < n; ++i) hi = max(hi, b[i].second);

    vector<int> burst;
    vector<int> shots;
    auto frame = [&](int cur, int arrowAt, const string& note) {
        vector<string> bars;
        for (int i = 0; i < n; ++i) {
            string cls;
            if (find(burst.begin(), burst.end(), i) != burst.end()) cls = "is-done";
            else if (i == cur) cls = "is-current";
            bars.push_back(obj({{"lo", num(b[i].first)}, {"hi", num(b[i].second)},
                                {"row", num(i)}, {"cls", str(cls)},
                                {"label", str(to_string(b[i].first) + "-" + to_string(b[i].second))}}));
        }
        vector<string> sv;
        for (size_t i = 0; i < shots.size(); ++i) sv.push_back("x = " + to_string(shots[i]));
        T.add(obj({{"bars", raw(bars)},
                   {"panels", obj({{"arrows", arrS(sv)},
                                   {"arrow at", str(arrowAt == INT_MIN ? string("-")
                                                    : to_string(arrowAt))}})},
                   {"note", str(note)}}));
    };

    frame(-1, INT_MIN,
          "sorted by right edge - shooting at a balloon's right edge bursts the most that can still be reached");
    int arrows = 0, arrow = INT_MIN;
    for (int i = 0; i < n; ++i) {
        if (arrow == INT_MIN || b[i].first > arrow) {
            ++arrows;
            arrow = b[i].second;
            shots.push_back(arrow);
            burst.push_back(i);
            frame(i, arrow,
                  "balloon " + to_string(b[i].first) + "-" + to_string(b[i].second) +
                  " starts after the last arrow - fire a new one at its right edge, x = " +
                  to_string(arrow));
        } else {
            burst.push_back(i);
            frame(i, arrow,
                  "balloon " + to_string(b[i].first) + "-" + to_string(b[i].second) +
                  " still covers x = " + to_string(arrow) + " - the existing arrow bursts it too");
        }
    }
    frame(-1, arrow, to_string(arrows) + " arrows burst all " + to_string(n) + " balloons");

    cerr << "answer: " << arrows << endl;
    T.dump(cout, obj({{"count", num(n)}, {"min", num(lo)}, {"max", num(hi)}}),
           {{"answer", num(arrows)}});
    return 0;
}

/*
time:  O(n log n)
space: O(1)

notes to self:
sorting by right edge, not left. Sorting by left edge and shooting at the
left edge over-counts: a wide balloon that starts early can be burst much
later.
*/
