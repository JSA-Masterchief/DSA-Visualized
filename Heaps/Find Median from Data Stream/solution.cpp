// Find Median from Data Stream
// https://leetcode.com/problems/find-median-from-data-stream/
//
// Two heaps facing each other: a max-heap of the lower half and a min-heap
// of the upper half, kept within one element of the same size. The median
// is then always at one or both of the two tops.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int main() {
    vector<int> stream;
    int input[] = {41, 35, 62, 5, 97, 108, 15};
    for (int i = 0; i < 7; ++i) stream.push_back(input[i]);

    // lo is a max-heap (biggest at the back), hi is a min-heap (smallest at
    // the front). Sorted vectors stand in so the whole contents can be drawn.
    vector<int> lo, hi;
    vector<string> medians;

    auto view = [&]() {
        vector<string> v;
        string a, b;
        for (size_t i = 0; i < lo.size(); ++i) a += (a.empty() ? "" : " ") + to_string(lo[i]);
        for (size_t i = 0; i < hi.size(); ++i) b += (b.empty() ? "" : " ") + to_string(hi[i]);
        v.push_back("lower half: " + (a.empty() ? string("(empty)") : a));
        v.push_back("upper half: " + (b.empty() ? string("(empty)") : b));
        return v;
    };
    auto medianNow = [&]() {
        // The frames in the middle of an insertion are deliberately shown in
        // their unbalanced state, so the median is genuinely undefined there.
        // Reading lo.back() on an empty vector is undefined behaviour and it
        // printed a different garbage number on every run, which is how the
        // reproducibility check caught this.
        ostringstream o;
        if (lo.size() == hi.size()) {
            if (lo.empty()) return string("-");
            o << fixed << setprecision(1) << ((double)lo.back() + (double)hi.front()) / 2.0;
        } else if (lo.size() > hi.size()) {
            o << fixed << setprecision(1) << (double)lo.back();
        } else {
            return string("- (mid-insert)");
        }
        return o.str();
    };
    auto frame = [&](const string& note) {
        T.add(obj({{"stack", arrS(view())},
                   {"marks", marks({})},
                   {"panels", obj({{"median", str(medianNow())},
                                   {"sizes", str(to_string(lo.size()) + " / " + to_string(hi.size()))},
                                   {"history", arrS(medians)}})},
                   {"note", str(note)}}));
    };

    frame("a max-heap for the lower half and a min-heap for the upper half, kept balanced");
    for (size_t i = 0; i < stream.size(); ++i) {
        int v = stream[i];
        // always insert into lo first, then shift the largest across
        lo.push_back(v); sort(lo.begin(), lo.end());
        frame(to_string(v) + " arrives - add it to the lower half for now");
        int moved = lo.back(); lo.pop_back();
        hi.push_back(moved); sort(hi.begin(), hi.end());
        frame("move the lower half's largest (" + to_string(moved) +
              ") across, so everything in the upper half really is larger");
        if (hi.size() > lo.size()) {
            int back = hi.front(); hi.erase(hi.begin());
            lo.push_back(back); sort(lo.begin(), lo.end());
            frame("the upper half is now bigger - send its smallest (" + to_string(back) +
                  ") back, keeping the sizes within one");
        }
        medians.push_back(medianNow());
        frame(lo.size() == hi.size()
              ? "even count - the median is the average of the two tops: " + medianNow()
              : "odd count - the lower half holds the extra element, so its top is the median: " +
                medianNow());
    }
    frame("every insertion cost O(log n) and every median query cost O(1)");

    cerr << "final median: " << medians.back() << endl;
    T.dump(cout, obj({{"stackLabel", str("the two heaps")}}));
    return 0;
}

/*
time:  O(log n) per insertion, O(1) per median
space: O(n)

notes to self:
always pushing into lo and then shifting across is what guarantees the
ordering between the halves - pushing straight into whichever heap is
smaller can put a small value in the upper half.
*/
