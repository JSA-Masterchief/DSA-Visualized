// Queue Reconstruction by Height
// https://leetcode.com/problems/queue-reconstruction-by-height/
//
// Place the tallest people first: for them, "k people at least as tall in
// front" is a count of people already placed, so inserting at index k is
// exactly right. Shorter people inserted later never disturb that count.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static Trace T;

int main() {
    // (height, k) - k = how many people in front are at least as tall
    vector<pair<int,int> > people;
    people.push_back(make_pair(7, 0));
    people.push_back(make_pair(4, 4));
    people.push_back(make_pair(7, 1));
    people.push_back(make_pair(5, 0));
    people.push_back(make_pair(6, 1));
    people.push_back(make_pair(5, 2));

    sort(people.begin(), people.end(),
         [](const pair<int,int>& a, const pair<int,int>& b) {
             if (a.first != b.first) return a.first > b.first;   // tallest first
             return a.second < b.second;                          // smaller k first
         });

    vector<pair<int,int> > line;
    auto view = [&]() {
        vector<string> v;
        for (size_t i = 0; i < line.size(); ++i)
            v.push_back("[" + to_string(line[i].first) + "," + to_string(line[i].second) + "]");
        return v;
    };
    auto frame = [&](int i, const string& cls, const string& note) {
        vector<string> todo;
        for (size_t k = 0; k < people.size(); ++k)
            todo.push_back("[" + to_string(people[k].first) + "," + to_string(people[k].second) + "]");
        T.add(obj({{"stack", arrS(view())},
                   {"marks", marks({{cls, one(i)}})},
                   {"panels", obj({{"queue", arrS(view())},
                                   {"placed", num((int)line.size())}})},
                   {"note", str(note)}}));
        (void)todo;
    };

    vector<string> chars;
    for (size_t i = 0; i < people.size(); ++i)
        chars.push_back(to_string(people[i].first) + "," + to_string(people[i].second));

    frame(-1, "is-current",
          "sorted tallest first; for the tallest placed so far, k is simply the index to insert at");
    for (size_t i = 0; i < people.size(); ++i) {
        int h = people[i].first, k = people[i].second;
        line.insert(line.begin() + k, people[i]);
        frame((int)i, "is-ok",
              "person of height " + to_string(h) + " needs " + to_string(k) +
              " taller-or-equal people in front - everyone already in the queue is at least that tall, so insert at index " +
              to_string(k));
    }
    frame(-1, "is-current",
          "every later insert is strictly shorter, so it never changes an earlier person's count");

    cerr << "answer:";
    for (size_t i = 0; i < line.size(); ++i)
        cerr << " [" << line[i].first << "," << line[i].second << "]";
    cerr << endl;
    T.dump(cout, obj({{"input", arrS(chars)}, {"stackLabel", str("queue so far")}}));
    return 0;
}

/*
time:  O(n^2) with a vector insert; O(n log n) with an order-statistic tree
space: O(n)

notes to self:
the two-level sort matters - among equal heights, the smaller k must go
first, or the later insert pushes the earlier one out of position.
*/
