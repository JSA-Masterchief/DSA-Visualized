// Fruit Into Baskets
// https://leetcode.com/problems/fruit-into-baskets/
//
// "Longest subarray with at most 2 distinct values" wearing a costume. The
// window keeps a count per fruit type; when a third type appears, the left
// edge walks in until one type is gone entirely.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int solve(const vector<int>& f) {
    map<int,int> cnt;
    int l = 0, best = 0;
    for (int r = 0; r < (int)f.size(); ++r) {
        cnt[f[r]]++;
        while ((int)cnt.size() > 2) {
            if (--cnt[f[l]] == 0) cnt.erase(f[l]);
            ++l;
        }
        best = max(best, r - l + 1);
    }
    return best;
}

int main() {
    vector<int> f;
    int raw[] = {1, 2, 1, 2, 3, 3, 3, 1, 1};
    for (int i = 0; i < 9; ++i) f.push_back(raw[i]);
    int n = (int)f.size();

    map<int,int> cnt;
    int l = 0, best = 0, bestL = 0;
    T.add(obj({{"action", str("window")}, {"left", num(0)}, {"right", num(0)},
               {"note", str("two baskets, one fruit type each - so: longest run with at most 2 distinct values")}}));
    for (int r = 0; r < n; ++r) {
        cnt[f[r]]++;
        T.add(obj({{"action", str("compare")}, {"indices", arrI(one(r))},
                   {"note", str("fruit " + to_string(f[r]) + " enters - " +
                               to_string(cnt.size()) + " distinct type(s) in the window")}}));
        while ((int)cnt.size() > 2) {
            T.add(obj({{"action", str("compare")}, {"indices", arrI(one(l))},
                       {"note", str("three types will not fit - drop fruit " + to_string(f[l]) +
                                   " at index " + to_string(l))}}));
            if (--cnt[f[l]] == 0) {
                cnt.erase(f[l]);
                T.add(obj({{"action", str("discard")}, {"range", arrI(two(l, l))},
                           {"note", str("that was the last one of its type - back to " +
                                       to_string(cnt.size()) + " types")}}));
            }
            ++l;
        }
        T.add(obj({{"action", str("window")}, {"left", num(l)}, {"right", num(r)},
                   {"note", str("window [" + to_string(l) + ", " + to_string(r) + "], width " +
                               to_string(r - l + 1))}}));
        if (r - l + 1 > best) {
            best = r - l + 1; bestL = l;
            T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>(0))},
                       {"note", str("best so far: " + to_string(best) + " fruits")}}));
        }
    }
    vector<int> span;
    for (int i = bestL; i < bestL + best; ++i) span.push_back(i);
    T.add(obj({{"action", str("lock")}, {"indices", arrI(span)},
               {"note", str("answer: " + to_string(best) + " fruits from two baskets")}}));

    cerr << "answer: " << solve(f) << endl;
    T.dump(cout, obj({{"array", arrI(f)}}), {{"answer", num(best)}});
    return 0;
}

/*
time:  O(n)
space: O(1) - the map never holds more than three entries

notes to self:
erasing the entry when its count hits 0 is what keeps cnt.size() meaningful;
leaving a zero behind makes the window think a type is still present.
*/
