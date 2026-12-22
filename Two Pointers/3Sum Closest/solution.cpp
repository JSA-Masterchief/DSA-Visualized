// 3Sum Closest
// https://leetcode.com/problems/3sum-closest/
//
// Sort, fix one index, and move two pointers inwards. Each step the sum is
// compared with the best so far; the direction to move is decided by whether
// the sum is under or over the target.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int solve(vector<int> a, int target) {
    sort(a.begin(), a.end());
    int n = (int)a.size(), best = a[0] + a[1] + a[2];
    for (int i = 0; i < n - 2; ++i) {
        int l = i + 1, r = n - 1;
        while (l < r) {
            int s = a[i] + a[l] + a[r];
            if (abs(s - target) < abs(best - target)) best = s;
            if (s == target) return s;
            if (s < target) ++l; else --r;
        }
    }
    return best;
}

int main() {
    vector<int> a;
    int raw[] = {-4, -1, 1, 2, 5, 9};
    for (int i = 0; i < 6; ++i) a.push_back(raw[i]);
    int target = 7;
    sort(a.begin(), a.end());
    int n = (int)a.size();

    int best = a[0] + a[1] + a[2];
    bool exact = false;
    auto frame = [&](int i, int l, int r, const string& note) {
        T.add(obj({{"cells", arrI(a)},
                   {"marks", marks({{"is-done", one(i)}, {"is-current", one(l)},
                                    {"is-compare", one(r)}})},
                   {"panels", obj({{"target", num(target)},
                                   {"closest sum", num(best)},
                                   {"distance", num(abs(best - target))}})},
                   {"note", str(note)}}));
    };

    frame(-1, -1, -1,
          "sorted; fix one value and close two pointers in on the other two");
    for (int i = 0; i < n - 2 && !exact; ++i) {
        int l = i + 1, r = n - 1;
        frame(i, l, r, "fix " + to_string(a[i]) + " at index " + to_string(i));
        while (l < r) {
            int s = a[i] + a[l] + a[r];
            string note = to_string(a[i]) + " + " + to_string(a[l]) + " + " + to_string(a[r]) +
                          " = " + to_string(s);
            if (abs(s - target) < abs(best - target)) {
                best = s;
                note += " - closer to " + to_string(target) + " than anything so far";
            } else {
                note += " - not closer than " + to_string(best);
            }
            frame(i, l, r, note);
            if (s == target) {
                frame(i, l, r, "exactly on target - nothing can beat a distance of 0");
                exact = true;
                break;
            }
            if (s < target) {
                frame(i, l, r, "below target - move the left pointer right");
                ++l;
            } else {
                frame(i, l, r, "above target - move the right pointer left");
                --r;
            }
        }
    }
    frame(-1, -1, -1, "closest achievable sum: " + to_string(best));

    cerr << "answer: " << solve(a, target) << endl;
    vector<string> cl;
    for (int i = 0; i < n; ++i) cl.push_back(to_string(i));
    T.dump(cout, obj({{"rows", num(1)}, {"cols", num(n)}, {"colLabels", arrS(cl)}}),
           {{"answer", num(best)}});
    return 0;
}

/*
time:  O(n^2) after an O(n log n) sort
space: O(1)

notes to self:
best must be seeded with a real triple, not 0 or INT_MAX - INT_MAX makes the
distance calculation overflow.
*/
