// Happy Number
// https://leetcode.com/problems/happy-number/
//
// Replace the number by the sum of the squares of its digits and repeat. It
// either reaches 1 or enters a cycle, and a set of seen values detects the
// cycle. (Floyd's two pointers do it in O(1) space.)
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

static int nextOf(int x) {
    int s = 0;
    while (x) { int d = x % 10; s += d * d; x /= 10; }
    return s;
}

bool solve(int n) {
    set<int> seen;
    while (n != 1 && !seen.count(n)) { seen.insert(n); n = nextOf(n); }
    return n == 1;
}

int main() {
    int start = 19;
    set<int> seen;
    vector<string> chain;
    int n = start;

    auto frame = [&](const string& cls, const string& note) {
        T.add(obj({{"stack", arrS(chain)},
                   {"marks", marks({})},
                   {"panels", obj({{"current", num(n)},
                                   {"seen", num((int)seen.size())},
                                   {cls == "is-bad" ? "result" : "status",
                                    str(cls == "is-bad" ? "cycle" : cls == "is-ok" ? "happy" : "running")}})},
                   {"note", str(note)}}));
    };

    chain.push_back(to_string(n));
    frame("is-current", "start at " + to_string(n) +
                        " and keep replacing it with the sum of its squared digits");
    while (n != 1 && !seen.count(n)) {
        seen.insert(n);
        int x = n, s = 0;
        string work;
        while (x) {
            int d = x % 10;
            work = to_string(d) + "^2" + (work.empty() ? "" : " + " + work);
            s += d * d; x /= 10;
        }
        n = s;
        chain.push_back(to_string(n));
        frame(n == 1 ? "is-ok" : "is-current",
              work + " = " + to_string(n));
    }
    bool happy = (n == 1);
    frame(happy ? "is-ok" : "is-bad",
          happy ? "reached 1 - " + to_string(start) + " is a happy number"
                : to_string(n) + " has been seen before - this is a cycle, so it never reaches 1");

    cerr << "answer: " << (solve(start) ? "true" : "false") << endl;
    T.dump(cout, obj({{"stackLabel", str("chain")}}), {{"answer", boolean(happy)}});
    return 0;
}

/*
time:  O(log n) per step, and the chain is short - values collapse below 243
       quickly, so there are only finitely many states
space: O(1) with Floyd's cycle detection, O(chain) with a set

notes to self:
every unhappy number falls into the same cycle: 4 16 37 58 89 145 42 20 4.
*/
