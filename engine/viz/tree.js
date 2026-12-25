// tree: binary trees (left/right), n-ary trees (children), forests (roots). Positions are recomputed each frame
// and nodes keep their keys, so rotations, insertions and re-parenting glide. Optional: a synced array row
// (heaps, segment trees), a call stack column (recursion), notes under nodes (heights, sums), pointer tags.
//
// state: { nodes: [{ id, label, left?, right?, children? }], root?: id, roots?: [id], mark?: { cls: [ids] },
//          note?: { id: text }, ptr?: { name: id }, edge?: { 'p-c': cls }, elabel?: { 'p-c': text },
//          arr?: { label, cells: [v], mark: { cls: [index] } }, stack?: [{ id, label, cls }], lists?, table? }
import { marksOf, fit, extras } from './common.js';
import { trim } from '../scene.js';

const DX = 62, DY = 86, R = 22;

function layout(f) {
  const by = new Map(f.nodes.map(n => [n.id, n]));
  const kids = n => (n.children ? n.children : [n.left, n.right]).filter(k => k !== undefined && k !== null && by.has(k));
  const roots = f.roots || (f.root !== undefined && f.root !== null ? [f.root] : []);
  const pos = new Map();
  let cursor = 0;
  // wide labels (fib(3), 'car') need wider columns so neighbouring pills never touch
  const DXL = Math.max(DX, ...f.nodes.map(n => String(n.label ?? n.id).length > 3 ? String(n.label ?? n.id).length * 8.2 + 30 : 0));
  const binary = f.nodes.some(n => 'left' in n || 'right' in n) && !f.nodes.some(n => n.children);
  for (const r of roots) {
    if (!by.has(r)) continue;
    if (binary) {
      // inorder x: a BST stays sorted left to right, and rotations move nodes the way the textbook draws them
      const walk = (id, d) => {
        const n = by.get(id); if (!n) return;
        if (n.left !== undefined && n.left !== null) walk(n.left, d + 1);
        pos.set(id, { x: cursor++ * DXL, y: d * DY });
        if (n.right !== undefined && n.right !== null) walk(n.right, d + 1);
      };
      walk(r, 0);
    } else {
      const walk = (id, d) => {
        const ch = kids(by.get(id));
        if (!ch.length) { pos.set(id, { x: cursor++ * DXL, y: d * DY }); return; }
        ch.forEach(c => walk(c, d + 1));
        const xs = ch.map(c => pos.get(c).x);
        pos.set(id, { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: d * DY });
      };
      walk(r, 0);
    }
    cursor += 0.6;
  }
  // f.orphans: also draw nodes built but not yet linked to a root (recursion links a child only when its call returns)
  if (f.orphans) for (const n of f.nodes) if (!pos.has(n.id) && !f.nodes.some(p => kids(p).includes(n.id))) {
    cursor += 0.4;
    const walk = (id, d) => {
      const m = by.get(id); if (!m) return;
      if (m.left !== undefined && m.left !== null) walk(m.left, d + 1);
      pos.set(id, { x: cursor++ * DXL, y: (d + 1) * DY });
      if (m.right !== undefined && m.right !== null) walk(m.right, d + 1);
    };
    walk(n.id, 0);
  }
  return { pos, by, kids, roots };
}

export function tree(f) {
  const out = [];
  const { pos, by, kids } = layout(f);
  const m = marksOf(f.mark);
  for (const [id, p] of pos) {
    for (const c of kids(by.get(id))) {
      const q = pos.get(c); if (!q) continue;
      const cls = (f.edge && f.edge[`${id}-${c}`]) || '';
      const [x1, y1, x2, y2] = trim(p.x, p.y, q.x, q.y, R, R);
      out.push({ key: `te:${id}-${c}`, type: 'line', x1, y1, x2, y2, cls: 'tedge ' + cls, layer: 'edge' });
      const el = f.elabel && f.elabel[`${id}-${c}`];
      if (el) {
        // put the label on the outer side of its edge so sibling labels never collide
        const left = q.x < p.x - 1, right = q.x > p.x + 1;
        out.push({ key: `tel:${id}-${c}`, type: 'text', x: (p.x + q.x) / 2 + (left ? -7 : right ? 7 : 10), y: (p.y + q.y) / 2 - 2,
          text: el, size: 12, anchor: left ? 'end' : 'start', cls: 'elabel ' + cls, layer: 'label' });
      }
    }
  }
  for (const [id, p] of pos) {
    const n = by.get(id), cls = m.get(String(id)) || '', label = String(n.label ?? id);
    if (label.length > 3) {
      const w = label.length * 8.2 + 20;
      out.push({ key: 'tn:' + id, type: 'rect', x: p.x - w / 2, y: p.y - 17, w, h: 34, rx: 17, cls: 'tnode ' + cls, layer: 'node' });
    } else out.push({ key: 'tn:' + id, type: 'circle', cx: p.x, cy: p.y, r: R, cls: 'tnode ' + cls, layer: 'node' });
    out.push({ key: 'tt:' + id, type: 'text', x: p.x, y: p.y, text: label, size: label.length > 3 ? 13 : 15, cls: 'tnode-t ' + cls, layer: 'label' });
    const note = f.note && f.note[id];
    if (note !== undefined && note !== null && note !== '') out.push({ key: 'tno:' + id, type: 'text', x: p.x + R + 4, y: p.y - R + 2, text: note, size: 11, anchor: 'start', cls: 'tnote ' + cls, layer: 'label' });
  }
  // pointer tags above nodes: several on one node stack upward
  const stackAt = new Map();
  for (const name in f.ptr || {}) {
    const id = f.ptr[name], p = pos.get(id); if (!p) continue;
    const k = stackAt.get(id) || 0; stackAt.set(id, k + 1);
    out.push({ key: 'tp:' + name, type: 'text', x: p.x, y: p.y - R - 14 - k * 17, text: name + ' ▾', size: 12, cls: 'ptr p-' + name, layer: 'top' });
  }
  const xs = [...pos.values()].map(p => p.x), ys = [...pos.values()].map(p => p.y);
  const minX = xs.length ? Math.min(...xs) : 0, maxX = xs.length ? Math.max(...xs) : 0, maxY = ys.length ? Math.max(...ys) : 0;
  let y = maxY + R + 50, right = maxX;
  if (f.arr) {
    const am = marksOf(f.arr.mark), W = 46;
    const x0 = (minX + maxX) / 2 - (f.arr.cells.length * (W + 4)) / 2;
    if (f.arr.label) out.push({ key: 'arrlbl', type: 'text', x: x0 - 12, y: y + W / 2, text: f.arr.label, size: 12, anchor: 'end', cls: 'row-title', layer: 'label' });
    f.arr.cells.forEach((v, i) => {
      const c = am.get(String(i)) || '';
      out.push({ key: 'ac:' + i, type: 'rect', x: x0 + i * (W + 4), y, w: W, h: W, rx: 9, cls: 'cell ' + c + (v === null || v === '' ? ' empty' : ''), layer: 'node' });
      out.push({ key: 'av:' + i, type: 'text', x: x0 + i * (W + 4) + W / 2, y: y + W / 2, text: v ?? '', size: 15, cls: 'cell-v ' + c, layer: 'label' });
      out.push({ key: 'ai:' + i, type: 'text', x: x0 + i * (W + 4) + W / 2, y: y + W + 12, text: i, size: 10, cls: 'idx', layer: 'label' });
    });
    right = Math.max(right, x0 + f.arr.cells.length * (W + 4));
    y += W + 44;
  }
  out.push(...extras(f, minX - R, y));
  if (f.stack && f.stack.length) {
    // right of everything drawn so far (tree, array row, lists/table), so the column never sits on cells
    for (const o of out) right = Math.max(right, o.type === 'rect' ? o.x + o.w : o.type === 'text' && o.anchor !== 'end' ? o.x + String(o.text).length * 7 : o.x ?? o.cx ?? -Infinity);
    const sx = right + 90, base = Math.max(maxY, 4 * 40);
    out.push({ key: 'stk:title', type: 'text', x: sx + 70, y: base + 56, text: f.stackTitle ?? 'call stack (top is running)', size: 12, cls: 'row-title', layer: 'label' });
    f.stack.forEach((s, i) => {
      out.push({ key: 'stk:' + s.id, type: 'rect', x: sx, y: base - i * 40, w: 140, h: 32, rx: 8, cls: 'chip ' + (s.cls || ''), layer: 'node', enterFrom: { y: base - i * 40 - 30 } });
      out.push({ key: 'stkt:' + s.id, type: 'text', x: sx + 70, y: base - i * 40 + 16, text: s.label, size: 13, cls: 'chip-t ' + (s.cls || ''), layer: 'label', enterFrom: { y: base - i * 40 - 14 } });
    });
  }
  return { shapes: out, view: fit(out, 40, 560, 300) };
}
