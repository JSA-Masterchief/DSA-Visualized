// Partition List
// https://leetcode.com/problems/partition-list/
//
// Two output chains - one for values below x, one for the rest - built by
// relinking the existing nodes in order, then joined end to end. Appending
// in order is what makes the partition stable.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static vector<int> vals, nxt;
static int head;

static string nameOf(int i) { return i >= 0 ? to_string(vals[i]) : string("null"); }

int main() {
    vals.clear();
    vals.push_back(1); vals.push_back(4); vals.push_back(3);
    vals.push_back(2); vals.push_back(5); vals.push_back(2);
    int n = (int)vals.size();
    int x = 3;
    nxt.assign(n, -1);
    for (int i = 0; i + 1 < n; ++i) nxt[i] = i + 1;
    head = 0;

    int lessHead = -1, lessTail = -1, geHead = -1, geTail = -1;
    auto chain = [&](int h) {
        vector<string> out; int c = h; int g = 0;
        while (c >= 0 && g++ < 20) { out.push_back(to_string(vals[c])); c = nxt[c]; }
        return out;
    };
    auto frame = [&](int cur, const vector<int>& hot, const string& note) {
        vector<string> a = chain(lessHead), b = chain(geHead);
        T.add(obj({{"next", arrI(nxt)}, {"head", num(head)},
                   {"marks", marks({{"is-current", one(cur)}})},
                   {"linkMarks", marks({{"is-active", hot}})},
                   {"panels", obj({{"below " + to_string(x), arrS(a)},
                                   {"at least " + to_string(x), arrS(b)}})},
                   {"note", str(note)}}));
    };

    frame(-1, vector<int>(), "split around x = " + to_string(x) +
                             ", keeping the original order inside each group");
    int cur = head;
    while (cur >= 0) {
        int t = nxt[cur];
        nxt[cur] = -1;
        bool small = vals[cur] < x;
        if (small) {
            if (lessTail < 0) { lessHead = lessTail = cur; }
            else { nxt[lessTail] = cur; lessTail = cur; }
        } else {
            if (geTail < 0) { geHead = geTail = cur; }
            else { nxt[geTail] = cur; geTail = cur; }
        }
        frame(cur, one(cur),
              nameOf(cur) + (small ? " < " : " >= ") + to_string(x) + " - append it to the " +
              (small ? "first" : "second") + " chain");
        cur = t;
    }
    if (lessTail >= 0) {
        nxt[lessTail] = geHead;
        head = lessHead;
        frame(-1, one(lessTail),
              "join the two chains: " + nameOf(lessTail) + " -> " + nameOf(geHead));
    } else {
        head = geHead;
        frame(-1, vector<int>(), "nothing was below x - the second chain is the whole answer");
    }
    frame(-1, vector<int>(), "everything below " + to_string(x) +
                             " comes first, and the relative order inside each group is untouched");

    vector<int> order; int c = head; int g = 0;
    while (c >= 0 && g++ < 50) { order.push_back(vals[c]); c = nxt[c]; }
    cerr << "answer:"; for (size_t i = 0; i < order.size(); ++i) cerr << " " << order[i]; cerr << endl;
    T.dump(cout, obj({{"vals", arrI(vals)}}));
    return 0;
}

/*
time:  O(n)
space: O(1) - no nodes are created, only relinked

notes to self:
cutting each node loose (next = null) before appending it is what stops a
stale pointer from stitching the two chains together early.
*/
