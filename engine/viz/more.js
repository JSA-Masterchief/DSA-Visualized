// grid, list, stack, hash, strings, plane visualizers.
import { marksOf, fit, pointers, extras } from './common.js';
import { trim } from '../scene.js';

// ---------- grid: DP tables, matrices, boards, mazes ----------
// state: { cells: [[v]], mark?: { cls: ['r,c'] }, rowHead?: [..], colHead?: [..], arrows?: [[r1,c1,r2,c2]],
//          size?: px, note?, lists?, table? }
export function grid(f) {
  const S = f.size || (f.cells[0] && f.cells[0].length > 10 ? 40 : 50), G = 4, out = [];
  const m = marksOf(f.mark);
  const X = c => c * (S + G), Y = r => r * (S + G);
  f.cells.forEach((row, r) => row.forEach((v, c) => {
    const cls = m.get(`${r},${c}`) || '';
    const blank = v === null || v === undefined || v === '';
    out.push({ key: `g:${r},${c}`, type: 'rect', x: X(c), y: Y(r), w: S, h: S, rx: 8, cls: 'cell ' + cls + (blank ? ' empty' : ''), layer: 'node' });
    if (!blank && !/\bwall\b/.test(cls)) out.push({ key: `gv:${r},${c}`, type: 'text', x: X(c) + S / 2, y: Y(r) + S / 2, text: v, size: String(v).length > 3 ? 12 : S > 44 ? 17 : 14, cls: 'cell-v ' + cls, layer: 'label' });
  }));
  (f.colHead || []).forEach((h, c) => out.push({ key: 'ch:' + c, type: 'text', x: X(c) + S / 2, y: -16, text: h, size: 13, cls: 'th', layer: 'label' }));
  (f.rowHead || []).forEach((h, r) => out.push({ key: 'rh:' + r, type: 'text', x: -16, y: Y(r) + S / 2, text: h, size: 13, anchor: 'end', cls: 'th', layer: 'label' }));
  for (const [k, [r1, c1, r2, c2]] of (f.arrows || []).entries()) {
    const [x1, y1, x2, y2] = trim(X(c1) + S / 2, Y(r1) + S / 2, X(c2) + S / 2, Y(r2) + S / 2, S * 0.32, S * 0.36);
    out.push({ key: 'ga:' + k, type: 'arrow', x1, y1, x2, y2, cls: 'dep', layer: 'top' });
  }
  if (f.note) out.push({ key: 'note', type: 'text', x: ((f.cells[0] || []).length * (S + G)) / 2, y: -44, text: f.note, size: 14, cls: 'note', layer: 'label' });
  out.push(...extras(f, 0, f.cells.length * (S + G) + 26));
  return { shapes: out, view: fit(out, 40, 480, 280) };
}

// ---------- list: singly / doubly linked lists ----------
// state: { nodes: [{ id, v, next, prev? }], head, ptr?: { name: id }, mark?: { cls: [ids] }, slots?: { id: index },
//          lists?, table? }
export function list(f, ctx) {
  const NW = 70, NH = 46, GAP = 54, out = [];
  const by = new Map(f.nodes.map(n => [n.id, n]));
  ctx.slots ||= {};
  if (f.slots) Object.assign(ctx.slots, f.slots);
  else {
    // keep each node's slot once given, so a reversal flips arrows instead of shuffling boxes
    const order = [], seen = new Set();
    for (let id = f.head; id !== null && id !== undefined && by.has(id) && !seen.has(id); id = by.get(id).next) { seen.add(id); order.push(id); }
    if (!Object.keys(ctx.slots).length) order.forEach((id, i) => { ctx.slots[id] = i; });
    let free = Math.max(-1, ...Object.values(ctx.slots)) + 1;
    for (const n of f.nodes) if (ctx.slots[n.id] === undefined) ctx.slots[n.id] = free++;
  }
  const X = id => ctx.slots[id] * (NW + GAP);
  const m = marksOf(f.mark);
  for (const n of f.nodes) {
    const x = X(n.id), cls = m.get(String(n.id)) || '';
    out.push({ key: 'ln:' + n.id, type: 'rect', x, y: 0, w: NW, h: NH, rx: 10, cls: 'lnode ' + cls, layer: 'node' });
    out.push({ key: 'lnp:' + n.id, type: 'line', x1: x + NW - 20, y1: 6, x2: x + NW - 20, y2: NH - 6, cls: 'lsep ' + cls, layer: 'label' });
    out.push({ key: 'lv:' + n.id, type: 'text', x: x + (NW - 20) / 2, y: NH / 2, text: n.v, size: 16, cls: 'cell-v ' + cls, layer: 'label' });
    if (n.next !== null && n.next !== undefined && by.has(n.next)) {
      const tx = X(n.next), fwd = tx > x;
      const adj = Math.abs(ctx.slots[n.next] - ctx.slots[n.id]) === 1;
      const x1 = x + NW - 10, y1 = NH / 2;
      const x2 = fwd ? tx : tx + NW, y2 = adj ? NH / 2 : fwd ? NH / 2 : NH;
      out.push({ key: 'la:' + n.id, type: 'arrow', x1, y1: adj || fwd ? y1 : NH, x2, y2, bend: adj ? (fwd ? 0 : -26) : fwd ? -40 : 46, cls: 'larrow ' + (m.get('e:' + n.id) || ''), layer: 'edge' });
    } else {
      out.push({ key: 'la:' + n.id, type: 'arrow', x1: x + NW - 10, y1: NH / 2, x2: x + NW - 10, y2: NH + 26, cls: 'larrow nil', layer: 'edge' });
      out.push({ key: 'lnil:' + n.id, type: 'text', x: x + NW - 10, y: NH + 38, text: 'null', size: 11, cls: 'idx', layer: 'label' });
    }
    if (n.prev !== null && n.prev !== undefined && by.has(n.prev)) {
      const px = X(n.prev);
      out.push({ key: 'lpa:' + n.id, type: 'arrow', x1: x + 6, y1: 8, x2: px + NW - 6, y2: 8, bend: 22, cls: 'larrow prev', layer: 'edge' });
    }
  }
  if (f.head !== null && f.head !== undefined && by.has(f.head)) {
    out.push({ key: 'head', type: 'text', x: X(f.head) + (NW - 20) / 2, y: -40, text: 'head', size: 12, cls: 'ptr p-head', layer: 'label' });
    out.push({ key: 'headc', type: 'text', x: X(f.head) + (NW - 20) / 2, y: -26, text: '▼', size: 10, cls: 'ptr-caret p-head', layer: 'label' });
  }
  const ptrs = {};
  for (const k in f.ptr || {}) if (f.ptr[k] !== null && f.ptr[k] !== undefined && by.has(f.ptr[k])) ptrs[k] = f.ptr[k];
  out.push(...pointers(ptrs, id => X(id) + (NW - 20) / 2, NH + 58));
  out.push(...extras(f, 0, NH + 120 + Object.keys(ptrs).length * 6));
  return { shapes: out, view: fit(out, 40, 560, 240) };
}

// ---------- stack / queue / deque ----------
// state: { kind: 'stack'|'queue'|'deque', items: [{ id, v }], mark?: { cls: [ids] }, tokens?: [..],
//          tmark?: { cls: [index] }, ptr?: { name: index } (on tokens), lists?, table? }
export function stack(f) {
  const out = [], m = marksOf(f.mark), W = 92, H = 40, kind = f.kind || 'stack';
  let y0 = 0;
  if (f.tokens) {
    const TW = 40, tm = marksOf(f.tmark);
    f.tokens.forEach((t, i) => {
      const c = tm.get(String(i)) || '';
      out.push({ key: 'tok:' + i, type: 'rect', x: i * (TW + 4), y: 0, w: TW, h: TW, rx: 8, cls: 'cell ' + c, layer: 'node' });
      out.push({ key: 'tokv:' + i, type: 'text', x: i * (TW + 4) + TW / 2, y: TW / 2, text: t, size: 16, cls: 'cell-v ' + c, layer: 'label' });
    });
    out.push(...pointers(f.ptr, i => i * (TW + 4) + TW / 2, TW + 18));
    y0 = TW + 80;
  }
  if (kind === 'stack') {
    const n = Math.max(f.items.length, 4), base = y0 + n * (H + 6) + 10;
    out.push({ key: 'well', type: 'rect', x: -10, y: y0 - 6, w: W + 20, h: n * (H + 6) + 22, rx: 12, cls: 'well', layer: 'back' });
    f.items.forEach((it, i) => {
      const c = m.get(String(it.id)) || '', y = base - (i + 1) * (H + 6);
      out.push({ key: 's:' + it.id, type: 'rect', x: 0, y, w: W, h: H, rx: 9, cls: 'sitem ' + c, layer: 'node', enterFrom: { y: y - 60 } });
      out.push({ key: 'st:' + it.id, type: 'text', x: W / 2, y: y + H / 2, text: it.v, size: 15, cls: 'cell-v ' + c, layer: 'label', enterFrom: { y: y + H / 2 - 60 } });
    });
    if (f.items.length) {
      const ty = base - f.items.length * (H + 6) + H / 2;
      out.push({ key: 'top', type: 'text', x: W + 34, y: ty, text: '◀ top', size: 12, anchor: 'start', cls: 'ptr p-top', layer: 'label' });
    }
    out.push(...extras(f, W + 120, y0));
  } else {
    const n = Math.max(f.items.length, 5);
    out.push({ key: 'well', type: 'rect', x: -8, y: y0 - 8, w: n * (W + 6) + 10, h: H + 16, rx: 12, cls: 'well', layer: 'back' });
    f.items.forEach((it, i) => {
      const c = m.get(String(it.id)) || '', x = i * (W + 6);
      out.push({ key: 's:' + it.id, type: 'rect', x, y: y0, w: W, h: H, rx: 9, cls: 'sitem ' + c, layer: 'node', enterFrom: { x: x + 60 } });
      out.push({ key: 'st:' + it.id, type: 'text', x: x + W / 2, y: y0 + H / 2, text: it.v, size: 15, cls: 'cell-v ' + c, layer: 'label', enterFrom: { x: x + W / 2 + 60 } });
    });
    if (f.items.length) {
      out.push({ key: 'front', type: 'text', x: W / 2, y: y0 + H + 22, text: 'front', size: 12, cls: 'ptr p-front', layer: 'label' });
      out.push({ key: 'back', type: 'text', x: (f.items.length - 1) * (W + 6) + W / 2, y: y0 + H + (f.items.length === 1 ? 40 : 22), text: 'back', size: 12, cls: 'ptr p-back', layer: 'label' });
    }
    out.push(...extras(f, 0, y0 + H + 70));
  }
  return { shapes: out, view: fit(out, 40, 520, 260) };
}

// ---------- hash table ----------
// state: { buckets?: [[{ id, k }]], slots?: [{ id, k } | null], mark?: { cls: [ids | 's<slot>'] }, probe?: [slot],
//          note?, lists?, table? }
export function hash(f) {
  const out = [], m = marksOf(f.mark), S = 46, G = 6;
  const n = (f.buckets || f.slots).length;
  for (let i = 0; i < n; i++) {
    const y = i * (S + G), c = m.get('s' + i) || '';
    out.push({ key: 'hb:' + i, type: 'rect', x: 0, y, w: S, h: S, rx: 9, cls: 'bucket ' + c, layer: 'node' });
    out.push({ key: 'hi:' + i, type: 'text', x: -14, y: y + S / 2, text: i, size: 12, anchor: 'end', cls: 'idx', layer: 'label' });
    if (f.slots) {
      const it = f.slots[i];
      if (it) out.push({ key: 'hk:' + it.id, type: 'text', x: S / 2, y: y + S / 2, text: it.k, size: 15, cls: 'cell-v ' + (m.get(String(it.id)) || c), layer: 'label' });
      if (it && it.tomb) out.push({ key: 'ht:' + i, type: 'text', x: S / 2, y: y + S / 2, text: '†', size: 15, cls: 'muted-t', layer: 'label' });
    } else {
      f.buckets[i].forEach((it, j) => {
        const x = S + 34 + j * (S + 30), cc = m.get(String(it.id)) || '';
        out.push({ key: 'hn:' + it.id, type: 'rect', x, y, w: S + 8, h: S, rx: 9, cls: 'lnode ' + cc, layer: 'node', enterFrom: { x: x + 40 } });
        out.push({ key: 'hk:' + it.id, type: 'text', x: x + (S + 8) / 2, y: y + S / 2, text: it.k, size: 15, cls: 'cell-v ' + cc, layer: 'label', enterFrom: { x: x + 40 + (S + 8) / 2 } });
        const fromX = j === 0 ? S : S + 34 + (j - 1) * (S + 30) + S + 8;
        out.push({ key: 'hl:' + it.id, type: 'arrow', x1: fromX + 2, y1: y + S / 2, x2: x - 2, y2: y + S / 2, cls: 'larrow', layer: 'edge' });
      });
    }
  }
  for (const [k, s] of (f.probe || []).entries()) {
    if (k === 0) continue;
    const a = f.probe[k - 1], y1 = a * (S + G) + S / 2, y2 = s * (S + G) + S / 2;
    out.push({ key: 'pr:' + k, type: 'arrow', x1: S + 8, y1, x2: S + 8, y2, bend: -28 - Math.abs(s - a) * 6, cls: 'probe', layer: 'top' });
  }
  if (f.note) out.push({ key: 'note', type: 'text', x: 0, y: -34, text: f.note, size: 14, anchor: 'start', cls: 'note', layer: 'label' });
  out.push(...extras(f, S + 220, 0));
  return { shapes: out, view: fit(out, 40, 520, 300) };
}

// ---------- strings: a pattern sliding under a text ----------
// state: { text, pat?, shift?, tmark?: { cls: [i] }, pmark?: { cls: [j] }, ptr?: { name: i }, pptr?: { name: j },
//          arr?: { label, vals, mark }, note?, lists?, table? }
export function strings(f) {
  const out = [], C = 40, G = 4, X = i => i * (C + G);
  const tm = marksOf(f.tmark), pm = marksOf(f.pmark);
  [...f.text].forEach((ch, i) => {
    const c = tm.get(String(i)) || '';
    out.push({ key: 'tc:' + i, type: 'rect', x: X(i), y: 0, w: C, h: C, rx: 8, cls: 'cell ' + c, layer: 'node' });
    out.push({ key: 'tv:' + i, type: 'text', x: X(i) + C / 2, y: C / 2, text: ch, size: 17, cls: 'cell-v ' + c, layer: 'label' });
    out.push({ key: 'ti:' + i, type: 'text', x: X(i) + C / 2, y: -12, text: i, size: 10, cls: 'idx', layer: 'label' });
  });
  out.push(...pointers(f.ptr, i => X(i) + C / 2, -46, { up: true, prefix: 'tp' }));
  let y = C + 18;
  if (f.pat) {
    const sh = f.shift || 0;
    [...f.pat].forEach((ch, j) => {
      const c = pm.get(String(j)) || '';
      out.push({ key: 'pc:' + j, type: 'rect', x: X(sh + j), y, w: C, h: C, rx: 8, cls: 'cell pat ' + c, layer: 'node' });
      out.push({ key: 'pv:' + j, type: 'text', x: X(sh + j) + C / 2, y: y + C / 2, text: ch, size: 17, cls: 'cell-v ' + c, layer: 'label' });
    });
    out.push(...pointers(f.pptr, j => X(sh + j) + C / 2, y + C + 18, { prefix: 'pp' }));
    y += C + 70;
  }
  if (f.arr) {
    const am = marksOf(f.arr.mark);
    out.push({ key: 'arrl', type: 'text', x: -14, y: y + C / 2, text: f.arr.label, size: 12, anchor: 'end', cls: 'row-title', layer: 'label' });
    f.arr.vals.forEach((v, i) => {
      const c = am.get(String(i)) || '';
      out.push({ key: 'ar:' + i, type: 'rect', x: X(i), y, w: C, h: C, rx: 8, cls: 'cell ' + c + (v === null || v === '' ? ' empty' : ''), layer: 'node' });
      out.push({ key: 'arv:' + i, type: 'text', x: X(i) + C / 2, y: y + C / 2, text: v ?? '', size: 15, cls: 'cell-v ' + c, layer: 'label' });
    });
    y += C + 30;
  }
  if (f.note) out.push({ key: 'note', type: 'text', x: X(f.text.length) / 2, y: -82, text: f.note, size: 14, cls: 'note', layer: 'label' });
  out.push(...extras(f, 0, y + 10));
  return { shapes: out, view: fit(out, 40, 520, 240) };
}

// ---------- plane: points, segments, polygons (geometry) ----------
// state: { points: [{ id, x, y, label? }], mark?: { cls: [ids] }, segs?: [{ key, a: [x,y], b: [x,y], cls }],
//          sweep?: x, lists?, table? }   (coordinates in data units; y grows upward)
export function plane(f, ctx, value) {
  const out = [], m = marksOf(f.mark);
  if (!ctx.sc) {
    const pts = f.points;
    const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
    const w = Math.max(1, Math.max(...xs) - Math.min(...xs)), h = Math.max(1, Math.max(...ys) - Math.min(...ys));
    ctx.sc = 420 / Math.max(w, h); ctx.x0 = Math.min(...xs); ctx.y0 = Math.max(...ys);
  }
  const P = (x, y) => [(x - ctx.x0) * ctx.sc, (ctx.y0 - y) * ctx.sc];
  for (const s of f.segs || []) {
    const [x1, y1] = P(...s.a), [x2, y2] = P(...s.b);
    out.push({ key: 'sg:' + s.key, type: 'line', x1, y1, x2, y2, cls: 'seg ' + (s.cls || ''), layer: 'edge' });
  }
  if (f.sweep !== undefined) {
    const [sx] = P(f.sweep, 0);
    out.push({ key: 'sweep', type: 'line', x1: sx, y1: -20, x2: sx, y2: 440, cls: 'sweep', layer: 'back' });
  }
  for (const p of f.points) {
    const [x, y] = P(p.x, p.y), c = m.get(String(p.id)) || '';
    out.push({ key: 'pt:' + p.id, type: 'circle', cx: x, cy: y, r: 9, cls: 'pt ' + c, layer: 'node' });
    out.push({ key: 'ptl:' + p.id, type: 'text', x: x + 15, y: y - 13, text: p.label ?? p.id, size: 12, anchor: 'start', cls: 'ptl ' + c, layer: 'label' });
  }
  out.push(...extras(f, 0, 470));
  return { shapes: out, view: fit(out, 40, 520, 360) };
}
