// First Missing Positive
// https://leetcode.com/problems/first-missing-positive/
//
// The answer is always in 1..n+1, so the array itself can be the hash table:
// put value v at index v-1 by swapping. After that pass, the first slot whose
// value does not match its index is the missing number.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int solve(vector<int> a) {
    int n = (int)a.size();
    for (int i = 0; i < n; ++i)
        while (a[i] > 0 && a[i] <= n && a[a[i] - 1] != a[i]) swap(a[i], a[a[i] - 1]);
    for (int i = 0; i < n; ++i) if (a[i] != i + 1) return i + 1;
    return n + 1;
}

int main() {
    vector<int> a = {3, 4, -1, 1, 7};
    vector<int> orig = a;
    int n = (int)a.size();

    T.add(obj({{"action", str("visit")}, {"index", num(0)},
               {"note", str("the answer must be in 1.." + to_string(n + 1) +
                           ", so value v belongs at index v-1")}}));
    for (int i = 0; i < n; ++i) {
        T.add(obj({{"action", str("compare")}, {"indices", arrI(one(i))},
                   {"note", str("slot " + to_string(i) + " holds " + to_string(a[i]))}}));
        while (a[i] > 0 && a[i] <= n && a[a[i] - 1] != a[i]) {
            int j = a[i] - 1;
            T.add(obj({{"action", str("compare")}, {"indices", arrI(two(i, j))},
                       {"note", str(to_string(a[i]) + " belongs at index " + to_string(j) +
                                   ", which currently holds " + to_string(a[j]))}}));
            swap(a[i], a[j]);
            T.add(obj({{"action", str("swap")}, {"indices", arrI(two(i, j))},
                       {"note", str("swap them - now index " + to_string(j) + " is correct")}}));
        }
        if (a[i] <= 0 || a[i] > n) {
            T.add(obj({{"action", str("visit")}, {"index", num(i)},
                       {"note", str(to_string(a[i]) + " is outside 1.." + to_string(n) +
                                   " - it can never be the answer, leave it")}}));
        }
    }
    int ans = n + 1;
    for (int i = 0; i < n; ++i) {
        T.add(obj({{"action", str("compare")}, {"indices", arrI(one(i))},
                   {"note", str("index " + to_string(i) + " should hold " + to_string(i + 1) +
                               " and holds " + to_string(a[i]))}}));
        if (a[i] != i + 1) {
            ans = i + 1;
            T.add(obj({{"action", str("found")}, {"index", num(i)},
                       {"note", str("mismatch - " + to_string(ans) +
                                   " is the smallest missing positive")}}));
            break;
        }
        T.add(obj({{"action", str("lock")}, {"indices", arrI(one(i))},
                   {"note", str("matches - keep scanning")}}));
    }

    cerr << "answer: " << solve(orig) << endl;
    T.dump(cout, obj({{"array", arrI(orig)}}), {{"answer", num(ans)}});
    return 0;
}

/*
time:  O(n) - every swap puts one value in its final home, so the inner while
       runs at most n times across the whole loop
space: O(1)

notes to self:
the guard is a[a[i]-1] != a[i], not a[i] != i+1 - with duplicates the second
one spins forever.
*/
