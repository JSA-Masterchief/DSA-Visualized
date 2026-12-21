// Koko Eating Bananas
// https://leetcode.com/problems/koko-eating-bananas/
//
// The search space is not the array - it is the ANSWER. Eating speed is
// monotone: if speed s finishes in time, so does every speed above it. So
// binary search the speed and test each candidate by simulation.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> piles = {12, 5, 9, 4, 8};
    const int H = 7;
    Trace T;

    int hi = 0;
    for (size_t i = 0; i < piles.size(); ++i) hi = max(hi, piles[i]);
    const int MAXS = hi;

    auto hoursAt = [&](int s) {
        long long h = 0;
        for (size_t i = 0; i < piles.size(); ++i) h += (piles[i] + s - 1) / s;
        return h;
    };
    vector<int> speeds;
    for (int s = 1; s <= MAXS; ++s) speeds.push_back(s);

    auto frame = [&](int lo, int mid, int high, const vector<int>& dropped, const string& note) {
        vector<pair<int,int> > loC, midC, hiC, dead;
        if (lo >= 1) loC.push_back(make_pair(0, lo - 1));
        if (mid >= 1) midC.push_back(make_pair(0, mid - 1));
        if (high >= 1) hiC.push_back(make_pair(0, high - 1));
        for (size_t i = 0; i < dropped.size(); ++i) dead.push_back(make_pair(0, dropped[i] - 1));
        vector<vector<int> > rows; rows.push_back(speeds);
        T.add(obj({{"cells", grid(rows)},
                   {"marks", marksP({{"is-block", dead}, {"is-src", loC},
                                     {"is-current", midC}, {"is-done", hiC}})},
                   {"panels", obj({{"piles", arrI(piles)}, {"hours allowed", num(H)}})},
                   {"note", str(note)}}));
    };

    int lo = 1; hi = MAXS;
    vector<int> dropped;
    frame(lo, -1, hi, dropped, "candidate speeds 1.." + to_string(MAXS) +
          " - faster is always at least as good, so the space is sorted");
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        long long h = hoursAt(mid);
        frame(lo, mid, hi, dropped, "try speed " + to_string(mid) + ": needs " + to_string(h) +
                                    " hour(s), allowed " + to_string(H));
        if (h <= H) {
            for (int s = mid + 1; s <= hi; ++s) dropped.push_back(s);
            hi = mid;
            frame(lo, mid, hi, dropped, "fast enough - every speed above " + to_string(mid) +
                                        " also works, so none of them can be the minimum");
        } else {
            for (int s = lo; s <= mid; ++s) dropped.push_back(s);
            lo = mid + 1;
            frame(lo, mid, hi, dropped, "too slow - " + to_string(mid) +
                                        " and everything below it is impossible");
        }
    }
    frame(lo, lo, hi, dropped, "slowest workable speed is " + to_string(lo) + " (" +
                               to_string(hoursAt(lo)) + " hours)");

    vector<string> cl;
    for (int s = 1; s <= MAXS; ++s) cl.push_back(to_string(s));
    T.dump(cout, obj({{"rows", num(1)}, {"cols", num(MAXS)}, {"colLabels", arrS(cl)}}),
           {{"hours", num(H)}, {"answer", num(lo)}});
}
