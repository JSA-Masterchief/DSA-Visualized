// Subarray Sum Equals K — prefix sums plus a hash map.
// sum(i..j) == prefix[j] - prefix[i-1], so for each j we just need to know
// how many earlier prefixes equal prefix[j] - k. One pass, O(n).
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include <bits/stdc++.h>
using namespace std;
int main() {
    vector<int> a = {3, 4, 7, 2, -3, 1, 4};
    const int n = (int)a.size(), k = 7;
    vector<int> pre(n, 0);
    vector<string> frames;
    map<int, int> count;      // prefix value -> how many times seen
    count[0] = 1;
    int running = 0, total = 0;

    auto rowJson = [&](int upto) {
        string nums = "[", prefs = "[";
        for (int i = 0; i < n; ++i) {
            if (i) { nums += ","; prefs += ","; }
            nums += to_string(a[i]);
            prefs += (i <= upto) ? to_string(pre[i]) : string("null");
        }
        nums += "]"; prefs += "]";
        return "[" + nums + "," + prefs + "]";
    };
    auto mapJson = [&]() {
        string s = "[";
        bool first = true;
        for (map<int, int>::iterator it = count.begin(); it != count.end(); ++it) {
            if (!first) s += ",";
            s += "\"" + to_string(it->first) + "x" + to_string(it->second) + "\"";
            first = false;
        }
        return s + "]";
    };
    auto emit = [&](int cur, int upto, const string& note) {
        frames.push_back("{\"cells\":" + rowJson(upto) +
            ",\"marks\":{\"is-current\":" + (cur >= 0 ? ("[[0," + to_string(cur) + "],[1," + to_string(cur) + "]]") : string("[]")) + "}" +
            ",\"panels\":{\"looking for prefix\":\"" + (cur >= 0 ? to_string(running - k) : string("-")) +
            "\",\"prefix counts\":" + mapJson() +
            ",\"subarrays found\":" + to_string(total) + "}" +
            ",\"note\":\"" + note + "\"}");
    };

    emit(-1, -1, "k = " + to_string(k) + ". Start with prefix 0 seen once (the empty prefix).");
    for (int j = 0; j < n; ++j) {
        running += a[j];
        pre[j] = running;
        emit(j, j, "prefix through index " + to_string(j) + " is " + to_string(running));
        int need = running - k;
        if (count.count(need)) {
            total += count[need];
            emit(j, j, "prefix " + to_string(need) + " was seen " + to_string(count[need]) +
                 "x — that many subarrays ending here sum to " + to_string(k) + " (total " + to_string(total) + ")");
        } else {
            emit(j, j, "no earlier prefix equals " + to_string(need) + " — no subarray ends here");
        }
        count[running]++;
    }
    emit(-1, n - 1, "one pass done — " + to_string(total) + " subarrays sum to " + to_string(k));

    cout << "{\n  \"init\": { \"rows\": 2, \"cols\": " << n
         << ", \"rowLabels\": [\"nums\", \"prefix\"] },\n";
    cout << "  \"k\": " << k << ",\n  \"answer\": " << total << ",\n  \"steps\": [\n";
    for (size_t i = 0; i < frames.size(); ++i) cout << "    " << frames[i] << (i + 1 < frames.size() ? ",\n" : "\n");
    cout << "  ]\n}\n";
}
