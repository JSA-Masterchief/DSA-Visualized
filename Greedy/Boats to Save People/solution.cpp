// Boats to Save People
// https://leetcode.com/problems/boats-to-save-people/
//
// Sort, then pair the lightest person with the heaviest. If they fit
// together, both go; otherwise the heaviest goes alone - nobody lighter
// could have helped, since they would still leave the heaviest behind.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int solve(vector<int> w, int limit) {
    sort(w.begin(), w.end());
    int l = 0, r = (int)w.size() - 1, boats = 0;
    while (l <= r) {
        if (w[l] + w[r] <= limit) ++l;
        --r; ++boats;
    }
    return boats;
}

int main() {
    vector<int> w;
    int input[] = {3, 5, 3, 4, 1, 2};
    for (int i = 0; i < 6; ++i) w.push_back(input[i]);
    sort(w.begin(), w.end());
    int limit = 5;

    int l = 0, r = (int)w.size() - 1, boats = 0;
    T.add(obj({{"action", str("setBounds")}, {"left", num(l)}, {"right", num(r)},
               {"note", str("sorted; each boat carries at most two people and at most " +
                           to_string(limit) + " total")}}));
    while (l <= r) {
        if (l == r) {
            ++boats;
            T.add(obj({{"action", str("lock")}, {"indices", arrI(one(l))},
                       {"note", str("one person left (" + to_string(w[l]) + ") - boat " +
                                   to_string(boats))}}));
            ++l; --r;
            continue;
        }
        int sum = w[l] + w[r];
        T.add(obj({{"action", str("compare")}, {"indices", arrI(two(l, r))},
                   {"note", str("lightest " + to_string(w[l]) + " + heaviest " + to_string(w[r]) +
                               " = " + to_string(sum) +
                               (sum <= limit ? " - they fit together" : " - over the limit"))}}));
        ++boats;
        if (sum <= limit) {
            T.add(obj({{"action", str("lock")}, {"indices", arrI(two(l, r))},
                       {"note", str("boat " + to_string(boats) + " takes both")}}));
            ++l;
        } else {
            T.add(obj({{"action", str("lock")}, {"indices", arrI(one(r))},
                       {"note", str("boat " + to_string(boats) + " takes " + to_string(w[r]) +
                                   " alone - nobody lighter could have helped, they would still leave this person behind")}}));
        }
        --r;
        if (l <= r)
            T.add(obj({{"action", str("setBounds")}, {"left", num(l)}, {"right", num(r)},
                       {"note", str("remaining range " + to_string(l) + ".." + to_string(r))}}));
    }
    T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>(0))},
               {"note", str(to_string(boats) + " boats")}}));

    cerr << "answer: " << solve(w, limit) << endl;
    T.dump(cout, obj({{"array", arrI(w)}}), {{"answer", num(boats)}});
    return 0;
}

/*
time:  O(n log n) for the sort
space: O(1)

notes to self:
the exchange argument: the heaviest person must travel in some boat. Pairing
them with the lightest who fits is never worse, because any other partner
could be paired elsewhere just as well.
*/
