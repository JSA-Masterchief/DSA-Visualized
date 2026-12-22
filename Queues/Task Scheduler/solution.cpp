// Task Scheduler
// https://leetcode.com/problems/task-scheduler/
//
// The most frequent task dictates the shape of the schedule: it forms
// max-1 gaps of length n, and the other tasks fill those gaps. The answer is
// either that skeleton's length or - if there is more work than gap space -
// simply the number of tasks.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int solve(const vector<char>& tasks, int n) {
    int cnt[26] = {0};
    for (size_t i = 0; i < tasks.size(); ++i) cnt[tasks[i] - 'A']++;
    int mx = 0, mxCount = 0;
    for (int i = 0; i < 26; ++i) mx = max(mx, cnt[i]);
    for (int i = 0; i < 26; ++i) if (cnt[i] == mx) ++mxCount;
    int skeleton = (mx - 1) * (n + 1) + mxCount;
    return max((int)tasks.size(), skeleton);
}

int main() {
    vector<char> tasks;
    const char* raw = "AAABBBCCDE";
    for (const char* p = raw; *p; ++p) tasks.push_back(*p);
    int n = 2;

    int cnt[26] = {0};
    for (size_t i = 0; i < tasks.size(); ++i) cnt[tasks[i] - 'A']++;
    int mx = 0, mxCount = 0;
    for (int i = 0; i < 26; ++i) mx = max(mx, cnt[i]);
    for (int i = 0; i < 26; ++i) if (cnt[i] == mx) ++mxCount;

    // Simulate the schedule greedily so the picture shows real slots.
    vector<string> slots;
    int remaining[26];
    for (int i = 0; i < 26; ++i) remaining[i] = cnt[i];
    int left = (int)tasks.size();
    vector<int> cooldown(26, 0);
    int time = 0;
    while (left > 0) {
        int pick = -1;
        for (int i = 0; i < 26; ++i)
            if (remaining[i] > 0 && cooldown[i] <= time)
                if (pick < 0 || remaining[i] > remaining[pick]) pick = i;
        if (pick < 0) slots.push_back("idle");
        else {
            slots.push_back(string(1, (char)('A' + pick)));
            remaining[pick]--; cooldown[pick] = time + n + 1; --left;
        }
        ++time;
    }

    auto counts = [&]() {
        vector<string> v;
        for (int i = 0; i < 26; ++i)
            if (cnt[i]) v.push_back(string(1, (char)('A' + i)) + " x" + to_string(cnt[i]));
        return v;
    };
    auto frame = [&](int upto, const string& note, const string& panel) {
        vector<string> shown;
        for (int i = 0; i < upto && i < (int)slots.size(); ++i) shown.push_back(slots[i]);
        T.add(obj({{"stack", arrS(counts())},
                   {"marks", marks({})},
                   {"panels", obj({{"schedule", arrS(shown)},
                                   {"cooldown n", num(n)},
                                   {"reasoning", str(panel)}})},
                   {"note", str(note)}}));
    };

    frame(0, "cooldown n = " + to_string(n) +
             " means the same task cannot run again for " + to_string(n) + " slots", "counting");
    frame(0, "the most frequent task appears " + to_string(mx) + " time(s)",
          "max = " + to_string(mx));
    frame(0, to_string(mxCount) + " task(s) tie for that maximum - they all go in the last block",
          "ties = " + to_string(mxCount));
    int skeleton = (mx - 1) * (n + 1) + mxCount;
    frame(0, "skeleton = (max-1) x (n+1) + ties = (" + to_string(mx - 1) + ") x " +
             to_string(n + 1) + " + " + to_string(mxCount) + " = " + to_string(skeleton),
          "skeleton = " + to_string(skeleton));
    for (int i = 1; i <= (int)slots.size(); ++i)
        frame(i, "slot " + to_string(i - 1) + ": " + slots[i - 1] +
                 (slots[i - 1] == "idle" ? " - nothing is off cooldown" : ""),
              "simulating");
    int ans = max((int)tasks.size(), skeleton);
    frame((int)slots.size(),
          "answer = max(" + to_string(tasks.size()) + " tasks, skeleton " + to_string(skeleton) +
          ") = " + to_string(ans) + ", and the simulation took " + to_string(slots.size()) + " slots",
          "answer = " + to_string(ans));

    cerr << "answer: " << solve(tasks, n) << endl;
    T.dump(cout, obj({{"stackLabel", str("task counts")}}), {{"answer", num(ans)}});
    return 0;
}

/*
time:  O(total tasks) for the simulation, O(1) for the formula
space: O(1)

notes to self:
the max() matters. With many distinct tasks the gaps overflow and there is
no idling at all, so the answer is just the task count.
*/
