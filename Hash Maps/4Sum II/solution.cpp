// 4Sum II
// https://leetcode.com/problems/4sum-ii/
//
// Four nested loops would be O(n^4). Split the problem: count every sum of
// one element from A and one from B, then for each pair from C and D look
// up how many stored sums cancel it. O(n^2).
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int main() {
    vector<int> A, B, C, D;
    int a[] = {1, 2}, b[] = {-2, -1}, c[] = {-1, 2}, d[] = {0, 2};
    for (int i = 0; i < 2; ++i) { A.push_back(a[i]); B.push_back(b[i]); C.push_back(c[i]); D.push_back(d[i]); }

    map<int,int> seen;
    long long total = 0;
    auto view = [&]() {
        vector<string> v;
        for (map<int,int>::iterator it = seen.begin(); it != seen.end(); ++it)
            v.push_back("sum " + to_string(it->first) + ": " + to_string(it->second) + " pair(s)");
        return v;
    };
    auto frame = [&](const string& phase, const string& note) {
        T.add(obj({{"stack", arrS(view())},
                   {"marks", marks({})},
                   {"panels", obj({{"phase", str(phase)}, {"quadruples", num(total)}})},
                   {"note", str(note)}}));
    };

    frame("start",
          "four nested loops would be O(n^4) - instead count A+B sums first, then look each one up");
    for (size_t i = 0; i < A.size(); ++i)
        for (size_t j = 0; j < B.size(); ++j) {
            int s = A[i] + B[j];
            seen[s]++;
            frame("A + B",
                  to_string(A[i]) + " + " + to_string(B[j]) + " = " + to_string(s) +
                  " - now seen " + to_string(seen[s]) + " time(s)");
        }
    for (size_t i = 0; i < C.size(); ++i)
        for (size_t j = 0; j < D.size(); ++j) {
            int s = C[i] + D[j];
            int want = -s;
            int hits = seen.count(want) ? seen[want] : 0;
            total += hits;
            frame("C + D",
                  to_string(C[i]) + " + " + to_string(D[j]) + " = " + to_string(s) +
                  ", so it needs an A+B sum of " + to_string(want) + " - there are " +
                  to_string(hits) + ", running total " + to_string(total));
        }
    frame("done", to_string(total) + " quadruples sum to zero");

    cerr << "answer: " << total << endl;
    vector<string> chars;
    chars.push_back("A"); chars.push_back("B"); chars.push_back("C"); chars.push_back("D");
    T.dump(cout, obj({{"input", arrS(chars)}, {"stackLabel", str("A+B sums seen")}}),
           {{"answer", num(total)}});
    return 0;
}

/*
time:  O(n^2)
space: O(n^2)

notes to self:
the counts matter, not just presence - several distinct (i,j) pairs can make
the same sum and each is a different quadruple.
*/
