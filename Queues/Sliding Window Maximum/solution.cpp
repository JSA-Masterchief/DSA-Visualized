// Sliding Window Maximum with a monotonic deque.
// The deque holds indices whose values are strictly decreasing, so the front
// is always the max of the current window. Each index is pushed and popped
// at most once, which makes the whole sweep O(n) instead of O(n*k).
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include <bits/stdc++.h>
using namespace std;
int main() {
    vector<int> a = {1, 3, -1, -3, 5, 3};
    const int n = (int)a.size(), k = 3;
    deque<int> dq;
    vector<int> out;
    vector<string> frames;

    auto cells = [&]() {
        string s = "[";
        for (int i = 0; i < n; ++i) { if (i) s += ","; s += to_string(a[i]); }
        return s + "]";
    };
    auto listOf = [](const vector<int>& v) {
        string s = "[";
        for (size_t i = 0; i < v.size(); ++i) { if (i) s += ","; s += to_string(v[i]); }
        return s + "]";
    };
    auto emit = [&](int cur, int lo, int hi, const string& note) {
        vector<int> win, dqv;
        for (int i = lo; i <= hi && i >= 0; ++i) if (i < n) win.push_back(i);
        for (deque<int>::iterator it = dq.begin(); it != dq.end(); ++it) dqv.push_back(a[*it]);
        frames.push_back("{\"cells\":" + cells() +
            ",\"marks\":{\"is-done\":" + listOf(win) +
            ",\"is-current\":" + (cur >= 0 ? ("[" + to_string(cur) + "]") : string("[]")) + "}" +
            ",\"panels\":{\"deque (values, front first)\":" + listOf(dqv) +
            ",\"window maxima\":" + listOf(out) + "}" +
            ",\"note\":\"" + note + "\"}");
    };

    for (int i = 0; i < n; ++i) {
        emit(i, i - k + 1, i, "slide to index " + to_string(i) + " (value " + to_string(a[i]) + ")");
        while (!dq.empty() && dq.front() <= i - k) {
            int gone = dq.front(); dq.pop_front();
            emit(i, i - k + 1, i, "index " + to_string(gone) + " fell out of the window — drop it from the front");
        }
        while (!dq.empty() && a[dq.back()] <= a[i]) {
            int worse = dq.back(); dq.pop_back();
            emit(i, i - k + 1, i, to_string(a[worse]) + " can never be a max again (" +
                 to_string(a[i]) + " is newer and bigger) — pop it");
        }
        dq.push_back(i);
        emit(i, i - k + 1, i, "push index " + to_string(i) + " onto the back");
        if (i >= k - 1) {
            out.push_back(a[dq.front()]);
            emit(i, i - k + 1, i, "window [" + to_string(i - k + 1) + ".." + to_string(i) +
                 "] max = " + to_string(a[dq.front()]) + " (the front of the deque)");
        }
    }
    emit(-1, 0, -1, "done — every index entered and left the deque at most once");

    cout << "{\n  \"init\": { \"rows\": 1, \"cols\": " << n << " },\n";
    cout << "  \"k\": " << k << ",\n  \"maxima\": [";
    for (size_t i = 0; i < out.size(); ++i) cout << (i ? ", " : "") << out[i];
    cout << "],\n  \"steps\": [\n";
    for (size_t i = 0; i < frames.size(); ++i) cout << "    " << frames[i] << (i + 1 < frames.size() ? ",\n" : "\n");
    cout << "  ]\n}\n";
}
