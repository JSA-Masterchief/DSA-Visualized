// Plus One
// https://leetcode.com/problems/plus-one/
//
// Add one to a number stored one digit per slot. Walk from the last digit:
// a 9 becomes 0 and carries, anything else just increments and we are done.
// All nines is the only case that needs a longer array.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

vector<int> solve(vector<int> d) {
    for (int i = (int)d.size() - 1; i >= 0; --i) {
        if (d[i] < 9) { ++d[i]; return d; }
        d[i] = 0;
    }
    d.insert(d.begin(), 1);
    return d;
}

int main() {
    vector<int> d = {4, 2, 9, 9};
    vector<int> orig = d;

    T.add(obj({{"action", str("visit")}, {"index", num((int)d.size() - 1)},
               {"note", str("start at the last digit and add one")}}));
    bool done = false;
    for (int i = (int)d.size() - 1; i >= 0 && !done; --i) {
        T.add(obj({{"action", str("compare")}, {"indices", arrI(one(i))},
                   {"note", str("digit " + to_string(d[i]) +
                               (d[i] < 9 ? " is below 9 - it can absorb the carry"
                                         : " is a 9 - it rolls over to 0 and carries"))}}));
        if (d[i] < 9) {
            d[i] += 1;
            T.add(obj({{"action", str("setValue")}, {"index", num(i)}, {"value", num(d[i])},
                       {"note", str("set it to " + to_string(d[i]) + " - no carry left, stop")}}));
            done = true;
        } else {
            d[i] = 0;
            T.add(obj({{"action", str("setValue")}, {"index", num(i)}, {"value", num(0)},
                       {"note", str("write 0 and carry one into the digit on its left")}}));
        }
    }
    if (!done) {
        T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>(0))},
                   {"note", str("every digit was a 9 - the result needs a new leading 1")}}));
    }
    vector<int> fin = solve(orig);
    string s; for (size_t i = 0; i < fin.size(); ++i) s += to_string(fin[i]);
    T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>(0))},
               {"note", str("answer: " + s)}}));

    cerr << "answer: " << s << endl;
    T.dump(cout, obj({{"array", arrI(orig)}}));
    return 0;
}

/*
time:  O(n) worst case (all nines), O(1) typical
space: O(1) unless the array has to grow

notes to self:
the only time the length changes is all-nines, so the insert at the front
costs nothing in practice.
*/
