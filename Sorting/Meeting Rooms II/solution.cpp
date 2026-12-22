// Meeting Rooms II
// https://leetcode.com/problems/meeting-rooms-ii/
//
// Rooms needed = the largest number of meetings overlapping at any instant.
// Sort the starts and the ends separately and sweep: a start takes a room,
// an end frees one. The peak is the answer.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int solve(vector<pair<int,int> > iv) {
    int n = (int)iv.size();
    vector<int> s(n), e(n);
    for (int i = 0; i < n; ++i) { s[i] = iv[i].first; e[i] = iv[i].second; }
    sort(s.begin(), s.end()); sort(e.begin(), e.end());
    int i = 0, j = 0, cur = 0, best = 0;
    while (i < n) {
        if (s[i] < e[j]) { ++cur; ++i; best = max(best, cur); }
        else { --cur; ++j; }
    }
    return best;
}

int main() {
    vector<pair<int,int> > iv;
    iv.push_back(make_pair(0, 30));
    iv.push_back(make_pair(5, 10));
    iv.push_back(make_pair(15, 20));
    iv.push_back(make_pair(6, 12));
    iv.push_back(make_pair(25, 35));
    int n = (int)iv.size();

    vector<int> s(n), e(n);
    for (int i = 0; i < n; ++i) { s[i] = iv[i].first; e[i] = iv[i].second; }
    sort(s.begin(), s.end()); sort(e.begin(), e.end());

    int lo = 0, hi = 0;
    for (int i = 0; i < n; ++i) hi = max(hi, iv[i].second);

    int cur = 0, best = 0;
    auto frame = [&](int t, int active, const string& note) {
        vector<string> bars;
        for (int i = 0; i < n; ++i) {
            bool live = (t >= 0 && iv[i].first <= t && t < iv[i].second);
            bars.push_back(obj({{"lo", num(iv[i].first)}, {"hi", num(iv[i].second)},
                                {"row", num(i)},
                                {"cls", str(live ? "is-current" : "")},
                                {"label", str(to_string(iv[i].first) + "-" + to_string(iv[i].second))}}));
        }
        T.add(obj({{"bars", raw(bars)},
                   {"panels", obj({{"time", str(t < 0 ? string("-") : to_string(t))},
                                   {"rooms in use", num(active)},
                                   {"peak", num(best)}})},
                   {"note", str(note)}}));
    };

    frame(-1, 0, "rooms needed = the most meetings overlapping at any one instant");
    int i = 0, j = 0;
    while (i < n) {
        if (s[i] < e[j]) {
            ++cur;
            best = max(best, cur);
            frame(s[i], cur,
                  "a meeting starts at " + to_string(s[i]) + " before the earliest end (" +
                  to_string(e[j]) + ") - take another room, " + to_string(cur) + " now in use");
            ++i;
        } else {
            --cur;
            frame(e[j], cur,
                  "a meeting ends at " + to_string(e[j]) + " - free a room, " + to_string(cur) +
                  " now in use");
            ++j;
        }
    }
    frame(-1, cur, "peak overlap was " + to_string(best) + " - that many rooms are required");

    cerr << "answer: " << solve(iv) << endl;
    T.dump(cout, obj({{"count", num(n)}, {"min", num(lo)}, {"max", num(hi)}}),
           {{"answer", num(best)}});
    return 0;
}

/*
time:  O(n log n) for the two sorts
space: O(n)

notes to self:
the starts and ends are sorted independently and then deliberately mismatched
- a start is never paired with its own end. The sweep only cares about how
many boundaries of each kind have passed.
*/
