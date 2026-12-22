// Number of Recent Calls
// https://leetcode.com/problems/number-of-recent-calls/
//
// A queue of timestamps. Each ping arrives later than the last, so
// everything that has fallen out of the 3000ms window is at the FRONT -
// drop from there and the answer is the queue's size.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static const int WINDOW = 3000;

int main() {
    vector<int> pings;
    int input[] = {1, 100, 3001, 3002, 4000, 7000, 7001};
    for (int i = 0; i < 7; ++i) pings.push_back(input[i]);

    deque<int> q;
    vector<string> answers;
    auto view = [&]() {
        vector<string> v;
        for (size_t i = 0; i < q.size(); ++i) v.push_back(to_string(q[i]));
        return v;
    };
    auto frame = [&](int i, const string& cls, const string& note) {
        T.add(obj({{"stack", arrS(view())},
                   {"marks", marks({{cls, one(i)}})},
                   {"panels", obj({{"window", str("last " + to_string(WINDOW) + " ms")},
                                   {"in window", num((int)q.size())},
                                   {"answers", arrS(answers)}})},
                   {"note", str(note)}}));
    };

    frame(-1, "is-current",
          "count the pings in the last " + to_string(WINDOW) +
          " ms; arrivals are increasing, so stale ones are always at the front");
    for (size_t i = 0; i < pings.size(); ++i) {
        int t = pings[i];
        q.push_back(t);
        frame((int)i, "is-ok",
              "ping at t = " + to_string(t) + " - add it to the back");
        while (!q.empty() && q.front() < t - WINDOW) {
            int gone = q.front();
            q.pop_front();
            frame((int)i, "is-dim",
                  "t = " + to_string(gone) + " is older than " + to_string(t - WINDOW) +
                  " - it has left the window, drop it from the front");
        }
        answers.push_back(to_string(q.size()));
        frame((int)i, "is-current",
              to_string(q.size()) + " ping(s) in [" + to_string(t - WINDOW) + ", " +
              to_string(t) + "]");
    }
    frame(-1, "is-current",
          "each timestamp was pushed once and popped at most once, so the whole run is linear");

    cerr << "last answer: " << answers.back() << endl;
    vector<string> chars;
    for (size_t i = 0; i < pings.size(); ++i) chars.push_back(to_string(pings[i]));
    T.dump(cout, obj({{"input", arrS(chars)}, {"stackLabel", str("timestamps in the window")}}));
    return 0;
}

/*
time:  amortised O(1) per ping
space: O(pings inside the window)

notes to self:
the window is inclusive: t - 3000 still counts, so the eviction test is
`< t - 3000`, not `<=`.
*/
