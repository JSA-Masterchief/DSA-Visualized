// Next Permutation
// https://leetcode.com/problems/next-permutation/
//
// Scan from the right for the first slot that drops (the pivot). Swap it with
// the smallest value to its right that still beats it, then reverse the
// suffix - which was descending, so reversing makes it the smallest possible
// tail.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

void solve(vector<int>& a) {
    int n = (int)a.size(), i = n - 2;
    while (i >= 0 && a[i] >= a[i + 1]) --i;
    if (i >= 0) {
        int j = n - 1;
        while (a[j] <= a[i]) --j;
        swap(a[i], a[j]);
    }
    reverse(a.begin() + i + 1, a.end());
}

int main() {
    vector<int> a = {1, 3, 5, 4, 2};
    vector<int> orig = a;
    int n = (int)a.size();

    T.add(obj({{"action", str("visit")}, {"index", num(n - 2)},
               {"note", str("walk left looking for the first slot smaller than its right neighbour")}}));
    int i = n - 2;
    while (i >= 0 && a[i] >= a[i + 1]) {
        T.add(obj({{"action", str("compare")}, {"indices", arrI(two(i, i + 1))},
                   {"note", str(to_string(a[i]) + " >= " + to_string(a[i + 1]) +
                               " - still descending, keep going left")}}));
        --i;
    }
    if (i >= 0) {
        T.add(obj({{"action", str("found")}, {"index", num(i)},
                   {"note", str("pivot at index " + to_string(i) + " (value " + to_string(a[i]) +
                               ") - everything to its right is descending")}}));
        int j = n - 1;
        while (a[j] <= a[i]) {
            T.add(obj({{"action", str("compare")}, {"indices", arrI(two(i, j))},
                       {"note", str(to_string(a[j]) + " is not bigger than the pivot - move left")}}));
            --j;
        }
        T.add(obj({{"action", str("compare")}, {"indices", arrI(two(i, j))},
                   {"note", str(to_string(a[j]) + " is the smallest value right of the pivot that still beats it")}}));
        swap(a[i], a[j]);
        T.add(obj({{"action", str("swap")}, {"indices", arrI(two(i, j))},
                   {"note", str("swap the pivot with it")}}));
    } else {
        T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>(0))},
                   {"note", str("fully descending - this is the last permutation, so wrap to the first")}}));
    }
    int lo = i + 1, hi = n - 1;
    if (lo < hi) {
        T.add(obj({{"action", str("window")}, {"left", num(lo)}, {"right", num(hi)},
                   {"note", str("the suffix is descending - reverse it to get the smallest tail")}}));
    }
    while (lo < hi) {
        swap(a[lo], a[hi]);
        T.add(obj({{"action", str("swap")}, {"indices", arrI(two(lo, hi))},
                   {"note", str("reverse: swap " + to_string(lo) + " and " + to_string(hi))}}));
        ++lo; --hi;
    }
    string s; for (size_t k = 0; k < a.size(); ++k) s += (k ? " " : "") + to_string(a[k]);
    T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>(0))},
               {"note", str("next permutation: " + s)}}));

    vector<int> chk = orig; solve(chk);
    cerr << "answer:"; for (int v : chk) cerr << " " << v; cerr << endl;
    T.dump(cout, obj({{"array", arrI(orig)}}));
    return 0;
}

/*
time:  O(n)
space: O(1)

notes to self:
reverse, not sort - the suffix is guaranteed descending, so reversing already
sorts it ascending.
*/
