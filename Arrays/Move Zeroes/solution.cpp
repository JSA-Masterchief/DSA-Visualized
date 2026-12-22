// Move Zeroes
// https://leetcode.com/problems/move-zeroes/
//
// A write pointer trails behind the read pointer. Every non-zero value is
// swapped down to the write slot, so the non-zeros keep their relative order
// and every zero is pushed past them in one pass.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

void solve(vector<int>& a) {
    int w = 0;
    for (int r = 0; r < (int)a.size(); ++r)
        if (a[r] != 0) swap(a[w++], a[r]);
}

int main() {
    vector<int> a = {0, 1, 0, 3, 12, 0, 5};
    vector<int> orig = a;

    T.add(obj({{"action", str("visit")}, {"index", num(0)},
               {"note", str("write pointer w = 0; read pointer scans right")}}));
    int w = 0;
    for (int r = 0; r < (int)a.size(); ++r) {
        T.add(obj({{"action", str("compare")}, {"indices", arrI(two(w, r))},
                   {"note", str("read a[" + to_string(r) + "] = " + to_string(a[r]) +
                               "; w = " + to_string(w))}}));
        if (a[r] != 0) {
            if (w != r) {
                swap(a[w], a[r]);
                T.add(obj({{"action", str("swap")}, {"indices", arrI(two(w, r))},
                           {"note", str("non-zero - swap it down to the write slot " + to_string(w))}}));
            } else {
                T.add(obj({{"action", str("lock")}, {"indices", arrI(one(w))},
                           {"note", str("non-zero and already in place at " + to_string(w))}}));
            }
            ++w;
        } else {
            T.add(obj({{"action", str("visit")}, {"index", num(r)},
                       {"note", str("zero - leave w where it is, the next non-zero will land here")}}));
        }
    }
    T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>(0))},
               {"note", str("done - " + to_string(w) + " non-zeros in front, zeros behind")}}));

    vector<int> chk = orig; solve(chk);
    cerr << "answer:"; for (int v : chk) cerr << " " << v; cerr << endl;
    T.dump(cout, obj({{"array", arrI(orig)}}));
    return 0;
}

/*
time:  O(n) - one pass
space: O(1)

notes to self:
swapping (rather than writing zeros afterwards) keeps it to a single pass and
never touches an element twice.
*/
