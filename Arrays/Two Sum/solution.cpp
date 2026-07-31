// Two Sum
// https://leetcode.com/problems/two-sum/
//
// solve() is the plain O(n) hash-map solution you'd write in an interview.
// solveAndTrace() is the same logic, instrumented to print JSON steps that
// animation-engine.js can replay.
//
// Build:  g++ -O2 -o solution solution.cpp
// Run:    ./solution   (prints steps.json to stdout)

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
Time Complexity:  O(n) — one pass, each hash-map lookup/insert is O(1) average.
Space Complexity: O(n) — the hash map can hold up to n-1 entries.

What I learned:
The brute force is O(n^2): for every element, scan the rest of the array for
its complement. The hash map trick flips the question from "what's out there"
to "have I already seen what I need" — you check for the complement BEFORE
inserting the current element, which is also what naturally avoids using the
same index twice.
*/
