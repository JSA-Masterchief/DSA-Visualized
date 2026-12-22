// Car Pooling
// https://leetcode.com/problems/car-pooling/
//
// A difference array over the timeline: +passengers where a trip starts and
// -passengers where it ends. Sweeping the running total gives the occupancy
// at every point without simulating each kilometre.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static const int STOPS = 10;

int main() {
    // (passengers, from, to)
    int trips[][3] = {{2, 1, 5}, {3, 3, 7}, {2, 6, 9}, {1, 2, 4}};
    const int M = 4;
    int capacity = 6;
    const int BLANK = INT_MIN;

    vector<int> delta(STOPS + 1, 0);
    vector<int> shown(STOPS + 1, BLANK);

    auto frame = [&](const vector<int>& hot, const string& phase, const string& note) {
        T.add(obj({{"cells", arrN(shown, BLANK)},
                   {"marks", marks({{"is-current", hot}})},
                   {"panels", obj({{"phase", str(phase)}, {"capacity", num(capacity)}})},
                   {"note", str(note)}}));
    };

    for (int i = 0; i <= STOPS; ++i) shown[i] = 0;
    frame(vector<int>(), "difference array",
          "instead of marking every stop a trip covers, record only where the count changes");
    for (int t = 0; t < M; ++t) {
        int p = trips[t][0], a = trips[t][1], b = trips[t][2];
        delta[a] += p;
        delta[b] -= p;
        shown[a] = delta[a];
        shown[b] = delta[b];
        frame(two(a, b), "difference array",
              to_string(p) + " passenger(s) board at " + to_string(a) + " and leave at " +
              to_string(b) + " - so +" + to_string(p) + " at " + to_string(a) + " and -" +
              to_string(p) + " at " + to_string(b));
    }
    int running = 0, peak = 0, peakAt = 0;
    vector<int> occ(STOPS + 1, 0);
    for (int i = 0; i <= STOPS; ++i) {
        running += delta[i];
        occ[i] = running;
        shown[i] = running;
        if (running > peak) { peak = running; peakAt = i; }
        frame(one(i), "running total",
              "at stop " + to_string(i) + " the car holds " + to_string(running) +
              " passenger(s)" + (running > capacity ? " - over capacity" : ""));
    }
    bool ok = (peak <= capacity);
    frame(one(peakAt), "done",
          "the fullest the car ever gets is " + to_string(peak) + " at stop " + to_string(peakAt) +
          (ok ? ", within the capacity of " + to_string(capacity) + " - the trips are feasible"
              : ", over the capacity of " + to_string(capacity) + " - not feasible"));

    cerr << "answer: " << (ok ? "true" : "false") << " (peak " << peak << ")" << endl;
    vector<string> cl;
    for (int i = 0; i <= STOPS; ++i) cl.push_back("km " + to_string(i));
    T.dump(cout, obj({{"rows", num(1)}, {"cols", num(STOPS + 1)}, {"colLabels", arrS(cl)}}),
           {{"answer", boolean(ok)}});
    return 0;
}

/*
time:  O(trips + range)
space: O(range)

notes to self:
the drop goes AT the drop-off stop, not after it - a passenger leaving at
stop b does not occupy a seat at b, which is what lets a trip ending at b
and another starting at b share the space.
*/
