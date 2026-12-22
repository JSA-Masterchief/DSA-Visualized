// Max Points on a Line
// https://leetcode.com/problems/max-points-on-a-line/
//
// Fix one point and group the others by the slope they make with it; the
// biggest group plus the fixed point is the best line through it. Slopes
// are kept as reduced integer fractions, so no floating point is involved.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

static int gcd_(int a, int b) { while (b) { int t = a % b; a = b; b = t; } return a < 0 ? -a : a; }

int main() {
    vector<pair<int,int> > p;
    p.push_back(make_pair(1, 1));
    p.push_back(make_pair(2, 2));
    p.push_back(make_pair(3, 3));
    p.push_back(make_pair(1, 4));
    p.push_back(make_pair(4, 1));
    p.push_back(make_pair(5, 5));
    int n = (int)p.size();

    int best = 1;
    vector<int> bestSet;
    auto frame = [&](const vector<int>& line, const vector<int>& hot, const string& cls,
                     const string& note, const string& panel) {
        T.add(obj({{"hull", arrI(line)},
                   {"marks", marks({{cls, hot}})},
                   {"panels", obj({{"best so far", num(best)}, {"slope group", str(panel)}})},
                   {"note", str(note)}}));
    };

    frame(vector<int>(), vector<int>(), "is-current",
          "fix each point in turn and group the rest by slope - no floating point, slopes are reduced fractions",
          "-");
    for (int i = 0; i < n; ++i) {
        map<pair<int,int>, vector<int> > bySlope;
        frame(vector<int>(), one(i), "is-current",
              "fix point " + to_string(i) + " at (" + to_string(p[i].first) + "," +
              to_string(p[i].second) + ")", "-");
        for (int j = 0; j < n; ++j) {
            if (i == j) continue;
            int dx = p[j].first - p[i].first, dy = p[j].second - p[i].second;
            int g = gcd_(dx, dy);
            if (g) { dx /= g; dy /= g; }
            if (dx < 0 || (dx == 0 && dy < 0)) { dx = -dx; dy = -dy; }   // one canonical direction
            bySlope[make_pair(dx, dy)].push_back(j);
            vector<int> grp = bySlope[make_pair(dx, dy)];
            grp.push_back(i);
            int size = (int)grp.size();
            if (size > best) { best = size; bestSet = grp; }
            frame(vector<int>(), two(i, j), "is-current",
                  "point " + to_string(j) + " sits at slope " + to_string(dy) + "/" +
                  to_string(dx) + " from point " + to_string(i) + " - that group now holds " +
                  to_string(size) + " point(s) including the fixed one",
                  to_string(dy) + "/" + to_string(dx));
        }
    }
    sort(bestSet.begin(), bestSet.end());
    frame(bestSet, bestSet, "is-hull",
          "the best line holds " + to_string(best) + " points", "winner");

    cerr << "answer: " << best << endl;
    string ptsJson = "[";
    for (int i = 0; i < n; ++i) {
        if (i) ptsJson += ",";
        ptsJson += "[" + to_string(p[i].first) + "," + to_string(p[i].second) + "]";
    }
    ptsJson += "]";
    T.dump(cout, obj({{"pts", ptsJson}, {"width", num(400)}, {"height", num(300)}}),
           {{"answer", num(best)}});
    return 0;
}

/*
time:  O(n^2 log n)
space: O(n)

notes to self:
the slope must be canonicalised - (1,2) and (-1,-2) are the same direction,
so one sign convention is forced, or collinear points land in two groups.
*/
