// Find All Numbers Disappeared in an Array
// https://leetcode.com/problems/find-all-numbers-disappeared-in-an-array/
//
// The values are in 1..n, so the array can mark itself: seeing v, negate
// the value at index v-1. Afterwards every index still holding a positive
// number was never visited - and the sign is a free extra bit per slot.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int main() {
    vector<int> a;
    int input[] = {4, 3, 2, 7, 8, 2, 3, 1};
    for (int i = 0; i < 8; ++i) a.push_back(input[i]);
    vector<int> orig = a;
    int n = (int)a.size();

    T.add(obj({{"action", str("visit")}, {"index", num(0)},
               {"note", str("values are all in 1.." + to_string(n) +
                           ", so index v-1 can be used as a tick box - negated means 'seen'")}}));
    for (int i = 0; i < n; ++i) {
        int v = abs(a[i]);
        int j = v - 1;
        T.add(obj({{"action", str("compare")}, {"indices", arrI(two(i, j))},
                   {"note", str("a[" + to_string(i) + "] = " + to_string(a[i]) + ", so the value is " +
                               to_string(v) + " - its tick box is index " + to_string(j))}}));
        if (a[j] > 0) {
            a[j] = -a[j];
            T.add(obj({{"action", str("setValue")}, {"index", num(j)}, {"value", num(a[j])},
                       {"note", str("negate index " + to_string(j) + " to record that " +
                                   to_string(v) + " is present")}}));
        } else {
            T.add(obj({{"action", str("visit")}, {"index", num(j)},
                       {"note", str("index " + to_string(j) + " is already negative - " +
                                   to_string(v) + " has been seen before")}}));
        }
    }
    vector<int> missing;
    for (int i = 0; i < n; ++i) {
        if (a[i] > 0) {
            missing.push_back(i + 1);
            T.add(obj({{"action", str("found")}, {"index", num(i)},
                       {"note", str("index " + to_string(i) + " is still positive - the value " +
                                   to_string(i + 1) + " never appeared")}}));
        }
    }
    string list;
    for (size_t i = 0; i < missing.size(); ++i) list += (i ? ", " : "") + to_string(missing[i]);
    T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>(0))},
               {"note", str("missing: " + list)}}));

    cerr << "answer: " << list << endl;
    T.dump(cout, obj({{"array", arrI(orig)}}));
    return 0;
}

/*
time:  O(n), two passes
space: O(1) - the output does not count

notes to self:
every read must use abs(a[i]); the value may already have been negated by an
earlier iteration, and reading it raw sends the index negative.
*/
