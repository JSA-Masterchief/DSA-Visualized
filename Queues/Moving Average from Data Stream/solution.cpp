// Moving Average from Data Stream
// https://leetcode.com/problems/moving-average-from-data-stream/
//
// Keep a running sum and a queue of the last k values. Each new value adds
// to the sum and, once the window is full, the value falling out the back
// is subtracted - so no re-summing per query.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static const int K = 3;

int main() {
    vector<int> stream;
    int raw[] = {1, 10, 3, 5, 20, 2, 7};
    for (int i = 0; i < 7; ++i) stream.push_back(raw[i]);

    deque<int> win;
    long long sum = 0;
    vector<string> answers;

    auto view = [&]() {
        vector<string> v;
        for (size_t i = 0; i < win.size(); ++i) v.push_back(to_string(win[i]));
        return v;
    };
    auto frame = [&](int i, const string& cls, const string& note) {
        ostringstream avg;
        if (win.empty()) avg << "-";
        else avg << fixed << setprecision(2) << (double)sum / (double)win.size();
        T.add(obj({{"stack", arrS(view())},
                   {"marks", marks({{cls, one(i)}})},
                   {"panels", obj({{"sum", num(sum)},
                                   {"average", str(avg.str())},
                                   {"answers", arrS(answers)}})},
                   {"note", str(note)}}));
    };

    frame(-1, "is-current",
          "window size " + to_string(K) + " - keep a running sum instead of re-adding every query");
    for (size_t i = 0; i < stream.size(); ++i) {
        int v = stream[i];
        win.push_back(v);
        sum += v;
        frame((int)i, "is-ok", to_string(v) + " arrives - sum is now " + to_string(sum));
        if ((int)win.size() > K) {
            int gone = win.front();
            win.pop_front();
            sum -= gone;
            frame((int)i, "is-dim",
                  "the window is over " + to_string(K) + " - drop " + to_string(gone) +
                  " off the front, sum is now " + to_string(sum));
        }
        ostringstream avg;
        avg << fixed << setprecision(2) << (double)sum / (double)win.size();
        answers.push_back(avg.str());
        frame((int)i, "is-current",
              "average of the last " + to_string(win.size()) + " value(s) = " + avg.str());
    }
    frame(-1, "is-current",
          "each query cost O(1); re-summing the window would have cost O(k)");

    cerr << "last average: " << answers.back() << endl;
    vector<string> chars;
    for (size_t i = 0; i < stream.size(); ++i) chars.push_back(to_string(stream[i]));
    T.dump(cout, obj({{"input", arrS(chars)}, {"stackLabel", str("window")}}));
    return 0;
}

/*
time:  O(1) per value
space: O(k)

notes to self:
before the window is full the divisor is the current size, not k - that is
the off-by-one the problem is really testing.
*/
