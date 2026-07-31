// Two Sum
// https://leetcode.com/problems/two-sum/
//
// solve() = normal O(n) hash map solution.
// solveAndTrace() = same thing but it prints out each step as JSON so
// the animation can replay it. keeping them separate so the "real"
// solution stays clean and readable on its own.
//
// build: g++ -O2 -o solution solution.cpp
// run:   ./solution     (dumps the step JSON to stdout, redirect into steps.json)

#include <bits/stdc++.h>
using namespace std;

vector<int> solve(vector<int>& nums, int target) {
    unordered_map<int, int> seen; // value -> index
    for (int i = 0; i < (int)nums.size(); i++) {
        int complement = target - nums[i];
        if (seen.count(complement)) {
            return {seen[complement], i};
        }
        seen[nums[i]] = i;
    }
    return {};
}

vector<int> solveAndTrace(vector<int>& nums, int target, ostream& out) {
    unordered_map<int, int> seen;
    out << "[\n";
    bool first = true;
    auto emit = [&](const string& json) {
        if (!first) out << ",\n";
        out << "  " << json;
        first = false;
    };

    vector<int> result;
    for (int i = 0; i < (int)nums.size(); i++) {
        emit("{ \"action\": \"visit\", \"index\": " + to_string(i) + " }");
        int complement = target - nums[i];

        if (seen.count(complement)) {
            emit("{ \"action\": \"foundPair\", \"indices\": [" +
                 to_string(seen[complement]) + ", " + to_string(i) + "] }");
            result = {seen[complement], i};
            break;
        }

        emit("{ \"action\": \"insertMap\", \"index\": " + to_string(i) + " }");
        seen[nums[i]] = i;
    }
    out << "\n]\n";
    return result;
}

int main() {
    vector<int> nums = {2, 7, 11, 15};
    int target = 9;

    auto ans = solve(nums, target);
    cerr << "Answer: [" << ans[0] << ", " << ans[1] << "]\n";

    solveAndTrace(nums, target, cout); // pipe this into steps.json
    return 0;
}

/*
time: O(n), one pass, hash map lookup/insert is O(1) average
space: O(n), map can hold up to n-1 entries

notes to self:
check the map BEFORE inserting the current element. if you insert first,
nums[i] can match against itself when target happens to be 2*nums[i].
*/
