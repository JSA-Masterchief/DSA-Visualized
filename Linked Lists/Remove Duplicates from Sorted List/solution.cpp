// Remove Duplicates from Sorted List
// https://leetcode.com/problems/remove-duplicates-from-sorted-list/
//
// Because the list is sorted, every run of equal values is contiguous. Keep
// the first of each run and make it point past the rest.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static vector<int> vals, nxt;
static int head;

static string nameOf(int i) { return i >= 0 ? to_string(vals[i]) : string("null"); }

static void frame(int cur, int look, const vector<int>& dropped, const vector<int>& hot,
                  const string& note) {
    T.add(obj({{"next", arrI(nxt)}, {"head", num(head)},
               {"marks", marks({{"is-current", one(cur)},
                                {"is-next", one(look)},
                                {"is-dim", dropped}})},
               {"linkMarks", marks({{"is-active", hot}})},
               {"panels", obj({{"keeping", str(nameOf(cur))},
                               {"inspecting", str(nameOf(look))},
                               {"removed", num((int)dropped.size())}})},
               {"note", str(note)}}));
}

int main() {
    vals.clear();
    vals.push_back(1); vals.push_back(1); vals.push_back(2);
    vals.push_back(3); vals.push_back(3); vals.push_back(3); vals.push_back(4);
    int n = (int)vals.size();
    nxt.assign(n, -1);
    for (int i = 0; i + 1 < n; ++i) nxt[i] = i + 1;
    head = 0;

    vector<int> dropped;
    int cur = 0;
    frame(cur, nxt[cur], dropped, vector<int>(),
          "the list is sorted, so equal values sit next to each other");
    while (cur >= 0 && nxt[cur] >= 0) {
        int look = nxt[cur];
        bool same = (vals[look] == vals[cur]);
        frame(cur, look, dropped, one(cur),
              nameOf(look) + (same ? " is the same as " + nameOf(cur) + " - unlink it"
                                   : " differs from " + nameOf(cur) + " - keep it"));
        if (same) {
            nxt[cur] = nxt[look];
            dropped.push_back(look);
            frame(cur, nxt[cur], dropped, one(cur),
                  nameOf(cur) + " now points at " + nameOf(nxt[cur]) + ", skipping the duplicate");
        } else {
            cur = look;
        }
    }
    frame(-1, -1, dropped, vector<int>(),
          to_string(dropped.size()) + " duplicate node(s) unlinked; one of each value remains");

    vector<int> order; int c = head;
    while (c >= 0) { order.push_back(vals[c]); c = nxt[c]; }
    cerr << "answer:"; for (size_t i = 0; i < order.size(); ++i) cerr << " " << order[i]; cerr << endl;
    T.dump(cout, obj({{"vals", arrI(vals)}}));
    return 0;
}

/*
time:  O(n)
space: O(1)

notes to self:
do not advance cur after unlinking - the next node might be another copy of
the same value.
*/
