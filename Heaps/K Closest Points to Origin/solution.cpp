// K Closest Points to Origin
// https://leetcode.com/problems/k-closest-points-to-origin/
//
// A max-heap capped at size k. Each point is pushed, and if the heap grows
// past k the farthest point in it is discarded - so the heap always holds
// the k closest seen so far. No square roots are needed; squared distance
// orders points identically.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;
static const int K = 3;

int main() {
    vector<pair<int,int> > pts;
    pts.push_back(make_pair(3, 3));
    pts.push_back(make_pair(5, -1));
    pts.push_back(make_pair(-2, 4));
    pts.push_back(make_pair(1, 1));
    pts.push_back(make_pair(-4, -4));
    pts.push_back(make_pair(0, 2));
    int n = (int)pts.size();

    // (squared distance, point index), kept sorted so the farthest is last.
    vector<pair<int,int> > heap;
    auto d2 = [&](int i) { return pts[i].first * pts[i].first + pts[i].second * pts[i].second; };
    auto frame = [&](int cur, const string& cls, const string& note) {
        vector<int> in, dropped;
        for (size_t i = 0; i < heap.size(); ++i) in.push_back(heap[i].second);
        vector<string> hv;
        for (size_t i = 0; i < heap.size(); ++i)
            hv.push_back("p" + to_string(heap[i].second) + " d2=" + to_string(heap[i].first));
        T.add(obj({{"marks", marks({{"is-done", in}, {cls, one(cur)}})},
                   {"panels", obj({{"heap (max at the end)", arrS(hv)},
                                   {"k", num(K)}})},
                   {"note", str(note)}}));
        (void)dropped;
    };

    frame(-1, "is-current",
          "keep the k = " + to_string(K) +
          " closest points; squared distance orders them the same as real distance, so no square roots");
    for (int i = 0; i < n; ++i) {
        int d = d2(i);
        heap.push_back(make_pair(d, i));
        sort(heap.begin(), heap.end());
        frame(i, "is-current",
              "point " + to_string(i) + " (" + to_string(pts[i].first) + "," +
              to_string(pts[i].second) + ") has squared distance " + to_string(d) + " - push it");
        if ((int)heap.size() > K) {
            pair<int,int> worst = heap.back();
            heap.pop_back();
            frame(worst.second, "is-bad",
                  "the heap holds " + to_string(K + 1) + " - drop the farthest, point " +
                  to_string(worst.second) + " at squared distance " + to_string(worst.first));
        }
    }
    frame(-1, "is-current",
          "the k closest points remain; every other point was discarded as soon as it was beaten");

    cerr << "answer:";
    for (size_t i = 0; i < heap.size(); ++i) cerr << " p" << heap[i].second;
    cerr << endl;

    vector<string> ps;
    for (int i = 0; i < n; ++i)
        ps.push_back("[" + to_string(pts[i].first) + "," + to_string(pts[i].second) + "]");
    string ptsJson = "[";
    for (int i = 0; i < n; ++i) {
        if (i) ptsJson += ",";
        ptsJson += "[" + to_string(pts[i].first) + "," + to_string(pts[i].second) + "]";
    }
    ptsJson += "]";
    T.dump(cout, obj({{"pts", ptsJson}, {"width", num(420)}, {"height", num(300)}}));
    return 0;
}

/*
time:  O(n log k)
space: O(k)

notes to self:
a MAX-heap for the k SMALLEST values. The top is the worst of the current
best, which is exactly the one to evict.
*/
