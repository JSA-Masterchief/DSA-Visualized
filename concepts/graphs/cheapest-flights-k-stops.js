// Cheapest flights within K stops: Bellman-Ford with a budget. A route with s stops uses s + 1 flights. So run
// k + 1 rounds. In each round every flight is tried once, and each round reads the costs of the round before, so
// after round i the cost of every city is the cheapest route with at most i flights. Stopping after k + 1 rounds
// enforces the limit, even when a longer route with more stops is cheaper.
const layout = ids => {
  const n = ids.length, R = 150 + n * 8;
  // four cities on a regular diamond put the labels of both diagonals at the same point: use a lopsided quad
  if (n === 4) return ids.map((id, i) => ({ id, x: [0, 180, 120, -180][i], y: [-150, -40, 170, 20][i] }));
  return ids.map((id, i) => ({ id, x: Math.round(R * Math.cos(2 * Math.PI * i / n - Math.PI / 2)), y: Math.round(R * Math.sin(2 * Math.PI * i / n - Math.PI / 2)) }));
};
// edges: [from, to, price]; the cities are the names in the flights, in the order they first appear
const build = (edges, src, dst, k) => {
  const ids = [];
  for (const [u, v] of edges) for (const x of [u, v]) if (!ids.includes(x)) ids.push(x);
  return { nodes: layout(ids), edges, directed: true, start: src, dst, k };
};
const DEFAULT = build([['A', 'B', 100], ['B', 'C', 100], ['A', 'C', 500], ['C', 'D', 100], ['B', 'D', 700]], 'A', 'D', 1);
const LETTERS = 'ABCDEFGHI';
export default {
  viz: 'graph',
  input: {
    kind: 'graph', value: DEFAULT,
    // flights as A->B 100, separated by commas, then | from A to D, k 1 (k = the most stops allowed)
    parse(t) {
      const [body, opt = ''] = t.split('|');
      const edges = [];
      for (const part of body.split(',').map(s => s.trim()).filter(Boolean)) {
        const m = part.match(/^(\w+)\s*->\s*(\w+)\s+(\d+)$/);
        if (!m) throw new Error(`Could not read "${part}". Write flights as A->B 100, separated by commas.`);
        edges.push([m[1], m[2], Number(m[3])]);
      }
      if (!edges.length) throw new Error('Add at least one flight, like A->B 100.');
      const fm = opt.match(/from\s+(\w+)\s+to\s+(\w+)/i);
      if (!fm) throw new Error('After the |, write the trip, like | from A to D, k 1');
      const km = opt.match(/\bk\s*=?\s*(\d+)/i);
      if (!km) throw new Error('Set the stop limit after the trip, like | from A to D, k 1');
      const [, src, dst] = fm, k = Number(km[1]);
      const names = edges.flatMap(([u, v]) => [u, v]);
      if (!names.includes(src)) throw new Error(`The start city ${src} has no flights.`);
      if (!names.includes(dst)) throw new Error(`The city ${dst} has no flights.`);
      if (k > 8) throw new Error('Keep the stop limit to 8 or fewer.');
      return build(edges, src, dst, k);
    },
    format: g => g.edges.map(([u, v, w]) => `${u}->${v} ${w}`).join(', ') + ` | from ${g.start} to ${g.dst}, k ${g.k}`,
    random: (n, rnd) => {
      const N = rnd(3, 5), ids = LETTERS.slice(0, N).split('');
      const edges = [];
      for (let i = 0; i + 1 < N; i++) edges.push([ids[i], ids[i + 1], rnd(10, 200)]);   // a chain keeps every city in play
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (i !== j && j !== i + 1 && Math.random() < 0.35) edges.push([ids[i], ids[j], rnd(10, 300)]);
      return build(edges, ids[0], ids[N - 1], rnd(0, 3));
    },
    presets: {
      'Cheapest within 1 stop (the default)': DEFAULT,
      'The cheapest trip has too many stops': build([['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 1], ['A', 'C', 50], ['A', 'D', 300]], 'A', 'D', 1),
      'No route within the stop limit': build([['A', 'B', 5], ['B', 'C', 5], ['C', 'D', 5]], 'A', 'D', 1),
    } },
  legend: [{ cls: 'cur', label: 'city the flight leaves from' }, { cls: 'cmp', label: 'flight being checked' },
    { cls: 'frontier', label: 'reachable within the limit so far' }, { cls: 'done', label: 'destination' }],
  code: {
    cpp: `
int cheapestFlight(int n, const vector<array<int,3>>& flights, int src, int dst, int k) {
  const int INF = INT_MAX / 2;
  vector<int> cost(n, INF);                                  // @init
  cost[src] = 0;
  for (int round = 1; round <= k + 1; round++) {             // @round
    vector<int> next = cost;                                 // @copy
    for (auto [u, v, w] : flights) {                         // @edge
      if (cost[u] < INF && cost[u] + w < next[v])            // @relax
        next[v] = cost[u] + w;                               // @update
    }
    cost = next;                                             // @commit
  }
  return cost[dst] < INF ? cost[dst] : -1;                   // @end
}`,
    py: `
def cheapest_flight(n, flights, src, dst, k):
    INF = float('inf')
    cost = [INF] * n                                  # @init
    cost[src] = 0
    for rnd in range(1, k + 2):                       # @round
        nxt = cost[:]                                 # @copy
        for u, v, w in flights:                       # @edge
            if cost[u] < INF and cost[u] + w < nxt[v]:    # @relax
                nxt[v] = cost[u] + w                  # @update
        cost = nxt                                    # @commit
    return cost[dst] if cost[dst] < INF else -1       # @end`,
    js: `
function cheapestFlight(n, flights, src, dst, k) {
  let cost = Array(n).fill(Infinity);                // @init
  cost[src] = 0;
  for (let round = 1; round <= k + 1; round++) {     // @round
    const next = [...cost];                          // @copy
    for (const [u, v, w] of flights) {               // @edge
      if (cost[u] !== Infinity && cost[u] + w < next[v]) // @relax
        next[v] = cost[u] + w;                       // @update
    }
    cost = next;                                     // @commit
  }
  return cost[dst] !== Infinity ? cost[dst] : -1;    // @end
}`,
  },
  *run(g) {
    const ids = g.nodes.map(n => n.id);
    const { edges, start: src, dst, k } = g;
    const fmt = d => (d === Infinity ? '∞' : d);
    let dist = Object.fromEntries(ids.map(id => [id, Infinity]));
    dist[src] = 0;
    let live = dist, cur = null, look = null, round = 0, answer = '-';
    const f = (at, say) => {
      const node = {}, edge = {}, label = {};
      for (const v of ids) {
        label[v] = fmt(live[v]);
        if (live[v] !== Infinity) node[v] = 'frontier';
      }
      if (live[dst] !== Infinity) node[dst] = 'done';
      if (cur) node[cur] = 'cur';
      if (look) edge[`${look[0]}-${look[1]}`] = look[2];
      return { at, say, node, edge, label, vars: { round, stops: Math.max(0, round - 1), answer } };
    };
    yield f('init', `Start at ${src} with cost 0; every other city is ∞. The limit is ${k} stop${k === 1 ? '' : 's'}, so at most ${k + 1} flight${k === 0 ? '' : 's'}.`);
    for (let i = 1; i <= k + 1; i++) {
      round = i;
      const next = { ...dist };
      live = next;
      yield f('round', `Round ${i}: find the cheapest routes with at most ${i} flight${i === 1 ? '' : 's'}. Each round reads the costs of the round before, so no route gets an extra flight.`);
      for (const [u, v, w] of edges) {
        cur = u; look = [u, v, 'relax'];
        if (dist[u] === Infinity) {
          yield f('relax', `${u}→${v}: ${u} is still ∞ after the last round, so this flight cannot help yet.`);
        } else if (dist[u] + w < next[v]) {
          const before = next[v];
          next[v] = dist[u] + w;
          yield f('update', `${u}→${v} (${w}): ${dist[u]} + ${w} = ${next[v]}, which beats ${fmt(before)}. ${v} now costs ${next[v]}.`);
        } else {
          yield f('relax', `${u}→${v} (${w}): ${dist[u]} + ${w} = ${dist[u] + w}, not better than ${fmt(next[v])}.`);
        }
        cur = null; look = null;
      }
      dist = next; live = dist;
      yield f('commit', `End of round ${i}: the cheapest trip to ${dst} with at most ${i} flight${i === 1 ? '' : 's'} costs ${fmt(dist[dst])}.`);
    }
    answer = dist[dst] === Infinity ? -1 : dist[dst];
    round = k + 1;
    yield f('end', answer === -1
      ? `No route from ${src} to ${dst} with ${k} stop${k === 1 ? '' : 's'} or fewer. The answer is -1.`
      : `Cheapest trip from ${src} to ${dst} with at most ${k} stop${k === 1 ? '' : 's'}: ${answer}.`);
  },
  test(g, frames) {
    const { edges, start: src, dst, k } = g;
    // brute force: list every walk with at most k + 1 flights and keep the cheapest one that ends at the destination
    let best = Infinity;
    const walk = (city, used, cost) => {
      if (city === dst && cost < best) best = cost;
      if (used === k + 1) return;
      for (const [u, v, w] of edges) if (u === city) walk(v, used + 1, cost + w);
    };
    walk(src, 0, 0);
    const want = best === Infinity ? -1 : best;
    const last = frames[frames.length - 1];
    if (last.vars.answer !== want) return `cheapest trip: expected ${want}, got ${last.vars.answer}`;
  },
};
