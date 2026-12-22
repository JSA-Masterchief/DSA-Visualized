// 4Sum
// https://leetcode.com/problems/4sum/
//
// Sort, fix the outer two indices, and let two pointers close in on the
// remaining pair. Sorting is what makes both the pointer sweep and the
// duplicate-skipping possible.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

vector<vector<int> > solve(vector<int> a, long long target) {
    sort(a.begin(), a.end());
    int n = (int)a.size();
    vector<vector<int> > out;
    for (int i = 0; i < n - 3; ++i) {
        if (i && a[i] == a[i - 1]) continue;
        for (int j = i + 1; j < n - 2; ++j) {
            if (j > i + 1 && a[j] == a[j - 1]) continue;
            int l = j + 1, r = n - 1;
            while (l < r) {
                long long s = (long long)a[i] + a[j] + a[l] + a[r];
                if (s == target) {
                    vector<int> q;
                    q.push_back(a[i]); q.push_back(a[j]); q.push_back(a[l]); q.push_back(a[r]);
                    out.push_back(q);
                    while (l < r && a[l] == a[l + 1]) ++l;
                    while (l < r && a[r] == a[r - 1]) --r;
                    ++l; --r;
                } else if (s < target) ++l;
                else --r;
            }
        }
    }
    return out;
}

int main() {
    vector<int> a;
    int raw[] = {1, 0, -1, 0, -2, 2};
    for (int i = 0; i < 6; ++i) a.push_back(raw[i]);
    long long target = 0;
    sort(a.begin(), a.end());
    int n = (int)a.size();

    vector<string> found;
    auto frame = [&](int i, int j, int l, int r, const string& note) {
        T.add(obj({{"cells", arrI(a)},
                   {"marks", marks({{"is-done", two(i, j)},
                                    {"is-current", one(l)},
                                    {"is-compare", one(r)}})},
                   {"panels", obj({{"quadruplets", arrS(found)}, {"target", num(target)}})},
                   {"note", str(note)}}));
    };

    frame(-1, -1, -1, -1,
          "sorted first - that is what lets the inner pair be found with two pointers");
    for (int i = 0; i < n - 3; ++i) {
        if (i && a[i] == a[i - 1]) {
            frame(i, -1, -1, -1,
                  "a[" + to_string(i) + "] = " + to_string(a[i]) +
                  " repeats the previous first element - skip it to avoid duplicate answers");
            continue;
        }
        for (int j = i + 1; j < n - 2; ++j) {
            if (j > i + 1 && a[j] == a[j - 1]) {
                frame(i, j, -1, -1,
                      "a[" + to_string(j) + "] repeats the previous second element - skip");
                continue;
            }
            int l = j + 1, r = n - 1;
            frame(i, j, l, r,
                  "fix " + to_string(a[i]) + " and " + to_string(a[j]) +
                  "; close in on the remaining pair");
            while (l < r) {
                long long s = (long long)a[i] + a[j] + a[l] + a[r];
                if (s == target) {
                    string q = "[" + to_string(a[i]) + "," + to_string(a[j]) + "," +
                               to_string(a[l]) + "," + to_string(a[r]) + "]";
                    found.push_back(q);
                    frame(i, j, l, r, "sum is " + to_string(s) + " - record " + q);
                    while (l < r && a[l] == a[l + 1]) ++l;
                    while (l < r && a[r] == a[r - 1]) --r;
                    ++l; --r;
                    if (l < r) frame(i, j, l, r, "skip past equal values so the quadruplet is not repeated");
                } else if (s < target) {
                    frame(i, j, l, r,
                          "sum " + to_string(s) + " < " + to_string(target) +
                          " - move the left pointer right for a bigger value");
                    ++l;
                } else {
                    frame(i, j, l, r,
                          "sum " + to_string(s) + " > " + to_string(target) +
                          " - move the right pointer left for a smaller value");
                    --r;
                }
            }
        }
    }
    frame(-1, -1, -1, -1,
          to_string(found.size()) + " distinct quadruplet(s) sum to " + to_string(target));

    vector<vector<int> > chk = solve(a, target);
    cerr << "answer: " << chk.size() << " quadruplets" << endl;
    vector<string> cl;
    for (int i = 0; i < n; ++i) cl.push_back(to_string(i));
    T.dump(cout, obj({{"rows", num(1)}, {"cols", num(n)}, {"colLabels", arrS(cl)}}));
    return 0;
}

/*
time:  O(n^3) - two fixed indices and a linear sweep
space: O(1) beyond the output

notes to self:
the sum needs 64 bits: four values near INT_MAX overflow an int, and that is
an actual LeetCode test case.
*/
