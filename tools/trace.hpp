// trace.hpp - the small JSON writer every solution uses to print its frames.
//
// Each solution still contains its own algorithm in full; this only removes
// the string-building boilerplate that was being copy-pasted (and getting
// subtly wrong - an unbalanced bracket in one copy produced a steps.json
// that would not parse at all).
//
// Usage:
//     #include "../../tools/trace.hpp"
//     using namespace tr;
//     Trace T;
//     T.add(obj({{"marks", marks({{"is-current", one(i)}})},
//                {"note",  str("looking at " + to_string(a[i]))}}));
//     T.dump(cout, obj({{"array", arrI(a)}}), {{"answer", num(ans)}});
#pragma once
#include <bits/stdc++.h>

namespace tr {
using namespace std;

const char JQ = (char)34;   // "
const char JB = (char)92;   // backslash

/** Escape a string for JSON. Written with character codes so the file has
 *  no backslash literals of its own to get mangled by a generator. */
inline string esc(const string& s) {
    string o;
    for (size_t i = 0; i < s.size(); ++i) {
        char c = s[i];
        if (c == JQ)            { o += JB; o += JQ; }
        else if (c == JB)       { o += JB; o += JB; }
        else if (c == (char)10) { o += JB; o += 'n'; }
        else if (c == (char)13) { }
        else if (c == (char)9)  { o += JB; o += 't'; }
        else o += c;
    }
    return o;
}

inline string str(const string& s) { return string(1, JQ) + esc(s) + string(1, JQ); }
inline string num(long long v)     { return to_string(v); }
inline string dec(double v)        { ostringstream o; o << v; return o.str(); }
inline string boolean(bool b)      { return b ? "true" : "false"; }

/** Join already-rendered JSON fragments into an array. */
inline string raw(const vector<string>& parts) {
    string s = "[";
    for (size_t i = 0; i < parts.size(); ++i) { if (i) s += ","; s += parts[i]; }
    return s + "]";
}
inline string arrI(const vector<int>& v) {
    string s = "[";
    for (size_t i = 0; i < v.size(); ++i) { if (i) s += ","; s += to_string(v[i]); }
    return s + "]";
}
inline string arrS(const vector<string>& v) {
    string s = "[";
    for (size_t i = 0; i < v.size(); ++i) { if (i) s += ","; s += str(v[i]); }
    return s + "]";
}
/** 2D int grid, for the table renderer. */
inline string grid(const vector<vector<int> >& g) {
    string s = "[";
    for (size_t i = 0; i < g.size(); ++i) { if (i) s += ","; s += arrI(g[i]); }
    return s + "]";
}
/** Same, but a sentinel value renders as JSON null (an unfilled cell). */
inline string gridN(const vector<vector<int> >& g, int blank) {
    string s = "[";
    for (size_t r = 0; r < g.size(); ++r) {
        if (r) s += ",";
        s += "[";
        for (size_t c = 0; c < g[r].size(); ++c) {
            if (c) s += ",";
            s += (g[r][c] == blank) ? string("null") : to_string(g[r][c]);
        }
        s += "]";
    }
    return s + "]";
}
inline string arrN(const vector<int>& v, int blank) {
    string s = "[";
    for (size_t i = 0; i < v.size(); ++i) {
        if (i) s += ",";
        s += (v[i] == blank) ? string("null") : to_string(v[i]);
    }
    return s + "]";
}
/** Coordinate pairs, e.g. [[r,c],...] for 2D marks. */
inline string pairs(const vector<pair<int,int> >& v) {
    string s = "[";
    for (size_t i = 0; i < v.size(); ++i) {
        if (i) s += ",";
        s += "[" + to_string(v[i].first) + "," + to_string(v[i].second) + "]";
    }
    return s + "]";
}
inline string obj(const vector<pair<string, string> >& kv) {
    string s = "{";
    for (size_t i = 0; i < kv.size(); ++i) {
        if (i) s += ",";
        s += str(kv[i].first) + ":" + kv[i].second;
    }
    return s + "}";
}
/** A marks map built from class-name -> index list. */
inline string marks(const vector<pair<string, vector<int> > >& m) {
    vector<pair<string, string> > kv;
    for (size_t i = 0; i < m.size(); ++i) kv.push_back(make_pair(m[i].first, arrI(m[i].second)));
    return obj(kv);
}
/** A marks map for 2D cells. */
inline string marksP(const vector<pair<string, vector<pair<int,int> > > >& m) {
    vector<pair<string, string> > kv;
    for (size_t i = 0; i < m.size(); ++i) kv.push_back(make_pair(m[i].first, pairs(m[i].second)));
    return obj(kv);
}
inline vector<int> one(int i) { return i >= 0 ? vector<int>(1, i) : vector<int>(); }
inline vector<int> two(int a, int b) { vector<int> v; v.push_back(a); v.push_back(b); return v; }
inline vector<pair<int,int> > oneP(int r, int c) {
    vector<pair<int,int> > v;
    if (r >= 0 && c >= 0) v.push_back(make_pair(r, c));
    return v;
}

struct Trace {
    vector<string> frames;
    void add(const string& frameObj) { frames.push_back(frameObj); }

    /** Write { "init": ..., <extras>, "steps": [...] }. */
    void dump(ostream& out, const string& initObj,
              const vector<pair<string, string> >& extras = vector<pair<string, string> >()) const {
        out << "{" << endl << "  " << str("init") << ": " << initObj << "," << endl;
        for (size_t i = 0; i < extras.size(); ++i)
            out << "  " << str(extras[i].first) << ": " << extras[i].second << "," << endl;
        out << "  " << str("steps") << ": [" << endl;
        for (size_t i = 0; i < frames.size(); ++i)
            out << "    " << frames[i] << (i + 1 < frames.size() ? "," : "") << endl;
        out << "  ]" << endl << "}" << endl;
    }
};

} // namespace tr
