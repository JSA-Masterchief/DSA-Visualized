// Squares of a Sorted Array
// https://leetcode.com/problems/squares-of-a-sorted-array/
//
// The biggest square is at one end or the other, never in the middle. Two
// pointers close in from the outside and the output is filled from the back,
// which keeps it O(n) instead of sorting.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

vector<int> solve(const vector<int>& a) {
    int n = (int)a.size(), l = 0, r = n - 1;
    vector<int> out(n);
    for (int w = n - 1; w >= 0; --w) {
        if (abs(a[l]) > abs(a[r])) out[w] = a[l] * a[l], ++l;
        else out[w] = a[r] * a[r], --r;
    }
    return out;
}

int main() {
    vector<int> a = {-7, -3, -1, 2, 4, 8};
    int n = (int)a.size();
    vector<int> out(n, 0);

    T.add(obj({{"cells", arrN(out, 0)},
               {"marks", marks({})},
               {"panels", obj({{"left", num(0)}, {"right", num(n - 1)}})},
               {"note", str("input is sorted but has negatives, so the largest square sits at one end")}}));
    int l = 0, r = n - 1;
    for (int w = n - 1; w >= 0; --w) {
        int pick;
        string why;
        if (abs(a[l]) > abs(a[r])) {
            pick = a[l] * a[l];
            why = "|" + to_string(a[l]) + "| > |" + to_string(a[r]) + "| - take the left end";
            ++l;
        } else {
            pick = a[r] * a[r];
            why = "|" + to_string(a[r]) + "| >= |" + to_string(a[l]) + "| - take the right end";
            --r;
        }
        out[w] = pick;
        T.add(obj({{"cells", arrN(out, 0)},
                   {"marks", marks({{"is-current", one(w)}})},
                   {"panels", obj({{"left", num(l)}, {"right", num(r)}})},
                   {"note", str(why + "; write " + to_string(pick) + " into slot " + to_string(w))}}));
    }
    T.add(obj({{"cells", arrN(out, 0)}, {"marks", marks({})},
               {"panels", obj({{"left", str("done")}, {"right", str("done")}})},
               {"note", str("filled back to front, so the result comes out sorted")}}));

    vector<int> chk = solve(a);
    cerr << "answer:"; for (int v : chk) cerr << " " << v; cerr << endl;
    vector<string> cl; for (int i = 0; i < n; ++i) cl.push_back(to_string(a[i]));
    T.dump(cout, obj({{"rows", num(1)}, {"cols", num(n)}, {"colLabels", arrS(cl)}}));
    return 0;
}

/*
time:  O(n)
space: O(n) for the output

notes to self:
filling from the back is the whole trick - the pointers surrender the largest
value first, and the largest slot is the last one.
*/
