// Rotate List
// https://leetcode.com/problems/rotate-list/
//
// Close the list into a ring, then cut it open again at the right place.
// Rotating by k is the same as rotating by k mod n, so the new tail is
// n - k%n steps along from the head.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static vector<int> vals, nxt;
static int head;

static string nameOf(int i) { return i >= 0 ? to_string(vals[i]) : string("null"); }

static void frame(const vector<int>& cur, const vector<int>& hot, const string& panel,
                  const string& note) {
    T.add(obj({{"next", arrI(nxt)}, {"head", num(head)},
               {"marks", marks({{"is-current", cur}})},
               {"linkMarks", marks({{"is-active", hot}})},
               {"panels", obj({{"step", str(panel)}, {"head", str(nameOf(head))}})},
               {"note", str(note)}}));
}

int main() {
    vals.clear();
    for (int v = 1; v <= 5; ++v) vals.push_back(v);
    int n = (int)vals.size();
    int k = 7;
    nxt.assign(n, -1);
    for (int i = 0; i + 1 < n; ++i) nxt[i] = i + 1;
    head = 0;

    frame(vector<int>(), vector<int>(), "start",
          "rotate right by k = " + to_string(k) + " on a list of " + to_string(n) + " nodes");

    int tail = 0, len = 1;
    while (nxt[tail] >= 0) { tail = nxt[tail]; ++len; }
    frame(one(tail), vector<int>(), "measure",
          "walk to the tail: " + nameOf(tail) + ", length " + to_string(len));

    int eff = k % len;
    frame(vector<int>(), vector<int>(), "reduce",
          to_string(k) + " mod " + to_string(len) + " = " + to_string(eff) +
          " - a full turn changes nothing");
    if (eff == 0) {
        frame(vector<int>(), vector<int>(), "done", "k is a multiple of the length - the list is unchanged");
    } else {
        nxt[tail] = head;
        frame(two(tail, head), one(tail), "close the ring",
              "link the tail " + nameOf(tail) + " back to the head " + nameOf(head) +
              " - now it is a ring");

        int steps = len - eff;
        int newTail = head;
        frame(one(newTail), vector<int>(), "walk",
              "the new tail is " + to_string(steps) + " step(s) along from the old head");
        for (int s = 1; s < steps; ++s) {
            newTail = nxt[newTail];
            frame(one(newTail), vector<int>(), "walk",
                  "step " + to_string(s) + ": at " + nameOf(newTail));
        }
        int newHead = nxt[newTail];
        nxt[newTail] = -1;
        head = newHead;
        frame(two(newTail, newHead), one(newTail), "cut",
              "cut after " + nameOf(newTail) + " - " + nameOf(newHead) + " is the new head");
    }
    frame(vector<int>(), vector<int>(), "done", "rotated right by " + to_string(k % len));

    vector<int> order; int c = head; int guard = 0;
    while (c >= 0 && guard++ < 50) { order.push_back(vals[c]); c = nxt[c]; }
    cerr << "answer:"; for (size_t i = 0; i < order.size(); ++i) cerr << " " << order[i]; cerr << endl;
    T.dump(cout, obj({{"vals", arrI(vals)}}));
    return 0;
}

/*
time:  O(n)
space: O(1)

notes to self:
k can be far bigger than the list; without the mod the walk runs off the end.
And eff == 0 must be handled, or the ring is never reopened.
*/
