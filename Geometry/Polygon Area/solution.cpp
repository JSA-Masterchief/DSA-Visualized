// Polygon Area (the shoelace formula)
// Walk the vertices in order and accumulate the cross products
// x[i]*y[i+1] - x[i+1]*y[i]. Each term is twice the signed area of the
// triangle from the origin, and the parts outside the polygon cancel, so
// half the absolute total is the area. Works for any simple polygon.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    int xs[] = {10, 60, 80, 45, 15};
    int ys[] = {10, 5, 45, 70, 55};
    const int n = 5;
    Trace T;

    vector<int> all;
    for (int i = 0; i < n; ++i) all.push_back(i);
    long long twice = 0;

    auto ring = [&]() {
        vector<int> h = all;
        h.push_back(0);     // close the loop
        return h;
    };
    auto frame = [&](int i, int j, const string& note) {
        T.add(obj({{"hull", arrI(ring())},
                   {"marks", marks({{"is-current", one(i)}, {"is-hull", one(j)}})},
                   {"panels", obj({{"running 2x area", num(twice)}})},
                   {"note", str(note)}}));
    };

    frame(-1, -1, "walk the vertices in order and sum the cross products");
    for (int i = 0; i < n; ++i) {
        int j = (i + 1) % n;
        long long term = 1LL * xs[i] * ys[j] - 1LL * xs[j] * ys[i];
        twice += term;
        frame(i, j, "edge " + to_string(i) + "->" + to_string(j) + ": " +
                    to_string(xs[i]) + "x" + to_string(ys[j]) + " - " +
                    to_string(xs[j]) + "x" + to_string(ys[i]) + " = " + to_string(term) +
                    " (running " + to_string(twice) + ")");
    }
    double area = llabs(twice) / 2.0;
    frame(-1, -1, "area = |" + to_string(twice) + "| / 2 = " + dec(area));

    vector<string> pts;
    for (int i = 0; i < n; ++i) pts.push_back(arrI(two(xs[i], ys[i])));
    T.dump(cout, obj({{"width", num(400)}, {"height", num(280)}, {"pts", raw(pts)}}),
           {{"area", dec(area)}});
}
