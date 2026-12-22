// LRU Cache
// https://leetcode.com/problems/lru-cache/
//
// A hash map from key to node, plus a doubly linked list in recency order.
// The map gives O(1) lookup, the list gives O(1) "move to front" and O(1)
// "drop the back" - neither structure can do both alone.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static const int CAP = 3;

int main() {
    // order[0] is the most recently used.
    vector<pair<int,int> > order;      // (key, value)
    vector<string> log;

    auto keysView = [&]() {
        vector<string> v;
        for (size_t i = 0; i < order.size(); ++i)
            v.push_back("k" + to_string(order[i].first) + "=" + to_string(order[i].second));
        return v;
    };
    auto frame = [&](const string& op, const string& note) {
        T.add(obj({{"stack", arrS(keysView())},
                   {"marks", marks({})},
                   {"panels", obj({{"operation", str(op)},
                                   {"capacity", str(to_string(order.size()) + " / " + to_string(CAP))},
                                   {"history", arrS(log)}})},
                   {"note", str(note)}}));
    };
    auto find = [&](int k) {
        for (size_t i = 0; i < order.size(); ++i) if (order[i].first == k) return (int)i;
        return -1;
    };

    frame("start", "capacity " + to_string(CAP) +
                   "; the list is kept in recency order, most recent first");

    // put(1,1) put(2,2) get(1) put(3,3) put(4,4) get(2) get(3) get(4)
    struct Op { const char* kind; int k; int v; };
    Op ops[] = {
        {"put", 1, 10}, {"put", 2, 20}, {"get", 1, 0}, {"put", 3, 30},
        {"put", 4, 40}, {"get", 2, 0},  {"get", 3, 0}, {"put", 1, 11}, {"get", 4, 0}
    };
    for (size_t t = 0; t < sizeof(ops) / sizeof(ops[0]); ++t) {
        int k = ops[t].k;
        bool isPut = (string(ops[t].kind) == "put");
        int at = find(k);
        if (isPut) {
            string label = "put(" + to_string(k) + ", " + to_string(ops[t].v) + ")";
            if (at >= 0) {
                order.erase(order.begin() + at);
                order.insert(order.begin(), make_pair(k, ops[t].v));
                log.push_back(label);
                frame(label, "key " + to_string(k) +
                             " already exists - overwrite it and move it to the front");
            } else {
                if ((int)order.size() == CAP) {
                    int victim = order.back().first;
                    order.pop_back();
                    frame(label, "the cache is full - evict key " + to_string(victim) +
                                 ", the least recently used");
                }
                order.insert(order.begin(), make_pair(k, ops[t].v));
                log.push_back(label);
                frame(label, "insert key " + to_string(k) + " at the front");
            }
        } else {
            string label = "get(" + to_string(k) + ")";
            if (at < 0) {
                log.push_back(label + " -> -1");
                frame(label, "key " + to_string(k) + " is not in the cache - return -1");
            } else {
                pair<int,int> e = order[at];
                order.erase(order.begin() + at);
                order.insert(order.begin(), e);
                log.push_back(label + " -> " + to_string(e.second));
                frame(label, "hit - return " + to_string(e.second) +
                             " and move key " + to_string(k) + " to the front");
            }
        }
    }
    frame("done", "every operation was O(1): the map finds the node, the list reorders it");

    cerr << "final order:";
    for (size_t i = 0; i < order.size(); ++i) cerr << " " << order[i].first;
    cerr << endl;
    T.dump(cout, obj({{"stackLabel", str("recency order (front = newest)")}}));
    return 0;
}

/*
time:  O(1) per get and put
space: O(capacity)

notes to self:
a map alone cannot answer "which key is oldest", and a list alone cannot find
a key in O(1). The pairing is the whole design.
*/
