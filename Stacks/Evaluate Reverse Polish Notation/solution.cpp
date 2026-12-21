// Evaluate Reverse Polish Notation
// https://leetcode.com/problems/evaluate-reverse-polish-notation/
//
// Postfix needs no brackets and no precedence rules. Push numbers; on an
// operator pop two, apply, push the result. Order matters for - and /:
// the FIRST value popped is the right-hand operand.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<string> tok;
    tok.push_back("4"); tok.push_back("13"); tok.push_back("5");
    tok.push_back("/"); tok.push_back("+"); tok.push_back("2"); tok.push_back("*");
    Trace T;

    vector<int> st;
    auto frame = [&](int cur, bool popping, const string& note) {
        T.add(obj({{"stack", arrI(st)},
                   {"popping", boolean(popping)},
                   {"marks", marks({{"is-current", one(cur)}})},
                   {"panels", obj({{"expression", arrS(tok)}})},
                   {"note", str(note)}}));
    };

    frame(-1, false, "postfix: operators come after their operands, so no brackets are needed");
    for (int i = 0; i < (int)tok.size(); ++i) {
        const string& t = tok[i];
        if (t == "+" || t == "-" || t == "*" || t == "/") {
            frame(i, true, "operator " + t + " - pop the top two values");
            int b = st.back(); st.pop_back();
            int a = st.back(); st.pop_back();
            int r = 0;
            if (t == "+") r = a + b;
            else if (t == "-") r = a - b;
            else if (t == "*") r = a * b;
            else r = a / b;
            st.push_back(r);
            frame(i, false, to_string(a) + " " + t + " " + to_string(b) + " = " + to_string(r) +
                            " - note the first value popped (" + to_string(b) + ") is the right operand");
        } else {
            st.push_back(atoi(t.c_str()));
            frame(i, false, "push the number " + t);
        }
    }
    frame(-1, false, "one value left on the stack - the answer is " + to_string(st.back()));

    T.dump(cout, obj({{"input", arrS(tok)}, {"stackLabel", str("value stack")}}),
           {{"answer", num(st.back())}});
}
