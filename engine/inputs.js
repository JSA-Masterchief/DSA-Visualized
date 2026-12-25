// inputs.js: parse, format and randomise the input kinds concepts use. A concept can override any of the three
// with input.parse(text), input.format(value) and input.random(n, rnd).
//
// kinds:
//   array    [5, 2, 9]                          "5, 2, 9"
//   search   { arr: [1,3,5,7], target: 5 }      "1, 3, 5, 7 | 5"      (arr is sorted on input)
//   text     "abcab"                            "abcab"
//   pair     { a: "text", b: "pattern" }        "text | pattern"
//   number   7                                  "7"
//   grid     [[0,1],[1,0]]                       "0 1 / 1 0"
//   graph    { nodes:[{id,x,y}], edges:[[u,v,w]], directed, start }   "A-B 4, B-C 2 | start A"
export const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
const nums = s => {
  const out = s.split(/[\s,]+/).filter(Boolean).map(Number);
  if (out.some(x => !Number.isFinite(x))) throw new Error('Use numbers separated by commas, like 5, 2, 9.');
  return out;
};

export function parseInput(spec, text) {
  if (spec.parse) return spec.parse(text.trim());
  const t = text.trim();
  switch (spec.kind) {
    case 'array': {
      const a = nums(t);
      check(spec, a.length);
      return a;
    }
    case 'search': {
      const [l, r] = t.split('|');
      if (r === undefined) throw new Error('Write the list, then | and the number to find: 1, 3, 5 | 5');
      const arr = nums(l).sort((x, y) => x - y);
      check(spec, arr.length);
      return { arr, target: Number(r.trim()) };
    }
    case 'text': {
      if (!t) throw new Error('Type some text.');
      if (spec.maxLen && t.length > spec.maxLen) throw new Error(`Keep it to ${spec.maxLen} characters.`);
      return t;
    }
    case 'pair': {
      const [a, b] = t.split('|').map(s => (s || '').trim());
      if (!a || !b) throw new Error('Write two texts separated by |, like  abcabd | abd');
      return { a, b };
    }
    case 'number': {
      const n = Number(t);
      const [lo, hi] = spec.range || [0, 1e9];
      if (!Number.isInteger(n) || n < lo || n > hi) throw new Error(`Pick a whole number from ${lo} to ${hi}.`);
      return n;
    }
    case 'grid':
      return t.split('/').map(r => r.trim().split(/[\s,]+/).map(x => (isNaN(+x) ? x : +x)));
    case 'graph':
      return parseGraph(t, spec);
  }
  throw new Error('Unknown input kind ' + spec.kind);
}

function check(spec, n) {
  if (spec.size && (n < spec.size[0] || n > spec.size[1])) throw new Error(`Use ${spec.size[0]} to ${spec.size[1]} numbers.`);
}

export function formatInput(spec, v) {
  if (spec.format) return spec.format(v);
  switch (spec.kind) {
    case 'array': return v.join(', ');
    case 'search': return v.arr.join(', ') + ' | ' + v.target;
    case 'text': return v;
    case 'pair': return v.a + ' | ' + v.b;
    case 'number': return String(v);
    case 'grid': return v.map(r => r.join(' ')).join(' / ');
    case 'graph': return formatGraph(v);
  }
  return JSON.stringify(v);
}

export function randomFor(spec, n) {
  if (spec.random) return spec.random(n ?? (spec.size ? Math.round((spec.size[0] + spec.size[1]) / 2) : 8), rnd);
  const [lo, hi] = spec.range || [1, 99];
  const size = n ?? (spec.size ? Math.min(spec.size[1], Math.max(spec.size[0], 9)) : 9);
  switch (spec.kind) {
    case 'array': return Array.from({ length: size }, () => rnd(lo, hi));
    case 'search': {
      const s = new Set(); while (s.size < size) s.add(rnd(lo, hi));
      const arr = [...s].sort((a, b) => a - b);
      return { arr, target: Math.random() < 0.8 ? arr[rnd(0, arr.length - 1)] : rnd(lo, hi) };
    }
    case 'number': return rnd(lo, hi);
    case 'graph': return randomGraph(size, spec);
  }
  return structuredClone(spec.value);
}

// ---------- graphs ----------
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
/** Positions on a loose circle so any typed graph gets a readable layout. */
export function circleLayout(ids) {
  const n = ids.length, R = 150 + n * 8;
  return ids.map((id, k) => ({ id, x: Math.round(R * Math.cos(2 * Math.PI * k / n - Math.PI / 2)), y: Math.round(R * Math.sin(2 * Math.PI * k / n - Math.PI / 2)) }));
}

function parseGraph(t, spec) {
  const [body, opt = ''] = t.split('|');
  const edges = [], ids = [];
  const add = id => { if (!ids.includes(id)) ids.push(id); };
  for (const part of body.split(',').map(s => s.trim()).filter(Boolean)) {
    const m = part.match(/^(\w+)\s*(->|-)\s*(\w+)(?:\s+(-?\d+(?:\.\d+)?))?$/);
    if (!m) throw new Error(`Could not read "${part}". Write edges like  A-B 4  or  A->B 4 , separated by commas.`);
    add(m[1]); add(m[3]);
    edges.push([m[1], m[3], m[4] === undefined ? 1 : Number(m[4])]);
  }
  if (!edges.length) throw new Error('Add at least one edge, like A-B 3.');
  const directed = spec.directed ?? body.includes('->');
  const sm = opt.match(/start\s+(\w+)/i);
  const start = sm ? sm[1] : ids[0];
  if (!ids.includes(start)) throw new Error(`The start node ${start} is not in the graph.`);
  return { nodes: circleLayout(ids), edges, directed, start };
}

function formatGraph(g) {
  const arrow = g.directed ? '->' : '-';
  return g.edges.map(([u, v, w]) => `${u}${arrow}${v} ${w}`).join(', ') + ' | start ' + g.start;
}

/** A connected, roughly planar random graph on a jittered grid: neighbours connect, a few diagonals added. */
export function randomGraph(n, spec = {}) {
  n = Math.max(3, Math.min(n, 12));
  const cols = Math.ceil(Math.sqrt(n * 1.6)), gap = 120;
  const nodes = [];
  for (let k = 0; k < n; k++) {
    const r = Math.floor(k / cols), c = k % cols;
    nodes.push({ id: LETTERS[k], x: c * gap + rnd(-22, 22), y: r * gap + (c % 2) * 30 + rnd(-18, 18) });
  }
  const [wlo, whi] = spec.weights || [1, 9];
  const edges = [], has = new Set();
  const link = (a, b) => {
    const key = [a, b].sort().join();
    if (a === b || has.has(key)) return;
    has.add(key);
    edges.push(spec.directed && Math.random() < 0.5 ? [nodes[b].id, nodes[a].id, rnd(wlo, whi)] : [nodes[a].id, nodes[b].id, rnd(wlo, whi)]);
  };
  for (let k = 1; k < n; k++) {               // spanning tree to a nearby earlier node keeps it connected
    let best = 0, bd = Infinity;
    for (let j = 0; j < k; j++) { const d = Math.hypot(nodes[k].x - nodes[j].x, nodes[k].y - nodes[j].y); if (d < bd) { bd = d; best = j; } }
    link(best, k);
  }
  for (let k = 0; k < n; k++) for (let j = k + 1; j < n; j++) {
    const d = Math.hypot(nodes[k].x - nodes[j].x, nodes[k].y - nodes[j].y);
    if (d < gap * 1.45 && Math.random() < (spec.density ?? 0.45)) link(k, j);
  }
  return { nodes, edges, directed: !!spec.directed, start: nodes[0].id };
}
