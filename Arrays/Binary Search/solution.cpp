// Binary Search
// https://leetcode.com/problems/binary-search/
//
// solve()         = the normal O(log n) solution, kept clean on its own.
// solveAndTrace() = the same walk, but it prints each step as JSON so the
//                   page can replay it. The page loads that file directly,
//                   so what you see is exactly what this program decided.
//
// build: g++ -std=c++17 -O2 solution.cpp -o solve
// run:   ./solve > steps.json
#include <bits/stdc++.h>
using namespace std;

int solve(const vector<int>& nums, int target) {
    int lo = 0, hi = (int)nums.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;          // avoids lo+hi overflowing
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}

int solveAndTrace(const vector<int>& nums, int target, ostream& out) {
    vector<string> steps;
    auto emit = [&](const string& body, const string& note) {
        steps.push_back("    { " + body + ", \"note\": \"" + note + "\" }");
    };

    int lo = 0, hi = (int)nums.size() - 1, found = -1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        emit("\"action\": \"setBounds\", \"left\": " + to_string(lo) +
             ", \"mid\": " + to_string(mid) + ", \"right\": " + to_string(hi),
             "left = " + to_string(lo) + ", right = " + to_string(hi) +
             ", mid = " + to_string(mid) + " -> nums[" + to_string(mid) + "] = " + to_string(nums[mid]));
        if (nums[mid] == target) {
            emit("\"action\": \"compare\", \"indices\": [" + to_string(mid) + "]",
                 to_string(nums[mid]) + " == " + to_string(target) + ", found it");
            emit("\"action\": \"found\", \"index\": " + to_string(mid),
                 "found " + to_string(target) + " at index " + to_string(mid));
            found = mid;
            break;
        }
        if (nums[mid] < target) {
            emit("\"action\": \"compare\", \"indices\": [" + to_string(mid) + "]",
                 to_string(nums[mid]) + " < " + to_string(target) + ", the answer must be to the right");
            emit("\"action\": \"discard\", \"range\": [" + to_string(lo) + ", " + to_string(mid) + "]",
                 "throw away indices " + to_string(lo) + " to " + to_string(mid));
            lo = mid + 1;
        } else {
            emit("\"action\": \"compare\", \"indices\": [" + to_string(mid) + "]",
                 to_string(nums[mid]) + " > " + to_string(target) + ", the answer must be to the left");
            emit("\"action\": \"discard\", \"range\": [" + to_string(mid) + ", " + to_string(hi) + "]",
                 "throw away indices " + to_string(mid) + " to " + to_string(hi));
            hi = mid - 1;
        }
    }
    if (found < 0) emit("\"action\": \"lock\", \"indices\": []",
                        "the range is empty — " + to_string(target) + " is not in the array");

    out << "{\n  \"init\": { \"array\": [";
    for (size_t i = 0; i < nums.size(); ++i) out << (i ? ", " : "") << nums[i];
    out << "] },\n  \"target\": " << target << ",\n  \"foundAt\": " << found << ",\n  \"steps\": [\n";
    for (size_t i = 0; i < steps.size(); ++i) out << steps[i] << (i + 1 < steps.size() ? ",\n" : "\n");
    out << "  ]\n}\n";
    return found;
}

int main() {
    vector<int> nums = {1, 3, 7, 8, 12, 15, 19, 22, 27, 31};
    int target = 15;
    cerr << "Answer: index " << solve(nums, target) << "\n";
    solveAndTrace(nums, target, cout);
    return 0;
}

/*
time:  O(log n) — the range halves every iteration
space: O(1)

notes to self:
mid = lo + (hi - lo) / 2, not (lo + hi) / 2 — the second one overflows on
large indices. And the loop is `lo <= hi`, not `<`, or a one-element range
never gets checked.
*/
