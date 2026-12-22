// Next Greater Element II  (circular)
// https://leetcode.com/problems/next-greater-element-ii/
//
// A monotonic stack of indices waiting for their answer. Each new value
// resolves everything smaller than it that is still waiting. Two passes over
// the array handle the wraparound.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

vector<int> solve(const vector<int>& a) {
    int n = (int)a.size();
    vector<int> res(n, -1), st;
    for (int pass = 0; pass < 2 * n; ++pass) {
        int i = pass % n;
        while (!st.empty() && a[st.back()] < a[i]) { res[st.back()] = a[i]; st.pop_back(); }
        if (pass < n) st.push_back(i);
    }
    return res;
}

int main() {
    vector<int> a;
    a.push_back(3); a.push_back(8); a.push_back(4);
    a.push_back(1); a.push_back(9); a.push_back(7);
    int n = (int)a.size();
    const int NONE = INT_MIN;
    vector<int> res(n, NONE), st;

    auto view = [&]() {
        vector<string> v;
        for (size_t k = 0; k < st.size(); ++k)
            v.push_back("i" + to_string(st[k]) + " = " + to_string(a[st[k]]));
        return v;
    };
    auto frame = [&](int i, const string& cls, const string& lap, const string& note) {
        T.add(obj({{"cells", arrN(res, NONE)},
                   {"marks", marks({{cls, one(i)}})},
                   {"panels", obj({{"waiting", arrS(view())}, {"pass", str(lap)}})},
                   {"note", str(note)}}));
    };

    frame(-1, "is-current", "first lap",
          "the stack holds indices still waiting for a bigger value to their right");
    for (int pass = 0; pass < 2 * n; ++pass) {
        int i = pass % n;
        string lap = (pass < n) ? "first lap" : "wraparound lap";
        frame(i, "is-current", lap,
              "look at a[" + to_string(i) + "] = " + to_string(a[i]) +
              (pass < n ? "" : " again, for the circular wrap"));
        while (!st.empty() && a[st.back()] < a[i]) {
            int j = st.back();
            res[j] = a[i];
            st.pop_back();
            frame(j, "is-done", lap,
                  to_string(a[i]) + " is the first bigger value right of index " + to_string(j) +
                  " (" + to_string(a[j]) + ") - answer resolved");
        }
        if (pass < n) {
            st.push_back(i);
            frame(i, "is-window", lap,
                  "index " + to_string(i) + " has no answer yet - push it and wait");
        }
    }
    frame(-1, "is-current", "done",
          "anything still on the stack never found a bigger value - those stay -1");

    vector<int> chk = solve(a);
    cerr << "answer:"; for (size_t i = 0; i < chk.size(); ++i) cerr << " " << chk[i]; cerr << endl;
    vector<string> cl;
    for (int i = 0; i < n; ++i) cl.push_back(to_string(a[i]));
    T.dump(cout, obj({{"rows", num(1)}, {"cols", num(n)}, {"colLabels", arrS(cl)}}));
    return 0;
}

/*
time:  O(n) - each index is pushed once and popped once across both laps
space: O(n)

notes to self:
the second lap must not push anything, or indices wait forever. Values
remaining on the stack at the end genuinely have no greater element.
*/
