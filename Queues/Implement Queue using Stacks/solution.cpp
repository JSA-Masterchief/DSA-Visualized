// Implement Queue using Stacks
// https://leetcode.com/problems/implement-queue-using-stacks/
//
// A stack is last-in-first-out, a queue is first-in-first-out. Pouring one
// stack into another reverses it, so an "in" stack takes pushes and an
// "out" stack serves pops. Each element is moved at most once, so pop is
// O(1) amortised even though a single pour costs O(n).
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    Trace T;
    vector<int> in, out;
    auto frame = [&](const string& note) {
        T.add(obj({{"stack", arrI(in)},
                   {"panels", obj({{"out stack (top = front)", arrI(out)},
                                   {"front", out.empty() ? (in.empty() ? str("-") : str("needs a pour"))
                                                         : num(out.back())}})},
                   {"note", str(note)}}));
    };
    auto push = [&](int v) { in.push_back(v); frame("push " + to_string(v) + " onto the in stack"); };
    auto pour = [&]() {
        frame("out stack is empty - pour the in stack across, which reverses it");
        while (!in.empty()) { out.push_back(in.back()); in.pop_back(); }
        frame("poured - the oldest element is now on top of the out stack");
    };
    auto pop = [&]() {
        if (out.empty()) pour();
        int v = out.back(); out.pop_back();
        frame("pop returns " + to_string(v) + " - the oldest element, exactly like a queue");
    };

    frame("both stacks start empty");
    push(1); push(2); push(3);
    pop();
    pop();
    push(4);
    frame("4 goes on the in stack; the out stack still holds the older items");
    pop();
    pop();
    frame("every element crossed over exactly once - O(1) amortised");

    T.dump(cout, obj({{"stackLabel", str("in stack")}}));
}
