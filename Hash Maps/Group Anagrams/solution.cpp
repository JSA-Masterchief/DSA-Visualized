// Group Anagrams
// https://leetcode.com/problems/group-anagrams/
//
// Anagrams share the same letters, so sorting a word gives every anagram of
// it the same key. One hash map from sorted-key to bucket groups the whole
// list in a single pass.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

int main() {
    vector<string> words = {"eat", "tea", "tan", "ate", "nat", "bat"};
    const int n = (int)words.size();
    Trace T;

    map<string, vector<string> > groups;
    auto panelsFor = [&](const string& key) {
        vector<pair<string,string> > kv;
        for (map<string, vector<string> >::iterator it = groups.begin(); it != groups.end(); ++it) {
            string label = "key " + it->first;
            kv.push_back(make_pair(label, arrS(it->second)));
        }
        if (!key.empty()) kv.push_back(make_pair("current key", str(key)));
        return obj(kv);
    };
    auto frame = [&](int cur, const string& key, const string& note) {
        T.add(obj({{"cells", arrS(words)},
                   {"marks", marksP({{"is-current", oneP(0, cur)}})},
                   {"panels", panelsFor(key)},
                   {"note", str(note)}}));
    };

    frame(-1, "", "sorting a word gives all of its anagrams the same key");
    for (int i = 0; i < n; ++i) {
        string key = words[i];
        sort(key.begin(), key.end());
        frame(i, key, words[i] + " sorted is " + key);
        bool fresh = !groups.count(key);
        groups[key].push_back(words[i]);
        frame(i, key, fresh ? ("no bucket for " + key + " yet - start one")
                            : (key + " already has a bucket - drop " + words[i] + " in"));
    }
    frame(-1, "", "one pass, " + to_string(groups.size()) + " groups");

    vector<string> flat;
    for (map<string, vector<string> >::iterator it = groups.begin(); it != groups.end(); ++it)
        flat.push_back(it->first);
    T.dump(cout, obj({{"rows", num(1)}, {"cols", num(n)}}),
           {{"groupCount", num((long long)groups.size())}, {"keys", arrS(flat)}});
}
