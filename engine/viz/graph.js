// graph: nodes at fixed positions, weighted edges (arrows when directed), node and edge states, a label under
// each node (a distance, a colour, an order number) and chip rows / a table underneath (queue, dist table).
//
// state: { graph?: { nodes, edges, directed } (defaults to the input), node?: { id: cls }, edge?: { 'u-v': cls },
//          label?: { id: text }, hideWeights?: bool, lists?, table? }
import { fit, extras } from './common.js';
import { trim } from '../scene.js';

const R = 23;

export function graph(f, ctx, value) {
  const g = f.graph || value;
  const pos = new Map(g.nodes.map(n => [n.id, n]));
  const out = [];
  const ek = (u, v) => `${u}-${v}`;
  const ecls = (u, v) => (f.edge && (f.edge[ek(u, v)] || (!g.directed && f.edge[ek(v, u)]))) || '';
  // edges that run both ways in a directed graph bend apart so both stay visible
  const both = new Set(g.directed ? g.edges.filter(([u, v]) => g.edges.some(([a, b]) => a === v && b === u)).map(([u, v]) => ek(u, v)) : []);
  for (const [u, v, w] of g.edges) {
    const a = pos.get(u), b = pos.get(v), cls = ecls(u, v);
    const bend = both.has(ek(u, v)) ? 18 : 0;
    const [x1, y1, x2, y2] = trim(a.x, a.y, b.x, b.y, R + 2, R + (g.directed ? 5 : 2));
    out.push({ key: 'e:' + ek(u, v), type: g.directed ? 'arrow' : 'line', x1, y1, x2, y2, bend, head: g.directed, cls: 'edge ' + cls, layer: 'edge' });
    if (!f.hideWeights && w !== undefined && w !== null) {
      const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1;
      const mx = (a.x + b.x) / 2 - dy / L * (bend * 0.55 + 0), my = (a.y + b.y) / 2 + dx / L * (bend * 0.55 + 0);
      const t = String(w), ww = t.length * 8 + 14;
      out.push({ key: 'wb:' + ek(u, v), type: 'rect', x: mx - ww / 2, y: my - 11, w: ww, h: 22, rx: 11, cls: 'wpill ' + cls, layer: 'label' });
      out.push({ key: 'w:' + ek(u, v), type: 'text', x: mx, y: my, text: t, size: 12, cls: 'wtext ' + cls, layer: 'label' });
    }
  }
  for (const n of g.nodes) {
    const cls = (f.node && f.node[n.id]) || '';
    out.push({ key: 'n:' + n.id, type: 'circle', cx: n.x, cy: n.y, r: R, cls: 'gnode ' + cls, layer: 'node' });
    out.push({ key: 'nt:' + n.id, type: 'text', x: n.x, y: n.y, text: n.label ?? n.id, size: 15, cls: 'gnode-t ' + cls, layer: 'label' });
    const lab = f.label && f.label[n.id];
    if (lab !== undefined && lab !== null && lab !== '') {
      const lw = String(lab).length * 8 + 14;
      out.push({ key: 'nlb:' + n.id, type: 'rect', x: n.x - lw / 2, y: n.y + R + 4, w: lw, h: 22, rx: 11, cls: 'lpill ' + cls, layer: 'label' });
      out.push({ key: 'nl:' + n.id, type: 'text', x: n.x, y: n.y + R + 15, text: lab, size: 13, cls: 'glabel ' + cls, layer: 'label', flash: ctx['lab:' + n.id] !== undefined && ctx['lab:' + n.id] !== lab });
      ctx['lab:' + n.id] = lab;
    }
  }
  const ys = g.nodes.map(n => n.y), xs = g.nodes.map(n => n.x);
  out.push(...extras(f, Math.min(...xs) - R, Math.max(...ys) + R + 46));
  return { shapes: out, view: fit(out, 34, 560, 320) };
}
