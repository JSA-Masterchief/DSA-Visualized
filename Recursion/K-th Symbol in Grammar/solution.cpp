// K-th Symbol in Grammar
// https://leetcode.com/problems/k-th-symbol-in-grammar/
//
// Row n is row n-1 with every 0 becoming "01" and every 1 becoming "10".
// So the k-th symbol depends only on its parent in the previous row: it
// equals the parent when k is odd, and its opposite when k is even. No row
// is ever built.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int solve(int n, int k) {
    if (n == 1) return 0;
    int parent = solve(n - 1, (k + 1) / 2);
    return (k % 2 == 1) ? parent : 1 - parent;
}

int main() {
    int N = 5, K = 6;

    // Descend to the base case recording the chain, then come back up.
    vector<pair<int,int> > chain;   // (row, position)
    {
        int n = N, k = K;
        while (true) {
            chain.push_back(make_pair(n, k));
            if (n == 1) break;
            k = (k + 1) / 2;
            --n;
        }
    }

    auto frame = [&](int depth, int value, const string& note) {
        vector<string> stackView;
        for (int i = 0; i <= depth && i < (int)chain.size(); ++i)
            stackView.push_back("row " + to_string(chain[i].first) + ", position " +
                                to_string(chain[i].second));
        T.add(obj({{"stack", arrS(stackView)},
                   {"marks", marks({})},
                   {"panels", obj({{"row", num(chain[min(depth, (int)chain.size() - 1)].first)},
                                   {"position", num(chain[min(depth, (int)chain.size() - 1)].second)},
                                   {"value", str(value < 0 ? string("?") : to_string(value))}})},
                   {"note", str(note)}}));
    };

    frame(0, -1,
          "find symbol " + to_string(K) + " of row " + to_string(N) +
          " without building a single row - each row doubles in length");
    for (size_t i = 0; i + 1 < chain.size(); ++i) {
        int k = chain[i].second;
        frame((int)i, -1,
              "position " + to_string(k) + " in row " + to_string(chain[i].first) +
              " comes from position " + to_string(chain[i + 1].second) + " in row " +
              to_string(chain[i + 1].first) + " - " +
              (k % 2 == 1 ? "k is odd, so it will be the SAME as its parent"
                          : "k is even, so it will be the OPPOSITE of its parent"));
    }
    frame((int)chain.size() - 1, 0,
          "row 1 is just \"0\" - the base case, so the answer starts from 0");
    int value = 0;
    for (int i = (int)chain.size() - 2; i >= 0; --i) {
        int k = chain[i].second;
        int before = value;
        value = (k % 2 == 1) ? value : 1 - value;
        frame(i, value,
              "back in row " + to_string(chain[i].first) + ": parent was " + to_string(before) +
              ", k = " + to_string(k) + " is " + (k % 2 ? "odd" : "even") + " - so this symbol is " +
              to_string(value));
    }
    frame(0, value,
          "symbol " + to_string(K) + " of row " + to_string(N) + " is " + to_string(value) +
          ", found in " + to_string(chain.size() - 1) + " steps rather than 2^" +
          to_string(N - 1) + " characters");

    cerr << "answer: " << solve(N, K) << endl;
    T.dump(cout, obj({{"stackLabel", str("call chain")}}), {{"answer", num(value)}});
    return 0;
}

/*
time:  O(n) - one step per row
space: O(n) of recursion

notes to self:
the parent of position k is (k+1)/2 with 1-based positions. Getting that
off by one is the only real hazard here.
*/
