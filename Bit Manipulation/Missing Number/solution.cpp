// Missing Number
// https://leetcode.com/problems/missing-number/
//
// XOR every index and every value together. Each number that is present
// appears twice and cancels itself, because x ^ x = 0 - so what survives is
// the one index with no matching value.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int solve(const vector<int>& a) {
    int x = (int)a.size();
    for (int i = 0; i < (int)a.size(); ++i) x ^= i ^ a[i];
    return x;
}

int main() {
    vector<int> a;
    int input[] = {3, 0, 1, 5, 2, 6};   // 0..6 with 4 missing
    for (int i = 0; i < 6; ++i) a.push_back(input[i]);
    int n = (int)a.size();
    const int W = 4;

    auto bin = [&](int v) {
        string s;
        for (int b = W - 1; b >= 0; --b) s += ((v >> b) & 1) ? '1' : '0';
        return s;
    };
    int x = n;
    auto frame = [&](int add, const string& label, const string& note) {
        vector<string> rows;
        if (add >= 0)
            rows.push_back(obj({{"label", str(label)}, {"bits", str(bin(add))},
                                {"value", num(add)}}));
        rows.push_back(obj({{"label", str("running xor")}, {"bits", str(bin(x))},
                            {"value", num(x)}, {"cls", str("is-result")}}));
        T.add(obj({{"rows", raw(rows)},
                   {"marks", marks({})},
                   {"panels", obj({{"array", str("3 0 1 5 2 6")},
                                   {"range", str("0.." + to_string(n))}})},
                   {"note", str(note)}}));
    };

    frame(n, "n = " + to_string(n),
          "seed with n = " + to_string(n) + ", the one index the array does not have");
    for (int i = 0; i < n; ++i) {
        x ^= i;
        frame(i, "index " + to_string(i), "fold in index " + to_string(i));
        x ^= a[i];
        frame(a[i], "value " + to_string(a[i]),
              "fold in value " + to_string(a[i]) +
              " - anything that appears as both an index and a value now cancels out");
    }
    frame(-1, "", "everything paired off except " + to_string(x) +
                  " - that is the missing number");

    cerr << "answer: " << solve(a) << endl;
    T.dump(cout, obj({{"width", num(W)}}), {{"answer", num(x)}});
    return 0;
}

/*
time:  O(n)
space: O(1)

notes to self:
the sum formula n(n+1)/2 - sum(a) also works and is easier to read, but it
can overflow; XOR cannot.
*/
