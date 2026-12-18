// Reverse a singly linked list — iterative, three pointers.
//
// The trick is to flip each node's `next` to point at the node *behind* it,
// one at a time, while keeping a handle on the node ahead so the list isn't
// lost. Three pointers do it: prev (the already-reversed part), curr (the
// node being flipped), and next (saved before we overwrite curr->next).
//
//     next = curr->next;   // save the rest of the list
//     curr->next = prev;    // flip this link backwards
//     prev = curr;          // advance the window
//     curr = next;
//
// Prints a pointer trace as JSON (node positions stay put; arrows flip):
//     g++ -std=c++17 -O2 "solution.cpp" -o rev && ./rev > steps.json
//
#include <bits/stdc++.h>
using namespace std;

int main() {
    vector<int> vals = {1, 2, 3, 4};
    const int n = vals.size();

    vector<string> steps;
    set<int> leftArrows;  // arrow i (between node i and i+1) now points left

    auto emit = [&](int prev, int curr, int next, const string& note){
        string la = "[";
        int k = 0;
        for (int x : leftArrows) la += (k++ ? "," : "") + to_string(x);
        la += "]";
        steps.push_back(
            "{\"prev\":" + to_string(prev) + ",\"curr\":" + to_string(curr) +
            ",\"next\":" + to_string(next) + ",\"left\":" + la +
            ",\"note\":\"" + note + "\"}");
    };

    int prev = -1, curr = 0;
    while (curr != -1) {
        int next = (curr + 1 < n) ? curr + 1 : -1;
        if (prev >= 0) leftArrows.insert(prev);   // node curr now points back to prev
        string pv = prev >= 0 ? to_string(vals[prev]) : "null";
        string nx = next >= 0 ? to_string(vals[next]) : "null";
        emit(prev, curr, next,
             "save next (" + nx + "), point " + to_string(vals[curr]) + " back to " + pv);
        prev = curr;
        curr = next;
    }
    emit(prev, -1, -1, "curr is null — list reversed, new head is " + to_string(vals[prev]));

    cout << "{\n  \"vals\": [";
    for (int i = 0; i < n; ++i) cout << (i ? ", " : "") << vals[i];
    cout << "],\n  \"newHead\": " << prev << ",\n  \"steps\": [\n";
    for (size_t i = 0; i < steps.size(); ++i)
        cout << "    " << steps[i] << (i + 1 < steps.size() ? ",\n" : "\n");
    cout << "  ]\n}\n";
    return 0;
}
