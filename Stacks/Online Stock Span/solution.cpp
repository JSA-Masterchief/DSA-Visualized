// Online Stock Span
// https://leetcode.com/problems/online-stock-span/
//
// The span is how many consecutive days back the price stayed at or below
// today's. A monotonically decreasing stack lets each popped day donate its
// own span, so the whole history is never rescanned.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

vector<int> solve(const vector<int>& p) {
    vector<int> out;
    vector<pair<int,int> > st;   // (price, span)
    for (size_t i = 0; i < p.size(); ++i) {
        int span = 1;
        while (!st.empty() && st.back().first <= p[i]) { span += st.back().second; st.pop_back(); }
        st.push_back(make_pair(p[i], span));
        out.push_back(span);
    }
    return out;
}

int main() {
    vector<int> p;
    p.push_back(100); p.push_back(80); p.push_back(60);
    p.push_back(70);  p.push_back(60); p.push_back(75); p.push_back(85);
    int n = (int)p.size();
    const int NONE = INT_MIN;
    vector<int> spans(n, NONE);
    vector<pair<int,int> > st;

    auto view = [&]() {
        vector<string> v;
        for (size_t k = 0; k < st.size(); ++k)
            v.push_back(to_string(st[k].first) + " (span " + to_string(st[k].second) + ")");
        return v;
    };
    auto frame = [&](int i, const string& cls, const string& note) {
        T.add(obj({{"cells", arrN(spans, NONE)},
                   {"marks", marks({{cls, one(i)}})},
                   {"panels", obj({{"stack", arrS(view())}})},
                   {"note", str(note)}}));
    };

    frame(-1, "is-current",
          "span = how many days back, counting today, the price stayed at or below today's");
    for (int i = 0; i < n; ++i) {
        int span = 1;
        frame(i, "is-current",
              "day " + to_string(i) + ", price " + to_string(p[i]) + " - start the span at 1 (today)");
        while (!st.empty() && st.back().first <= p[i]) {
            span += st.back().second;
            frame(i, "is-window",
                  to_string(st.back().first) + " <= " + to_string(p[i]) +
                  " - absorb its span of " + to_string(st.back().second) +
                  ", span is now " + to_string(span));
            st.pop_back();
        }
        st.push_back(make_pair(p[i], span));
        spans[i] = span;
        frame(i, "is-done",
              "nothing bigger left to absorb - day " + to_string(i) + " has span " + to_string(span));
    }
    frame(-1, "is-current",
          "every day answered; each price was pushed once and popped at most once");

    vector<int> chk = solve(p);
    cerr << "answer:"; for (size_t i = 0; i < chk.size(); ++i) cerr << " " << chk[i]; cerr << endl;
    vector<string> cl;
    for (int i = 0; i < n; ++i) cl.push_back(to_string(p[i]));
    T.dump(cout, obj({{"rows", num(1)}, {"cols", num(n)}, {"colLabels", arrS(cl)}}));
    return 0;
}

/*
time:  O(n) amortised across all calls
space: O(n)

notes to self:
absorbing the popped day's span is the trick - without it you would have to
walk back over days that were already summarised.
*/
