// Design Circular Queue
// https://leetcode.com/problems/design-circular-queue/
//
// A fixed array with a head index and a count. Positions wrap with modulo,
// so nothing is ever shifted and every operation is O(1). The count (not
// head == tail) is what tells full apart from empty.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static const int CAP = 5;

int main() {
    const int BLANK = INT_MIN;
    vector<int> buf(CAP, BLANK);
    int head = 0, count = 0;

    auto frame = [&](const string& op, int hot, const string& note) {
        vector<int> live, headMark, tailMark;
        for (int i = 0; i < count; ++i) live.push_back((head + i) % CAP);
        if (count) {
            headMark.push_back(head);
            tailMark.push_back((head + count - 1) % CAP);
        }
        vector<int> cur;
        if (hot >= 0) cur.push_back(hot);
        T.add(obj({{"cells", arrN(buf, BLANK)},
                   {"marks", marks({{"is-window", live}, {"is-done", headMark},
                                    {"is-compare", tailMark}, {"is-current", cur}})},
                   {"panels", obj({{"operation", str(op)},
                                   {"head", num(head)},
                                   {"size", str(to_string(count) + " / " + to_string(CAP))}})},
                   {"note", str(note)}}));
    };

    frame("start", -1,
          "capacity " + to_string(CAP) + "; head marks the front, and the count says how many are live");

    struct Op { const char* kind; int v; };
    Op ops[] = {
        {"push", 10}, {"push", 20}, {"push", 30}, {"pop", 0}, {"pop", 0},
        {"push", 40}, {"push", 50}, {"push", 60}, {"push", 70}, {"push", 80},
        {"pop", 0}, {"push", 90}
    };
    for (size_t t = 0; t < sizeof(ops) / sizeof(ops[0]); ++t) {
        string kind = ops[t].kind;
        if (kind == "push") {
            string label = "enqueue(" + to_string(ops[t].v) + ")";
            if (count == CAP) {
                frame(label, -1, "the queue is full - enqueue is refused, nothing is overwritten");
            } else {
                int slot = (head + count) % CAP;
                buf[slot] = ops[t].v;
                ++count;
                frame(label, slot,
                      "write " + to_string(ops[t].v) + " at slot (head + size) mod " +
                      to_string(CAP) + " = " + to_string(slot));
            }
        } else {
            if (count == 0) {
                frame("dequeue()", -1, "the queue is empty - nothing to remove");
            } else {
                int slot = head;
                int v = buf[slot];
                buf[slot] = BLANK;
                head = (head + 1) % CAP;
                --count;
                frame("dequeue()", slot,
                      "take " + to_string(v) + " from slot " + to_string(slot) +
                      " and move head to " + to_string(head) + " - no shifting");
            }
        }
    }
    frame("done", -1,
          "the buffer wrapped around several times; every operation touched a constant number of cells");

    cerr << "final size: " << count << endl;
    vector<string> cl;
    for (int i = 0; i < CAP; ++i) cl.push_back("slot " + to_string(i));
    T.dump(cout, obj({{"rows", num(1)}, {"cols", num(CAP)}, {"colLabels", arrS(cl)}}));
    return 0;
}

/*
time:  O(1) per operation
space: O(capacity)

notes to self:
head == tail is ambiguous between full and empty, which is why a separate
count (or a deliberately wasted slot) is needed.
*/
