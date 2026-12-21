// Fenwick tree (binary indexed tree). Each slot i stores the sum of the
// i & -i values ending at i, so both update and prefix-query walk only the
// set bits of the index — O(log n) with a single flat array.
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include <bits/stdc++.h>
using namespace std;
int main() {
    vector<int> a = {3, 2, -1, 6, 5, 4, -3, 7};
    const int n = (int)a.size();
    vector<int> bit(n + 1, 0);
    vector<string> frames;

    auto cells = [&]() {
        string s = "[";
        for (int i = 1; i <= n; ++i) { if (i > 1) s += ","; s += to_string(bit[i]); }
        return s + "]";
    };
    auto listOf = [](const vector<int>& v) {
        string s = "[";
        for (size_t i = 0; i < v.size(); ++i) { if (i) s += ","; s += to_string(v[i]); }
        return s + "]";
    };
    auto emit = [&](const vector<int>& touched, int cur, int running, const string& note) {
        vector<int> t0, c0;
        for (size_t i = 0; i < touched.size(); ++i) t0.push_back(touched[i] - 1);
        if (cur > 0) c0.push_back(cur - 1);
        frames.push_back("{\"cells\":" + cells() +
            ",\"marks\":{\"is-done\":" + listOf(t0) + ",\"is-current\":" + listOf(c0) + "}" +
            ",\"panels\":{\"running total\":" + to_string(running) + "}" +
            ",\"note\":\"" + note + "\"}");
    };

    emit(vector<int>(), 0, 0, "empty tree — build it by adding each value in turn");
    for (int i = 0; i < n; ++i) {
        vector<int> touched;
        for (int j = i + 1; j <= n; j += j & (-j)) { bit[j] += a[i]; touched.push_back(j); }
        emit(touched, i + 1, 0, "add a[" + to_string(i) + "] = " + to_string(a[i]) +
             " into " + to_string(touched.size()) + " slot(s) by jumping j += j & -j");
    }
    const int upto = 6;   // prefix sum of a[0..5], i.e. index 6 in 1-based
    int running = 0;
    vector<int> touched;
    emit(vector<int>(), 0, 0, "now query the prefix sum of the first " + to_string(upto) + " values");
    for (int j = upto; j > 0; j -= j & (-j)) {
        running += bit[j];
        touched.push_back(j);
        emit(touched, j, running, "add slot " + to_string(j) + " (" + to_string(bit[j]) +
             "), then drop its lowest set bit -> " + to_string(j - (j & (-j))));
    }
    int check = 0;
    for (int i = 0; i < upto; ++i) check += a[i];
    emit(touched, 0, running, "prefix sum = " + to_string(running) + " (brute force agrees: " + to_string(check) + ")");

    cout << "{\n  \"init\": { \"rows\": 1, \"cols\": " << n << ", \"colLabels\": [";
    for (int i = 1; i <= n; ++i) cout << (i > 1 ? ", " : "") << "\"" << i << "\"";
    cout << "] },\n  \"array\": [";
    for (int i = 0; i < n; ++i) cout << (i ? ", " : "") << a[i];
    cout << "],\n  \"prefixOf\": " << upto << ",\n  \"answer\": " << running << ",\n  \"steps\": [\n";
    for (size_t i = 0; i < frames.size(); ++i) cout << "    " << frames[i] << (i + 1 < frames.size() ? ",\n" : "\n");
    cout << "  ]\n}\n";
}
