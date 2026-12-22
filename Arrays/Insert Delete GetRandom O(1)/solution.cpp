// Insert Delete GetRandom O(1)
// https://leetcode.com/problems/insert-delete-getrandom-o1/
//
// A vector gives O(1) random access but O(n) deletion; a hash map gives
// O(1) deletion but no indexing. Together: the map stores each value's
// position, and a delete swaps the victim with the LAST element so the
// vector never has to shift.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int main() {
    vector<int> slots;
    map<int,int> where;
    const int BLANK = INT_MIN;
    const int CAP = 8;

    auto frame = [&](const vector<int>& hot, const string& op, const string& note) {
        vector<int> shown(CAP, BLANK);
        for (size_t i = 0; i < slots.size() && i < CAP; ++i) shown[i] = slots[i];
        vector<string> idx;
        for (map<int,int>::iterator it = where.begin(); it != where.end(); ++it)
            idx.push_back(to_string(it->first) + " at " + to_string(it->second));
        T.add(obj({{"cells", arrN(shown, BLANK)},
                   {"marks", marks({{"is-current", hot}})},
                   {"panels", obj({{"operation", str(op)},
                                   {"value -> index", arrS(idx)},
                                   {"size", num((int)slots.size())}})},
                   {"note", str(note)}}));
    };

    frame(vector<int>(), "start",
          "the vector allows random choice in O(1); the map says where each value lives");

    struct Op { const char* kind; int v; };
    Op ops[] = {{"insert",10}, {"insert",20}, {"insert",30}, {"insert",40},
                {"remove",20}, {"insert",50}, {"remove",10}, {"remove",99}};
    for (size_t t = 0; t < sizeof(ops) / sizeof(ops[0]); ++t) {
        string kind = ops[t].kind;
        int v = ops[t].v;
        if (kind == "insert") {
            if (where.count(v)) { frame(vector<int>(), "insert(" + to_string(v) + ")",
                                        to_string(v) + " is already present - nothing to do"); continue; }
            slots.push_back(v);
            where[v] = (int)slots.size() - 1;
            frame(one((int)slots.size() - 1), "insert(" + to_string(v) + ")",
                  "append " + to_string(v) + " at index " + to_string(slots.size() - 1) +
                  " and record where it went");
        } else {
            if (!where.count(v)) {
                frame(vector<int>(), "remove(" + to_string(v) + ")",
                      to_string(v) + " is not present - the map answers that in O(1)");
                continue;
            }
            int idx = where[v];
            int last = slots.back();
            frame(two(idx, (int)slots.size() - 1), "remove(" + to_string(v) + ")",
                  to_string(v) + " sits at index " + to_string(idx) + "; the last element is " +
                  to_string(last));
            slots[idx] = last;
            where[last] = idx;
            slots.pop_back();
            where.erase(v);
            frame(one(idx), "remove(" + to_string(v) + ")",
                  "move " + to_string(last) + " into the hole and shrink by one - no shifting, so it is O(1)");
        }
    }
    frame(vector<int>(), "done",
          "every operation touched a constant number of entries, including getRandom");

    cerr << "final size: " << slots.size() << endl;
    vector<string> cl;
    for (int i = 0; i < CAP; ++i) cl.push_back(to_string(i));
    T.dump(cout, obj({{"rows", num(1)}, {"cols", num(CAP)}, {"colLabels", arrS(cl)}}));
    return 0;
}

/*
time:  O(1) expected for insert, remove and getRandom
space: O(n)

notes to self:
the map entry for the moved element has to be updated BEFORE the erase, and
removing the last element is the case where idx == size-1 and the swap is a
no-op - both are easy to get wrong.
*/
