// Candy
// https://leetcode.com/problems/candy/
//
// Two sweeps. Left to right enforces "higher rating than your left
// neighbour means more candy"; right to left enforces the same against the
// right neighbour, taking the max so the first pass is not undone.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int main() {
    vector<int> r;
    int input[] = {1, 0, 2, 2, 3, 1, 4};
    for (int i = 0; i < 7; ++i) r.push_back(input[i]);
    int n = (int)r.size();
    const int BLANK = INT_MIN;

    vector<int> c(n, 1);
    auto frame = [&](const vector<int>& hot, const vector<int>& src, const string& phase,
                     const string& note) {
        long long total = 0;
        for (int i = 0; i < n; ++i) total += c[i];
        T.add(obj({{"cells", arrN(c, BLANK)},
                   {"marks", marks({{"is-compare", src}, {"is-current", hot}})},
                   {"panels", obj({{"pass", str(phase)}, {"total", num(total)}})},
                   {"note", str(note)}}));
    };

    frame(vector<int>(), vector<int>(), "start",
          "everyone starts with 1 - ratings are 1 0 2 2 3 1 4");
    for (int i = 1; i < n; ++i) {
        if (r[i] > r[i - 1]) {
            c[i] = c[i - 1] + 1;
            frame(one(i), one(i - 1), "left to right",
                  "rating " + to_string(r[i]) + " beats the left neighbour's " + to_string(r[i - 1]) +
                  " - give " + to_string(c[i]) + ", one more than them");
        } else {
            frame(one(i), one(i - 1), "left to right",
                  "rating " + to_string(r[i]) + " does not beat " + to_string(r[i - 1]) +
                  " - leave it at " + to_string(c[i]) + " for now");
        }
    }
    for (int i = n - 2; i >= 0; --i) {
        if (r[i] > r[i + 1]) {
            int want = c[i + 1] + 1;
            if (want > c[i]) {
                int before = c[i];
                c[i] = want;
                frame(one(i), one(i + 1), "right to left",
                      "rating " + to_string(r[i]) + " beats the right neighbour's " +
                      to_string(r[i + 1]) + ", who has " + to_string(c[i + 1]) + " - raise from " +
                      to_string(before) + " to " + to_string(want));
            } else {
                frame(one(i), one(i + 1), "right to left",
                      "rating " + to_string(r[i]) + " beats " + to_string(r[i + 1]) +
                      " but it already has " + to_string(c[i]) +
                      " - keep it, lowering would break the first pass");
            }
        }
    }
    long long total = 0;
    for (int i = 0; i < n; ++i) total += c[i];
    frame(vector<int>(), vector<int>(), "done",
          "both rules satisfied with " + to_string(total) + " sweets");

    cerr << "answer: " << total << endl;
    vector<string> cl;
    for (int i = 0; i < n; ++i) cl.push_back("r=" + to_string(r[i]));
    T.dump(cout, obj({{"rows", num(1)}, {"cols", num(n)}, {"colLabels", arrS(cl)}}),
           {{"answer", num(total)}});
    return 0;
}

/*
time:  O(n), two passes
space: O(n)

notes to self:
the second pass takes a MAX, it does not assign. Assigning would satisfy the
right-hand rule while silently breaking the left-hand one.
*/
