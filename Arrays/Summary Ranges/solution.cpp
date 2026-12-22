// Summary Ranges
// https://leetcode.com/problems/summary-ranges/
//
// Walk the sorted array and extend the current run while each value is
// exactly one more than the last. When the chain breaks, emit the run - as
// "a" if it is a single number, "a->b" otherwise.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

vector<string> solve(const vector<int>& a) {
    vector<string> out;
    int n = (int)a.size();
    for (int i = 0; i < n;) {
        int j = i;
        while (j + 1 < n && a[j + 1] == a[j] + 1) ++j;
        out.push_back(i == j ? to_string(a[i]) : to_string(a[i]) + "->" + to_string(a[j]));
        i = j + 1;
    }
    return out;
}

int main() {
    vector<int> a = {0, 1, 2, 4, 5, 7, 9, 10, 11};
    int n = (int)a.size();
    vector<string> out;

    T.add(obj({{"cells", arrI(a)}, {"marks", marks({})},
               {"panels", obj({{"ranges", arrS(out)}})},
               {"note", str("group the sorted values into runs of consecutive numbers")}}));
    for (int i = 0; i < n;) {
        int j = i;
        T.add(obj({{"cells", arrI(a)},
                   {"marks", marks({{"is-current", one(i)}})},
                   {"panels", obj({{"ranges", arrS(out)}})},
                   {"note", str("start a new run at " + to_string(a[i]))}}));
        while (j + 1 < n && a[j + 1] == a[j] + 1) {
            ++j;
            vector<int> run;
            for (int k = i; k <= j; ++k) run.push_back(k);
            T.add(obj({{"cells", arrI(a)},
                       {"marks", marks({{"is-window", run}, {"is-current", one(j)}})},
                       {"panels", obj({{"ranges", arrS(out)}})},
                       {"note", str(to_string(a[j]) + " continues the run")}}));
        }
        if (j + 1 < n) {
            T.add(obj({{"cells", arrI(a)},
                       {"marks", marks({{"is-block", one(j + 1)}})},
                       {"panels", obj({{"ranges", arrS(out)}})},
                       {"note", str(to_string(a[j + 1]) + " is not " + to_string(a[j] + 1) +
                                   " - the run ends here")}}));
        }
        out.push_back(i == j ? to_string(a[i]) : to_string(a[i]) + "->" + to_string(a[j]));
        vector<int> run;
        for (int k = i; k <= j; ++k) run.push_back(k);
        T.add(obj({{"cells", arrI(a)},
                   {"marks", marks({{"is-done", run}})},
                   {"panels", obj({{"ranges", arrS(out)}})},
                   {"note", str("emit " + out.back())}}));
        i = j + 1;
    }
    T.add(obj({{"cells", arrI(a)}, {"marks", marks({})},
               {"panels", obj({{"ranges", arrS(out)}})},
               {"note", str(to_string(out.size()) + " ranges cover the whole array")}}));

    vector<string> chk = solve(a);
    cerr << "answer:"; for (size_t i = 0; i < chk.size(); ++i) cerr << " " << chk[i]; cerr << endl;
    vector<string> cl; for (int i = 0; i < n; ++i) cl.push_back(to_string(i));
    T.dump(cout, obj({{"rows", num(1)}, {"cols", num(n)}, {"colLabels", arrS(cl)}}));
    return 0;
}

/*
time:  O(n) - j never moves backwards
space: O(1) beyond the output

notes to self:
a[j+1] == a[j] + 1, not a[j+1] - a[j] == 1 with unsigned types; and the outer
loop must not increment i itself, j already did.
*/
