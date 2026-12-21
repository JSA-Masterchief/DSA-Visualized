// Min Stack
// https://leetcode.com/problems/min-stack/
//
// getMin() has to be O(1), so the minimum cannot be searched for. A second
// stack records what the minimum was at each depth; popping the main stack
// pops that history too, restoring the previous minimum for free.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    Trace T;
    vector<int> st, mins;

    auto frame = [&](bool popping, const string& note) {
        T.add(obj({{"stack", arrI(st)},
                   {"popping", boolean(popping)},
                   {"panels", obj({{"min stack", arrI(mins)},
                                   {"getMin()", st.empty() ? str("-") : num(mins.back())}})},
                   {"note", str(note)}}));
    };
    auto push = [&](int v) {
        st.push_back(v);
        mins.push_back(mins.empty() ? v : min(mins.back(), v));
        frame(false, "push " + to_string(v) + " - the minimum is now " + to_string(mins.back()));
    };
    auto pop = [&]() {
        int v = st.back();
        frame(true, "about to pop " + to_string(v));
        st.pop_back(); mins.pop_back();
        frame(false, "popped " + to_string(v) + " - the minimum rolls back to " +
                     (mins.empty() ? string("nothing") : to_string(mins.back())));
    };

    frame(false, "both stacks start empty");
    push(5); push(8); push(2); push(9);
    frame(false, "getMin() reads the top of the min stack: " + to_string(mins.back()) + " - no searching");
    pop();
    pop();
    frame(false, "2 is gone, so the minimum is back to " + to_string(mins.back()));
    push(1);
    frame(false, "every operation here is O(1), including getMin()");

    T.dump(cout, obj({{"stackLabel", str("main stack")}}), {{"finalMin", num(mins.back())}});
}
