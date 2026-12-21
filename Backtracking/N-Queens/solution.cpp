// N-Queens on a 4x4 board. Place one queen per row; before committing to a
// square, check the column and both diagonals against the queens already
// placed. A dead end backtracks: lift the last queen and try the next
// column. The animation shows both the commits and the undos.
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include <bits/stdc++.h>
using namespace std;
static const int N = 4;
static vector<int> pos(N, -1);      // pos[r] = column of the queen in row r
static vector<string> frames;
static int solutions = 0;

static bool safe(int r, int c) {
    for (int i = 0; i < r; ++i)
        if (pos[i] == c || abs(pos[i] - c) == abs(i - r)) return false;
    return true;
}
static void emit(int tryR, int tryC, bool bad, bool solved, const string& note) {
    string cells = "[";
    for (int r = 0; r < N; ++r) {
        if (r) cells += ",";
        cells += "[";
        for (int c = 0; c < N; ++c) {
            if (c) cells += ",";
            cells += (pos[r] == c) ? "\"Q\"" : "\"\"";
        }
        cells += "]";
    }
    cells += "]";
    string queens = "[";
    bool first = true;
    for (int r = 0; r < N; ++r)
        if (pos[r] >= 0) { if (!first) queens += ","; queens += "[" + to_string(r) + "," + to_string(pos[r]) + "]"; first = false; }
    queens += "]";
    string marks = "{\"" + string(solved ? "is-answer" : "is-done") + "\":" + queens;
    if (tryR >= 0) marks += ",\"" + string(bad ? "is-block" : "is-current") + "\":[[" +
                            to_string(tryR) + "," + to_string(tryC) + "]]";
    marks += "}";
    frames.push_back("{\"cells\":" + cells + ",\"marks\":" + marks +
        ",\"panels\":{\"row\":" + to_string(tryR) + ",\"solutions\":" + to_string(solutions) + "}" +
        ",\"note\":\"" + note + "\"}");
}
static void solve(int r) {
    if (r == N) {
        ++solutions;
        emit(-1, -1, false, true, "all 4 queens placed with no conflicts — a solution");
        return;
    }
    for (int c = 0; c < N; ++c) {
        emit(r, c, false, false, "try row " + to_string(r) + ", column " + to_string(c));
        if (!safe(r, c)) {
            emit(r, c, true, false, "attacked by an earlier queen — reject this square");
            continue;
        }
        pos[r] = c;
        emit(r, c, false, false, "safe: place a queen at (" + to_string(r) + ", " + to_string(c) + ")");
        solve(r + 1);
        if (solutions > 0) return;              // stop at the first solution
        pos[r] = -1;
        emit(r, c, true, false, "row " + to_string(r + 1) + " had nowhere to go — backtrack, lift this queen");
    }
}
int main() {
    emit(-1, -1, false, false, "empty 4x4 board — place one queen per row");
    solve(0);
    cout << "{\n  \"init\": { \"rows\": " << N << ", \"cols\": " << N
         << ", \"rowLabels\": [\"r0\",\"r1\",\"r2\",\"r3\"], \"colLabels\": [\"c0\",\"c1\",\"c2\",\"c3\"] },\n";
    cout << "  \"solutions\": " << solutions << ",\n  \"steps\": [\n";
    for (size_t i = 0; i < frames.size(); ++i) cout << "    " << frames[i] << (i + 1 < frames.size() ? ",\n" : "\n");
    cout << "  ]\n}\n";
}
