// Reorganize String
// https://leetcode.com/problems/reorganize-string/
//
// Always place the most frequent character that is not the one just placed.
// A max-heap keyed on remaining count supplies it. If any character occurs
// more than ceil(n/2) times no arrangement exists at all.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int main() {
    string s = "aaabbcdd";
    int n = (int)s.size();
    int cnt[26] = {0};
    for (int i = 0; i < n; ++i) cnt[s[i] - 'a']++;

    int mx = 0; char mxc = 'a';
    for (int c = 0; c < 26; ++c) if (cnt[c] > mx) { mx = cnt[c]; mxc = (char)('a' + c); }

    string out;
    char last = 0;
    auto heapView = [&]() {
        vector<pair<int,char> > v;
        for (int c = 0; c < 26; ++c) if (cnt[c]) v.push_back(make_pair(-cnt[c], (char)('a' + c)));
        sort(v.begin(), v.end());
        vector<string> r;
        for (size_t i = 0; i < v.size(); ++i)
            r.push_back(string(1, v[i].second) + " x" + to_string(-v[i].first));
        return r;
    };
    auto frame = [&](const string& note) {
        T.add(obj({{"stack", arrS(heapView())},
                   {"marks", marks({})},
                   {"panels", obj({{"result", str(out.empty() ? "(empty)" : out)},
                                   {"last placed", str(last ? string(1, last) : string("-"))}})},
                   {"note", str(note)}}));
    };

    frame("the commonest character is '" + string(1, mxc) + "' with " + to_string(mx) +
          " copies; the limit is ceil(" + to_string(n) + "/2) = " + to_string((n + 1) / 2));
    if (mx > (n + 1) / 2) {
        frame("over the limit - no arrangement can keep them apart, so the answer is the empty string");
    } else {
        frame("within the limit, so an arrangement exists - build it greedily");
        for (int step = 0; step < n; ++step) {
            int pick = -1;
            for (int c = 0; c < 26; ++c) {
                if (!cnt[c] || (char)('a' + c) == last) continue;
                if (pick < 0 || cnt[c] > cnt[pick]) pick = c;
            }
            char ch = (char)('a' + pick);
            cnt[pick]--;
            out += ch;
            frame(string("the commonest character that is not '") +
                  (last ? string(1, last) : string("nothing")) + "' is '" + ch +
                  "' - place it, " + to_string(cnt[pick]) + " left");
            last = ch;
        }
        bool ok = true;
        for (size_t i = 1; i < out.size(); ++i) if (out[i] == out[i - 1]) ok = false;
        frame("result \"" + out + "\" - no two adjacent characters are equal: " +
              (ok ? "valid" : "INVALID"));
    }

    cerr << "answer: " << out << endl;
    vector<string> chars;
    for (int i = 0; i < n; ++i) chars.push_back(string(1, s[i]));
    T.dump(cout, obj({{"input", arrS(chars)}, {"stackLabel", str("remaining counts")}}),
           {{"answer", str(out)}});
    return 0;
}

/*
time:  O(n log k) with a real heap
space: O(k)

notes to self:
greedy is correct because taking the commonest available character keeps the
remaining counts as balanced as possible, which is exactly the condition
that keeps a later placement from being forced into a repeat.
*/
