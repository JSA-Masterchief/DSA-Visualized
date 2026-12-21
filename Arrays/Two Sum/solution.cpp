// Two Sum
// https://leetcode.com/problems/two-sum/
//
// solve()         = the normal O(n) hash-map solution, kept clean on its own.
// solveAndTrace() = the same pass, but it prints each step as JSON so the
//                   page can replay it. The page loads that file directly,
//                   so the animation is this program's actual decisions.
//
// build: g++ -std=c++17 -O2 solution.cpp -o solve
// run:   ./solve > steps.json
#include <bits/stdc++.h>
using namespace std;

vector<int> solve(const vector<int>& nums, int target) {
    unordered_map<int, int> seen;              // value -> index
    for (int i = 0; i < (int)nums.size(); ++i) {
        int complement = target - nums[i];
        if (seen.count(complement)) return {seen[complement], i};
        seen[nums[i]] = i;
    }
    return {};
}

vector<int> solveAndTrace(const vector<int>& nums, int target, ostream& out) {
    unordered_map<int, int> seen;
    vector<string> steps;
    auto emit = [&](const string& body, const string& note) {
        steps.push_back("    { " + body + ", \"note\": \"" + note + "\" }");
    };

    vector<int> result;
    for (int i = 0; i < (int)nums.size(); ++i) {
        int complement = target - nums[i];
        emit("\"action\": \"visit\", \"index\": " + to_string(i),
             "nums[" + to_string(i) + "] = " + to_string(nums[i]) + ", so we need " + to_string(complement));
        if (seen.count(complement)) {
            emit("\"action\": \"foundPair\", \"indices\": [" + to_string(seen[complement]) + ", " + to_string(i) + "]",
                 to_string(complement) + " is already in the map at index " + to_string(seen[complement]) +
                 " — " + to_string(complement) + " + " + to_string(nums[i]) + " = " + to_string(target));
            result = {seen[complement], i};
            break;
        }
        emit("\"action\": \"insertMap\", \"index\": " + to_string(i),
             to_string(complement) + " hasn't been seen — store " + to_string(nums[i]) +
             " -> index " + to_string(i) + " and move on");
        seen[nums[i]] = i;
    }

    out << "{\n  \"init\": { \"array\": [";
    for (size_t i = 0; i < nums.size(); ++i) out << (i ? ", " : "") << nums[i];
    out << "] },\n  \"target\": " << target << ",\n  \"answer\": [";
    for (size_t i = 0; i < result.size(); ++i) out << (i ? ", " : "") << result[i];
    out << "],\n  \"steps\": [\n";
    for (size_t i = 0; i < steps.size(); ++i) out << steps[i] << (i + 1 < steps.size() ? ",\n" : "\n");
    out << "  ]\n}\n";
    return result;
}

int main() {
    vector<int> nums = {2, 7, 11, 15};
    int target = 9;
    auto ans = solve(nums, target);
    cerr << "Answer: [" << ans[0] << ", " << ans[1] << "]\n";
    solveAndTrace(nums, target, cout);
    return 0;
}

/*
time:  O(n) — one pass, average O(1) map lookup and insert
space: O(n) — the map can hold up to n-1 entries

notes to self:
check the map BEFORE inserting the current element. If you insert first,
nums[i] can match against itself whenever target == 2 * nums[i].
*/
