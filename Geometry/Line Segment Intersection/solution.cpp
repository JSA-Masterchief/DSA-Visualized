// Line Segment Intersection
// https://leetcode.com/problems/check-if-two-segments-intersect/
//
// Two segments cross when each one straddles the other's line. The
// orientation test - the sign of a cross product - says which side a point
// falls on, and it uses no division, so there is no slope to be infinite.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

struct P { int x, y; };

static int orient(P a, P b, P c) {
    long long v = (long long)(b.x - a.x) * (c.y - a.y) - (long long)(b.y - a.y) * (c.x - a.x);
    return (v > 0) - (v < 0);
}

int main() {
    // Two pairs of segments: the first pair crosses, the second does not.
    P pts[8];
    pts[0].x = 1;  pts[0].y = 1;    // A
    pts[1].x = 9;  pts[1].y = 7;    // B
    pts[2].x = 2;  pts[2].y = 8;    // C
    pts[3].x = 8;  pts[3].y = 1;    // D
    pts[4].x = 1;  pts[4].y = 5;    // E
    pts[5].x = 4;  pts[5].y = 6;    // F
    pts[6].x = 6;  pts[6].y = 2;    // G
    pts[7].x = 9;  pts[7].y = 3;    // H

    const char* names = "ABCDEFGH";
    auto frame = [&](const vector<int>& hull, const vector<int>& hot, const string& cls,
                     const string& verdict, const string& note) {
        T.add(obj({{"hull", arrI(hull)},
                   {"marks", marks({{cls, hot}})},
                   {"panels", obj({{"verdict", str(verdict)}})},
                   {"note", str(note)}}));
    };

    int pairs[2][4] = {{0, 1, 2, 3}, {4, 5, 6, 7}};
    for (int k = 0; k < 2; ++k) {
        int a = pairs[k][0], b = pairs[k][1], c = pairs[k][2], d = pairs[k][3];
        vector<int> seg;
        seg.push_back(a); seg.push_back(b);
        frame(seg, seg, "is-current", "testing",
              string("segment ") + names[a] + names[b] + " and segment " + names[c] + names[d]);
        int o1 = orient(pts[a], pts[b], pts[c]);
        int o2 = orient(pts[a], pts[b], pts[d]);
        vector<int> hot;
        hot.push_back(c); hot.push_back(d);
        frame(seg, hot, "is-current", "testing",
              string("which side of ") + names[a] + names[b] + " are " + names[c] + " and " +
              names[d] + " on? " + (o1 == o2 ? "the same side" : "opposite sides"));
        int o3 = orient(pts[c], pts[d], pts[a]);
        int o4 = orient(pts[c], pts[d], pts[b]);
        vector<int> seg2;
        seg2.push_back(c); seg2.push_back(d);
        vector<int> hot2;
        hot2.push_back(a); hot2.push_back(b);
        frame(seg2, hot2, "is-current", "testing",
              string("and which side of ") + names[c] + names[d] + " are " + names[a] + " and " +
              names[b] + " on? " + (o3 == o4 ? "the same side" : "opposite sides"));
        bool cross = (o1 != o2 && o3 != o4);
        vector<int> all;
        all.push_back(a); all.push_back(b); all.push_back(c); all.push_back(d);
        frame(seg, all, cross ? "is-hull" : "is-reject", cross ? "they cross" : "they do not cross",
              cross ? "each segment straddles the other's line - they intersect"
                    : "at least one segment lies entirely on one side of the other - no intersection");
    }

    cerr << "pair 1 crosses: " << ((orient(pts[0],pts[1],pts[2]) != orient(pts[0],pts[1],pts[3])) &&
                                   (orient(pts[2],pts[3],pts[0]) != orient(pts[2],pts[3],pts[1])))
         << endl;

    string ptsJson = "[";
    for (int i = 0; i < 8; ++i) {
        if (i) ptsJson += ",";
        ptsJson += "[" + to_string(pts[i].x) + "," + to_string(pts[i].y) + "]";
    }
    ptsJson += "]";
    T.dump(cout, obj({{"pts", ptsJson}, {"width", num(420)}, {"height", num(280)}}));
    return 0;
}

/*
time:  O(1)
space: O(1)

notes to self:
no division anywhere, so a vertical segment needs no special case - that is
the whole reason to use the cross product rather than comparing slopes.
Collinear overlap is a separate case this version does not handle.
*/
