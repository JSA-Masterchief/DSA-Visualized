// Daily Temperatures (monotonic stack)
// https://leetcode.com/problems/daily-temperatures/
//
// For each day, how long until it gets warmer? Keep a stack of days that
// are still waiting for a warmer one, with temperatures decreasing down the
// stack. A hotter day resolves every colder day sitting on top of it, so
// each day is pushed and popped once - O(n), not O(n^2).
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> t = {73, 74, 75, 71, 69, 72, 76, 73};
    const int n = (int)t.size();
    const int BLANK = INT_MIN;
    Trace T;

    vector<int> ans(n, 0), shown(n, BLANK);
    vector<int> st;   // indices of days still waiting

    auto frame = [&](int cur, const string& note) {
        vector<string> waiting;
        for (size_t i = 0; i < st.size(); ++i)
            waiting.push_back("day " + to_string(st[i]) + " (" + to_string(t[st[i]]) + ")");
        vector<vector<int> > rows;
        rows.push_back(t); rows.push_back(shown);
        vector<pair<int,int> > curCells, waitCells;
        if (cur >= 0) { curCells.push_back(make_pair(0, cur)); }
        for (size_t i = 0; i < st.size(); ++i) waitCells.push_back(make_pair(0, st[i]));
        T.add(obj({{"cells", gridN(rows, BLANK)},
                   {"marks", marksP({{"is-current", curCells}, {"is-src", waitCells}})},
                   {"panels", obj({{"stack (waiting)", arrS(waiting)}})},
                   {"note", str(note)}}));
    };

    frame(-1, "the stack holds days still waiting for a warmer one");
    for (int i = 0; i < n; ++i) {
        frame(i, "day " + to_string(i) + ": " + to_string(t[i]) + " degrees");
        while (!st.empty() && t[i] > t[st.back()]) {
            int d = st.back(); st.pop_back();
            ans[d] = i - d; shown[d] = ans[d];
            frame(i, to_string(t[i]) + " is warmer than day " + to_string(d) + " (" +
                     to_string(t[d]) + ") - it waited " + to_string(ans[d]) + " day(s)");
        }
        st.push_back(i);
        frame(i, "day " + to_string(i) + " now waits on the stack");
    }
    for (size_t i = 0; i < st.size(); ++i) shown[st[i]] = 0;
    frame(-1, "days left on the stack never get warmer - they stay 0");

    T.dump(cout, obj({{"rows", num(2)}, {"cols", num(n)},
                      {"rowLabels", arrS({"temp", "wait"})}}),
           {{"answer", arrI(ans)}});
}
