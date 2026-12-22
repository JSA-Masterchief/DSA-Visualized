// Add Binary
// https://leetcode.com/problems/add-binary/
//
// Schoolbook addition in base 2. Walk both strings from the right adding
// digit + digit + carry; the result bit is the sum mod 2 and the new carry
// is the sum / 2.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

string solve(const string& a, const string& b) {
    string out;
    int i = (int)a.size() - 1, j = (int)b.size() - 1, carry = 0;
    while (i >= 0 || j >= 0 || carry) {
        int sum = carry;
        if (i >= 0) sum += a[i--] - '0';
        if (j >= 0) sum += b[j--] - '0';
        out += char('0' + sum % 2);
        carry = sum / 2;
    }
    reverse(out.begin(), out.end());
    return out;
}

int main() {
    string a = "1011", b = "1101";
    size_t W = max(a.size(), b.size()) + 1;

    string pa = string(W - a.size(), '0') + a;
    string pb = string(W - b.size(), '0') + b;
    // '.' means "not written yet" - a literal 0 here would be impossible to
    // tell apart from a computed 0, which is most of the answer.
    string out(W, '.');

    // rows for the bits renderer: a, b, carry, sum
    auto frame = [&](const string& carryRow, int col, const string& note, const string& panel) {
        vector<string> rows;
        rows.push_back(obj({{"label", str("carry")}, {"bits", str(carryRow)}}));
        rows.push_back(obj({{"label", str("a")}, {"bits", str(pa)}}));
        rows.push_back(obj({{"label", str("b")}, {"bits", str(pb)}}));
        rows.push_back(obj({{"label", str("sum")}, {"bits", str(out)}, {"cls", str("is-ok")}}));
        T.add(obj({{"rows", raw(rows)},
                   {"marks", marks({{"is-current", one(col)}})},
                   {"panels", obj({{"step", str(panel)}})},
                   {"note", str(note)}}));
    };

    string carryRow(W, '.');
    frame(carryRow, -1, "add " + a + " + " + b + " in binary, right to left", "start");

    int i = (int)a.size() - 1, j = (int)b.size() - 1, carry = 0;
    string res;
    for (int col = (int)W - 1; col >= 0; --col) {
        int da = (i >= 0) ? a[i--] - '0' : 0;
        int db = (j >= 0) ? b[j--] - '0' : 0;
        int sum = da + db + carry;
        int bit = sum % 2;
        int nc = sum / 2;
        out[col] = char('0' + bit);
        frame(carryRow, col,
              to_string(da) + " + " + to_string(db) + " + carry " + to_string(carry) + " = " +
              to_string(sum) + ", so write " + to_string(bit) + " and carry " + to_string(nc),
              "column " + to_string(col));
        carry = nc;
        if (col - 1 >= 0) carryRow[col - 1] = char('0' + carry);
        res += char('0' + bit);
    }
    reverse(res.begin(), res.end());
    string trimmed = res;
    size_t p = trimmed.find_first_not_of('0');
    trimmed = (p == string::npos) ? "0" : trimmed.substr(p);
    frame(carryRow, -1, a + " + " + b + " = " + trimmed + " (leading zeros dropped)", "done");

    cerr << "answer: " << solve(a, b) << endl;
    T.dump(cout, obj({{"width", num((int)W)}}), {{"answer", str(trimmed)}});
    return 0;
}

/*
time:  O(max(|a|, |b|))
space: O(max(|a|, |b|)) for the output

notes to self:
the loop condition has to include `carry`, or 1 + 1 comes out as "0".
*/
