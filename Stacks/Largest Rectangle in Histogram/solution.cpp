// Largest Rectangle in Histogram
// https://leetcode.com/problems/largest-rectangle-in-histogram/
//
// A bar's rectangle can only stretch while its neighbours are at least as
// tall. Keep a stack of bars with increasing heights; when a shorter bar
// arrives, every taller bar on the stack has just found its right edge, so
// its rectangle can be settled. Each bar is pushed and popped once.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> h = {2, 1, 5, 6, 2, 3};
    const int n = (int)h.size();
    Trace T;

    vector<int> st;          // indices, heights increasing
    int best = 0, bl = 0, br = 0;

    auto frame = [&](int cur, const string& action, const string& note) {
        T.add(obj({{"action", str(action)},
                   {"index", num(cur < 0 ? 0 : cur)},
                   {"indices", arrI(st)},
                   {"left", num(bl)}, {"right", num(br)},
                   {"panels", obj({{"stack", arrI(st)}, {"best area", num(best)}})},
                   {"note", str(note)}}));
    };

    for (int i = 0; i <= n; ++i) {
        int cur = (i == n) ? 0 : h[i];
        if (i < n)
            frame(i, "visit", "bar " + to_string(i) + " has height " + to_string(h[i]));
        else
            frame(n - 1, "visit", "past the end - treat it as height 0 so the stack drains");
        while (!st.empty() && h[st.back()] > cur) {
            int top = st.back(); st.pop_back();
            int leftEdge = st.empty() ? 0 : st.back() + 1;
            int width = i - leftEdge;
            int area = h[top] * width;
            if (area > best) { best = area; bl = leftEdge; br = i - 1; }
            frame(top, "window", "bar " + to_string(top) + " (height " + to_string(h[top]) +
                                 ") is blocked here - it spans " + to_string(leftEdge) + ".." +
                                 to_string(i - 1) + ", area " + to_string(h[top]) + " x " +
                                 to_string(width) + " = " + to_string(area));
        }
        st.push_back(i < n ? i : n - 1);
        if (i < n) frame(i, "visit", "push bar " + to_string(i) + " - the stack stays increasing");
    }
    T.add(obj({{"action", str("window")}, {"left", num(bl)}, {"right", num(br)},
               {"panels", obj({{"best area", num(best)}})},
               {"note", str("largest rectangle is " + to_string(best) + ", spanning bars " +
                            to_string(bl) + ".." + to_string(br))}}));

    T.dump(cout, obj({{"array", arrI(h)}}), {{"answer", num(best)}});
}
