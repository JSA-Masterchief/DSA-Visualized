// Convex hull — Andrew's monotone chain.
// Sort the points, then sweep left to right building the lower hull and
// right to left building the upper hull. A point is popped whenever the
// last three make a non-left turn, so only the outer boundary survives.
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include <bits/stdc++.h>
using namespace std;
struct P { int x, y, id; };
static vector<string> frames;
static vector<P> pts;

static long long cross(const P& o, const P& a, const P& b) {
    return 1LL * (a.x - o.x) * (b.y - o.y) - 1LL * (a.y - o.y) * (b.x - o.x);
}
static string listOf(const vector<int>& v) {
    string s = "[";
    for (size_t i = 0; i < v.size(); ++i) { if (i) s += ","; s += to_string(v[i]); }
    return s + "]";
}
static void emit(const vector<int>& chain, int cur, int rejected, const string& note) {
    string marks = "{\"is-hull\":" + listOf(chain);
    if (cur >= 0) marks += ",\"is-current\":[" + to_string(cur) + "]";
    if (rejected >= 0) marks += ",\"is-reject\":[" + to_string(rejected) + "]";
    marks += "}";
    frames.push_back("{\"hull\":" + listOf(chain) + ",\"marks\":" + marks +
        ",\"panels\":{\"chain size\":" + to_string(chain.size()) + "}" +
        ",\"note\":\"" + note + "\"}");
}
int main() {
    int xs[] = {10, 30, 20, 55, 70, 45, 35, 60};
    int ys[] = {10, 15, 45, 50, 20, 30, 70, 62};
    const int n = 8;
    for (int i = 0; i < n; ++i) { P p; p.x = xs[i]; p.y = ys[i]; p.id = i; pts.push_back(p); }
    sort(pts.begin(), pts.end(), [](const P& a, const P& b) {
        if (a.x != b.x) return a.x < b.x;
        return a.y < b.y;
    });
    emit(vector<int>(), -1, -1, "sort the points by x — the sweep needs them in order");

    vector<int> hull;      // indices into pts
    vector<int> ids;       // original ids, for drawing
    auto rebuildIds = [&]() { ids.clear(); for (size_t i = 0; i < hull.size(); ++i) ids.push_back(pts[hull[i]].id); };

    // lower hull
    for (int i = 0; i < n; ++i) {
        rebuildIds();
        emit(ids, pts[i].id, -1, "lower hull: consider point " + to_string(pts[i].id));
        while (hull.size() >= 2 &&
               cross(pts[hull[hull.size() - 2]], pts[hull[hull.size() - 1]], pts[i]) <= 0) {
            int bad = pts[hull.back()].id;
            hull.pop_back();
            rebuildIds();
            emit(ids, pts[i].id, bad, "point " + to_string(bad) + " makes a right turn — pop it off the chain");
        }
        hull.push_back(i);
        rebuildIds();
        emit(ids, pts[i].id, -1, "keep point " + to_string(pts[i].id) + " on the lower hull");
    }
    size_t lowerSize = hull.size();
    // upper hull
    for (int i = n - 2; i >= 0; --i) {
        rebuildIds();
        emit(ids, pts[i].id, -1, "upper hull: consider point " + to_string(pts[i].id));
        while (hull.size() > lowerSize &&
               cross(pts[hull[hull.size() - 2]], pts[hull[hull.size() - 1]], pts[i]) <= 0) {
            int bad = pts[hull.back()].id;
            hull.pop_back();
            rebuildIds();
            emit(ids, pts[i].id, bad, "point " + to_string(bad) + " makes a right turn — pop it off the chain");
        }
        hull.push_back(i);
        rebuildIds();
        emit(ids, pts[i].id, -1, "keep point " + to_string(pts[i].id) + " on the upper hull");
    }
    rebuildIds();
    emit(ids, -1, -1, "the chain closes — " + to_string(hull.size() - 1) + " points form the hull");

    cout << "{\n  \"init\": { \"width\": 420, \"height\": 300, \"pts\": [";
    for (int i = 0; i < n; ++i) cout << (i ? ", " : "") << "[" << xs[i] << "," << ys[i] << "]";
    cout << "] },\n  \"hullSize\": " << (hull.size() - 1) << ",\n  \"steps\": [\n";
    for (size_t i = 0; i < frames.size(); ++i) cout << "    " << frames[i] << (i + 1 < frames.size() ? ",\n" : "\n");
    cout << "  ]\n}\n";
}
