// Asteroid Collision
// https://leetcode.com/problems/asteroid-collision/
//
// Only a right-mover already on the stack can be hit by an incoming
// left-mover, so the stack holds the survivors. Each new asteroid either
// destroys stack tops, dies against one, or is pushed.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

vector<int> solve(const vector<int>& a) {
    vector<int> st;
    for (size_t i = 0; i < a.size(); ++i) {
        int x = a[i];
        bool alive = true;
        while (alive && !st.empty() && st.back() > 0 && x < 0) {
            if (st.back() < -x) st.pop_back();
            else if (st.back() == -x) { st.pop_back(); alive = false; }
            else alive = false;
        }
        if (alive) st.push_back(x);
    }
    return st;
}

int main() {
    vector<int> a;
    a.push_back(5); a.push_back(10); a.push_back(-5);
    a.push_back(-12); a.push_back(8); a.push_back(-8);
    vector<string> chars;
    for (size_t i = 0; i < a.size(); ++i)
        chars.push_back((a[i] > 0 ? "+" : "") + to_string(a[i]));

    vector<int> st;
    auto view = [&]() {
        vector<string> v;
        for (size_t i = 0; i < st.size(); ++i) v.push_back(to_string(st[i]));
        return v;
    };
    auto frame = [&](int i, const string& cls, const string& note) {
        T.add(obj({{"stack", arrS(view())},
                   {"marks", marks({{cls, one(i)}})},
                   {"panels", obj({{"survivors", num((int)st.size())}})},
                   {"note", str(note)}}));
    };

    frame(-1, "is-current",
          "positive moves right, negative moves left - only a right-mover already on the stack can be hit");
    for (size_t i = 0; i < a.size(); ++i) {
        int x = a[i];
        bool alive = true;
        frame((int)i, "is-current",
              to_string(x) + " arrives, heading " + (x > 0 ? "right" : "left"));
        while (alive && !st.empty() && st.back() > 0 && x < 0) {
            int top = st.back();
            if (top < -x) {
                st.pop_back();
                frame((int)i, "is-current",
                      "|" + to_string(x) + "| beats " + to_string(top) + " - the stack top is destroyed");
            } else if (top == -x) {
                st.pop_back(); alive = false;
                frame((int)i, "is-bad",
                      "equal size - both " + to_string(top) + " and " + to_string(x) + " are destroyed");
            } else {
                alive = false;
                frame((int)i, "is-bad",
                      to_string(top) + " is bigger - " + to_string(x) + " is destroyed");
            }
        }
        if (alive) {
            st.push_back(x);
            frame((int)i, "is-ok", to_string(x) + " survives - push it");
        }
    }
    frame(-1, "is-current", to_string(st.size()) + " asteroid(s) left standing");

    vector<int> chk = solve(a);
    cerr << "answer:"; for (size_t i = 0; i < chk.size(); ++i) cerr << " " << chk[i]; cerr << endl;
    T.dump(cout, obj({{"input", arrS(chars)}, {"stackLabel", str("survivors")}}));
    return 0;
}

/*
time:  O(n) - each asteroid is pushed and popped at most once
space: O(n)

notes to self:
two left-movers never collide, and a left-mover meeting a left-mover on the
stack is safe - hence the st.back() > 0 && x < 0 guard.
*/
