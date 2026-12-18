// Maximum Sum Subarray of size k — the fixed-size sliding window.
//
// Brute force recomputes the sum of every length-k block: O(n*k). The window
// trick keeps a running sum instead — when it slides one step right, add the
// entering element and subtract the leaving one. Each slide is O(1), so the
// whole scan is O(n).
//
// Prints the window trace (with the running sum and best-so-far) as JSON:
//     g++ -std=c++17 -O2 "solution.cpp" -o slide && ./slide > steps.json
//
#include <bits/stdc++.h>
using namespace std;

int main() {
    vector<int> a = {2, 1, 5, 1, 3, 2};
    const int n = a.size();
    const int k = 3;

    vector<string> steps;
    auto emit = [&](int l, int r, int sum, int best, int bestL, const string& note){
        steps.push_back(
            "{\"action\":\"window\",\"left\":" + to_string(l) + ",\"right\":" + to_string(r) +
            ",\"sum\":" + to_string(sum) + ",\"best\":" + to_string(best) +
            ",\"bestLeft\":" + to_string(bestL) + ",\"note\":\"" + note + "\"}");
    };

    int sum = 0;
    for (int i = 0; i < k; ++i) sum += a[i];
    int best = sum, bestL = 0;
    emit(0, k - 1, sum, best, bestL, "first window [0.." + to_string(k - 1) + "] sums to " + to_string(sum));

    for (int r = k; r < n; ++r) {
        int l = r - k + 1;
        sum += a[r] - a[l - 1];
        bool better = sum > best;
        if (better) { best = sum; bestL = l; }
        emit(l, r, sum, best, bestL,
             "slide: +" + to_string(a[r]) + " −" + to_string(a[l - 1]) + " = " + to_string(sum) +
             (better ? "  (new best)" : ""));
    }
    emit(bestL, bestL + k - 1, best, best, bestL, "best window is [" +
         to_string(bestL) + ".." + to_string(bestL + k - 1) + "] with sum " + to_string(best));

    cout << "{\n  \"array\": [";
    for (int i = 0; i < n; ++i) cout << (i ? ", " : "") << a[i];
    cout << "],\n  \"k\": " << k << ",\n  \"steps\": [\n";
    for (size_t i = 0; i < steps.size(); ++i)
        cout << "    " << steps[i] << (i + 1 < steps.size() ? ",\n" : "\n");
    cout << "  ]\n}\n";
    return 0;
}
