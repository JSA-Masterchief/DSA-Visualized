// Jump Game II
// https://leetcode.com/problems/jump-game-ii/
//
// A greedy BFS over the array. Sweep forward tracking the end of the
// current jump's reach; when the scan arrives there, that jump is spent and
// a new one begins, reaching as far as anything inside the old range could.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int solve(const vector<int>& a) {
    int jumps = 0, curEnd = 0, farthest = 0;
    for (int i = 0; i + 1 < (int)a.size(); ++i) {
        farthest = max(farthest, i + a[i]);
        if (i == curEnd) { ++jumps; curEnd = farthest; }
    }
    return jumps;
}

int main() {
    vector<int> a;
    int input[] = {2, 3, 1, 1, 4, 2, 1};
    for (int i = 0; i < 7; ++i) a.push_back(input[i]);
    int n = (int)a.size();

    int jumps = 0, curEnd = 0, farthest = 0;
    T.add(obj({{"action", str("window")}, {"left", num(0)}, {"right", num(0)},
               {"note", str("every value is how far you may jump from that index - find the fewest jumps to the end")}}));
    for (int i = 0; i + 1 < n; ++i) {
        int reach = i + a[i];
        T.add(obj({{"action", str("compare")}, {"indices", arrI(one(i))},
                   {"note", str("from index " + to_string(i) + " you can reach index " +
                               to_string(min(reach, n - 1)) +
                               (reach > farthest ? " - further than anything seen in this jump's range"
                                                 : " - not further than " + to_string(farthest)))}}));
        farthest = max(farthest, reach);
        if (i == curEnd) {
            ++jumps;
            curEnd = farthest;
            T.add(obj({{"action", str("window")}, {"left", num(i)},
                       {"right", num(min(curEnd, n - 1))},
                       {"note", str("the scan reached the end of the current jump's range - that is jump " +
                                   to_string(jumps) + ", and it can land anywhere up to index " +
                                   to_string(min(curEnd, n - 1)))}}));
        }
    }
    T.add(obj({{"action", str("lock")}, {"indices", arrI(one(n - 1))},
               {"note", str(to_string(jumps) + " jumps reach the last index")}}));

    cerr << "answer: " << solve(a) << endl;
    T.dump(cout, obj({{"array", arrI(a)}}), {{"answer", num(jumps)}});
    return 0;
}

/*
time:  O(n)
space: O(1)

notes to self:
the loop stops at n-2. Running to n-1 counts an extra jump when the last
index happens to be the end of a range.
*/
