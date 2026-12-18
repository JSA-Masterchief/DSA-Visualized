// Bubble Sort — solve and emit an animation trace.
//
// Bubble sort walks the array again and again, swapping any two neighbours
// that are out of order. After pass k the largest k elements have "bubbled"
// to the end and are locked in place. It is O(n^2) and nobody ships it, but
// it is the clearest first picture of what "sorting" even means.
//
// This file is also the single source of truth for the animation: it prints
// the exact sequence of compares, swaps and locks as JSON, and the web page
// just replays that. Build and regenerate steps.json with:
//
//     g++ -std=c++17 -O2 "solution.cpp" -o bubble && ./bubble > steps.json
//
#include <bits/stdc++.h>
using namespace std;

int main() {
    vector<int> a = {5, 1, 4, 2, 8, 3};
    const vector<int> original = a;
    const int n = a.size();

    vector<string> steps;
    auto add = [&](const string& s){ steps.push_back(s); };
    auto compare = [&](int i, int j, const string& note){
        add("{\"action\":\"compare\",\"indices\":[" + to_string(i) + "," + to_string(j) +
            "],\"note\":\"" + note + "\"}");
    };
    auto swapStep = [&](int i, int j, const string& note){
        add("{\"action\":\"swap\",\"indices\":[" + to_string(i) + "," + to_string(j) +
            "],\"note\":\"" + note + "\"}");
    };
    auto lock = [&](int i, const string& note){
        add("{\"action\":\"lock\",\"index\":" + to_string(i) + ",\"note\":\"" + note + "\"}");
    };

    for (int pass = 0; pass < n - 1; ++pass) {
        bool swapped = false;
        for (int j = 0; j + 1 < n - pass; ++j) {
            compare(j, j + 1, "compare " + to_string(a[j]) + " and " + to_string(a[j + 1]));
            if (a[j] > a[j + 1]) {
                swapStep(j, j + 1, to_string(a[j]) + " > " + to_string(a[j + 1]) + ", swap");
                swap(a[j], a[j + 1]);
                swapped = true;
            }
        }
        lock(n - 1 - pass, "largest of this pass settles at index " + to_string(n - 1 - pass));
        if (!swapped) break;
    }
    lock(0, "nothing left to move — the array is sorted");

    cout << "{\n  \"array\": [";
    for (int i = 0; i < n; ++i) cout << (i ? ", " : "") << original[i];
    cout << "],\n  \"steps\": [\n";
    for (size_t i = 0; i < steps.size(); ++i)
        cout << "    " << steps[i] << (i + 1 < steps.size() ? ",\n" : "\n");
    cout << "  ]\n}\n";
    return 0;
}
