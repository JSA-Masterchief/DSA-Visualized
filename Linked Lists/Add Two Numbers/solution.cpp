// Add Two Numbers
// https://leetcode.com/problems/add-two-numbers/
//
// The digits are stored least significant first, which is exactly the order
// addition wants. Walk both lists together carrying as you go, and append a
// final node if a carry survives the end.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int main() {
    // Two input lists plus the output list, laid out in one row of nodes:
    // [a0 a1 a2] [b0 b1 b2] [s0 s1 s2 s3]
    vector<int> A, B;
    A.push_back(2); A.push_back(4); A.push_back(3);   //  342
    B.push_back(5); B.push_back(6); B.push_back(4);   //  465
    int na = (int)A.size(), nb = (int)B.size();
    int ns = (int)max(na, nb) + 1;

    vector<int> vals;
    for (int i = 0; i < na; ++i) vals.push_back(A[i]);
    for (int i = 0; i < nb; ++i) vals.push_back(B[i]);
    for (int i = 0; i < ns; ++i) vals.push_back(0);
    int offA = 0, offB = na, offS = na + nb;
    int total = (int)vals.size();

    // Links: each list is a chain among its own nodes.
    vector<int> nxt(total, -1);
    for (int i = 0; i + 1 < na; ++i) nxt[offA + i] = offA + i + 1;
    for (int i = 0; i + 1 < nb; ++i) nxt[offB + i] = offB + i + 1;

    int built = 0, carry = 0;
    auto frame = [&](int ia, int ib, int isum, const string& note) {
        vector<int> cur, prev, nextm, dim;
        if (ia >= 0) cur.push_back(offA + ia);
        if (ib >= 0) cur.push_back(offB + ib);
        if (isum >= 0) nextm.push_back(offS + isum);
        for (int i = built; i < ns; ++i) dim.push_back(offS + i);
        T.add(obj({{"next", arrI(nxt)}, {"head", num(0)},
                   {"marks", marks({{"is-current", cur}, {"is-done", nextm}, {"is-dim", dim}})},
                   {"panels", obj({{"carry", num(carry)},
                                   {"digits written", num(built)}})},
                   {"note", str(note)}}));
    };

    frame(-1, -1, -1,
          "digits are stored least significant first - add column by column, left to right");
    int i = 0;
    while (i < na || i < nb || carry) {
        int da = (i < na) ? A[i] : 0;
        int db = (i < nb) ? B[i] : 0;
        int sum = da + db + carry;
        vals[offS + i] = sum % 10;
        if (i > 0) nxt[offS + i - 1] = offS + i;
        built = i + 1;
        frame(i < na ? i : -1, i < nb ? i : -1, i,
              to_string(da) + " + " + to_string(db) + " + carry " + to_string(carry) + " = " +
              to_string(sum) + " - write " + to_string(sum % 10) + ", carry " + to_string(sum / 10));
        carry = sum / 10;
        ++i;
    }
    frame(-1, -1, -1, "no digits and no carry left - the sum list is complete");

    long long va = 0, vb = 0;
    for (int k = na - 1; k >= 0; --k) va = va * 10 + A[k];
    for (int k = nb - 1; k >= 0; --k) vb = vb * 10 + B[k];
    cerr << "answer: " << va << " + " << vb << " = " << va + vb << endl;
    T.dump(cout, obj({{"vals", arrI(vals)}}));
    return 0;
}

/*
time:  O(max(m, n))
space: O(max(m, n)) for the result

notes to self:
the loop condition includes `carry`, which is what makes 5 -> 5 come out as
0 -> 1 rather than 0.
*/
