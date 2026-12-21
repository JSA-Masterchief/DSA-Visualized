// Tower of Hanoi
// Move n disks from peg A to peg C, never putting a larger disk on a
// smaller one. The recursion is the whole solution: move n-1 out of the
// way, move the big disk, move the n-1 back on top. 2^n - 1 moves, and
// that is provably the minimum.
//
//     g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
#include "../../tools/trace.hpp"
using namespace tr;

static const int N = 3;
static vector<vector<int> > peg(3);   // peg[i] = disks, largest first
static Trace T;
static int moves = 0;

static string pegName(int i) { return i == 0 ? "A" : (i == 1 ? "B" : "C"); }

static void frame(int active, const string& note) {
    vector<vector<int> > rows;
    for (int p = 0; p < 3; ++p) {
        vector<int> row(N, 0);
        for (size_t k = 0; k < peg[p].size(); ++k) row[k] = peg[p][k];
        rows.push_back(row);
    }
    vector<pair<int,int> > cur;
    if (active >= 0 && !peg[active].empty())
        cur.push_back(make_pair(active, (int)peg[active].size() - 1));
    T.add(obj({{"cells", gridN(rows, 0)},
               {"marks", marksP({{"is-current", cur}})},
               {"panels", obj({{"moves", num(moves)}, {"minimum possible", num((1 << N) - 1)}})},
               {"note", str(note)}}));
}

static void hanoi(int n, int from, int to, int via) {
    if (n == 0) return;
    hanoi(n - 1, from, via, to);
    int disk = peg[from].back();
    peg[from].pop_back();
    peg[to].push_back(disk);
    ++moves;
    frame(to, "move disk " + to_string(disk) + " from " + pegName(from) + " to " + pegName(to));
    hanoi(n - 1, via, to, from);
}

int main() {
    for (int d = N; d >= 1; --d) peg[0].push_back(d);
    frame(0, "all " + to_string(N) + " disks on peg A, largest at the bottom");
    hanoi(N, 0, 2, 1);
    frame(2, "done in " + to_string(moves) + " moves - the minimum for " + to_string(N) + " disks");

    T.dump(cout, obj({{"rows", num(3)}, {"cols", num(N)},
                      {"rowLabels", arrS({"A", "B", "C"})}}),
           {{"moves", num(moves)}});
}
