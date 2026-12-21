// Maximum Subarray (Kadane's algorithm)
// https://leetcode.com/problems/maximum-subarray/
//
// At every index the question is only: is it better to extend the running
// subarray, or to start fresh here? Whichever wins, the best answer seen so
// far is tracked alongside. One pass, no nested loops.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> a = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
    const int n = (int)a.size();
    Trace T;

    int cur = a[0], best = a[0], curL = 0, bestL = 0, bestR = 0;
    T.add(obj({{"action", str("visit")}, {"index", num(0)},
               {"note", str("start: running = best = " + to_string(a[0]))}}));
    for (int i = 1; i < n; ++i) {
        T.add(obj({{"action", str("visit")}, {"index", num(i)},
                   {"note", str("at index " + to_string(i) + " (" + to_string(a[i]) +
                                "): extend to " + to_string(cur + a[i]) +
                                ", or restart at " + to_string(a[i]) + "?")}}));
        if (cur + a[i] >= a[i]) {
            cur = cur + a[i];
            T.add(obj({{"action", str("window")}, {"left", num(curL)}, {"right", num(i)},
                       {"note", str("extending wins - running sum is " + to_string(cur))}}));
        } else {
            cur = a[i];
            curL = i;
            T.add(obj({{"action", str("window")}, {"left", num(curL)}, {"right", num(i)},
                       {"note", str("the running sum was dragging it down - restart here at " +
                                    to_string(cur))}}));
        }
        if (cur > best) {
            best = cur; bestL = curL; bestR = i;
            T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>())},
                       {"note", str("new best: " + to_string(best) + " over indices " +
                                    to_string(bestL) + ".." + to_string(bestR))}}));
        }
    }
    vector<int> span;
    for (int i = bestL; i <= bestR; ++i) span.push_back(i);
    T.add(obj({{"action", str("window")}, {"left", num(bestL)}, {"right", num(bestR)},
               {"note", str("best subarray is indices " + to_string(bestL) + ".." +
                            to_string(bestR) + ", summing to " + to_string(best))}}));
    T.add(obj({{"action", str("lock")}, {"indices", arrI(span)},
               {"note", str("answer = " + to_string(best))}}));

    T.dump(cout, obj({{"array", arrI(a)}}), {{"answer", num(best)}});
}
