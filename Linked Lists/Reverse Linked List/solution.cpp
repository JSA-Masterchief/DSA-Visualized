// Reverse a singly linked list — iterative, three pointers.
//
// next = curr->next;   // save the rest of the list
// curr->next = prev;   // flip this link backwards
// prev = curr;         // advance the window
// curr = next;
//
// The trace prints the WHOLE link array every step (next[i] = the index i
// points at, -1 for null) rather than a summary of "which arrows look
// flipped". The page then draws exactly the list the algorithm is holding,
// so the null terminator always sits on the real tail.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
//
#include <bits/stdc++.h>
using namespace std;

static string arrJson(const vector<int>& v) {
    string s = "[";
    for (size_t i = 0; i < v.size(); ++i) { if (i) s += ","; s += to_string(v[i]); }
    return s + "]";
}
static string idxJson(int i) { return i >= 0 ? ("[" + to_string(i) + "]") : "[]"; }

int main() {
    vector<int> vals = {1, 2, 3, 4};
    const int n = (int)vals.size();

    // next[i] = index of the node after i, or -1 for null.
    vector<int> next(n);
    for (int i = 0; i < n; ++i) next[i] = (i + 1 < n) ? i + 1 : -1;

    vector<string> frames;
    auto nameOf = [&](int i) { return i >= 0 ? to_string(vals[i]) : string("null"); };

    auto emit = [&](int prev, int curr, int nxt, int head, const string& note) {
        string f = "{";
        f += "\"next\":" + arrJson(next);
        f += ",\"head\":" + to_string(head);
        f += ",\"marks\":{\"is-prev\":" + idxJson(prev) +
             ",\"is-current\":" + idxJson(curr) +
             ",\"is-next\":" + idxJson(nxt) + "}";
        f += ",\"panels\":{\"prev\":\"" + nameOf(prev) + "\"" +
             ",\"curr\":\"" + nameOf(curr) + "\"" +
             ",\"next\":\"" + nameOf(nxt) + "\"}";
        f += ",\"note\":\"" + note + "\"}";
        frames.push_back(f);
    };

    int prev = -1, curr = 0;
    emit(prev, curr, next.empty() ? -1 : next[0], 0,
         "start: prev = null, curr = " + nameOf(0));

    while (curr != -1) {
        int nxt = next[curr];
        next[curr] = prev;                       // the actual flip
        emit(prev, curr, nxt, prev >= 0 ? prev : curr,
             "point " + nameOf(curr) + " back to " + nameOf(prev) +
             ", then move on to " + nameOf(nxt));
        prev = curr;
        curr = nxt;
    }
    emit(prev, -1, -1, prev,
         "curr is null — done, the new head is " + nameOf(prev));

    cout << "{\n  \"init\": { \"vals\": " << arrJson(vals) << " },\n";
    cout << "  \"newHead\": " << prev << ",\n  \"steps\": [\n";
    for (size_t i = 0; i < frames.size(); ++i)
        cout << "    " << frames[i] << (i + 1 < frames.size() ? ",\n" : "\n");
    cout << "  ]\n}\n";
    return 0;
}
