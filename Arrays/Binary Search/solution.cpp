// Binary Search
// https://leetcode.com/problems/binary-search/
//
// solve() = the actual solution, what I'd write on a whiteboard.
// solveAndTrace() = same logic, but it also prints each step as JSON
// so the animation on index.html can replay it.
//
// build: g++ -O2 -o solution solution.cpp
// run:   ./solution     (dumps step JSON to stdout, redirect into steps.json)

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
time: O(log n), search space halves every step
space: O(1), just a few pointers

notes to self:
mid = left + (right-left)/2, not (left+right)/2 — the second one can
overflow on a big enough array. answer always stays inside [left, right]
as long as you never discard a half that could still contain it.
*/
