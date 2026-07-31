// Binary Search
// https://leetcode.com/problems/binary-search/
//
// This is written two ways on purpose:
//   1) solve() is the plain, interview-ready solution.
//   2) solveAndTrace() is the same logic, instrumented to print JSON
//      steps that animation-engine.js can replay. Keep both — the
//      plain version is what you'd actually write on a whiteboard,
//      the traced version is what feeds the visualization.
//
// Build:  g++ -O2 -o solution solution.cpp
// Run:    ./solution   (prints steps.json to stdout)

#include <bits/stdc++.h>
using namespace std;

int solve(vector<int>& nums, int target) {
    int left = 0, right = (int)nums.size() - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (nums[mid] == target) return mid;
        else if (nums[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}

int solveAndTrace(vector<int>& nums, int target, ostream& out) {
    int left = 0, right = (int)nums.size() - 1;
    out << "[\n";
    bool first = true;
    auto emit = [&](const string& json) {
        if (!first) out << ",\n";
        out << "  " << json;
        first = false;
    };

    int result = -1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        emit("{ \"action\": \"setBounds\", \"left\": " + to_string(left) +
             ", \"mid\": " + to_string(mid) + ", \"right\": " + to_string(right) + " }");
        emit("{ \"action\": \"compare\", \"indices\": [" + to_string(mid) + "] }");

        if (nums[mid] == target) {
            emit("{ \"action\": \"found\", \"index\": " + to_string(mid) + " }");
            result = mid;
            break;
        } else if (nums[mid] < target) {
            emit("{ \"action\": \"discard\", \"range\": [" + to_string(left) + ", " + to_string(mid) + "] }");
            left = mid + 1;
        } else {
            emit("{ \"action\": \"discard\", \"range\": [" + to_string(mid) + ", " + to_string(right) + "] }");
            right = mid - 1;
        }
    }
    out << "\n]\n";
    return result;
}

int main() {
    vector<int> nums = {1, 3, 7, 8, 12, 15, 19, 22, 27, 31};
    int target = 15;

    int idx = solve(nums, target);
    cerr << "Answer: index " << idx << "\n";

    solveAndTrace(nums, target, cout); // pipe this into steps.json
    return 0;
}

/*
Time Complexity:  O(log n) — each step halves the search space.
Space Complexity: O(1) — only a few pointers are kept.

What I learned:
The key invariant is that the answer, if it exists, always stays inside
[left, right]. Writing mid as left + (right-left)/2 instead of
(left+right)/2 avoids integer overflow on large arrays.
*/
