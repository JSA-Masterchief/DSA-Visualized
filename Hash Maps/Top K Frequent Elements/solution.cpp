// Top K Frequent Elements
// https://leetcode.com/problems/top-k-frequent-elements/
//
// Count every value with a hash map, then bucket the values by how often
// they appeared. A value cannot appear more than n times, so reading the
// buckets from the back gives the top k without sorting - O(n).
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<int> a = {1, 1, 1, 2, 2, 3, 3, 3, 3};
    const int k = 2, n = (int)a.size();
    Trace T;

    map<int,int> cnt;
    auto countPanel = [&]() {
        vector<string> parts;
        for (map<int,int>::iterator it = cnt.begin(); it != cnt.end(); ++it)
            parts.push_back(to_string(it->first) + " x" + to_string(it->second));
        return arrS(parts);
    };
    vector<int> picked;
    auto frame = [&](int cur, const string& note) {
        T.add(obj({{"action", str(cur >= 0 ? "visit" : "lock")},
                   {"index", num(cur >= 0 ? cur : 0)},
                   {"indices", arrI(cur >= 0 ? vector<int>() : picked)},
                   {"note", str(note)}}));
    };

    for (int i = 0; i < n; ++i) {
        cnt[a[i]]++;
        T.add(obj({{"action", str("visit")}, {"index", num(i)},
                   {"panels", obj({{"counts", countPanel()}})},
                   {"note", str("count " + to_string(a[i]) + " -> " + to_string(cnt[a[i]]))}}));
    }
    vector<vector<int> > buckets(n + 1);
    for (map<int,int>::iterator it = cnt.begin(); it != cnt.end(); ++it)
        buckets[it->second].push_back(it->first);
    T.add(obj({{"action", str("lock")}, {"indices", arrI(vector<int>())},
               {"panels", obj({{"counts", countPanel()}})},
               {"note", str("now bucket the values by their count and read from the back")}}));

    vector<int> top;
    for (int f = n; f >= 1 && (int)top.size() < k; --f) {
        for (size_t j = 0; j < buckets[f].size() && (int)top.size() < k; ++j) {
            int v = buckets[f][j];
            top.push_back(v);
            vector<int> hits;
            for (int i = 0; i < n; ++i) if (a[i] == v) hits.push_back(i);
            for (size_t h = 0; h < hits.size(); ++h) picked.push_back(hits[h]);
            T.add(obj({{"action", str("lock")}, {"indices", arrI(hits)},
                       {"panels", obj({{"counts", countPanel()}, {"top k", arrI(top)}})},
                       {"note", str(to_string(v) + " appears " + to_string(f) +
                                    " times - take it (" + to_string(top.size()) + " of " +
                                    to_string(k) + ")")}}));
        }
    }
    T.add(obj({{"action", str("lock")}, {"indices", arrI(picked)},
               {"panels", obj({{"top k", arrI(top)}})},
               {"note", str("top " + to_string(k) + " most frequent: " +
                            to_string(top[0]) + (k > 1 ? ", " + to_string(top[1]) : ""))}}));

    T.dump(cout, obj({{"array", arrI(a)}}), {{"k", num(k)}, {"answer", arrI(top)}});
}
