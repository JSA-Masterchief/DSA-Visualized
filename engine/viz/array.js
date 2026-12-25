// array: a row of cells with gliding pointers, a sliding window bracket and optional extra rows (a prefix-sum
// row, a result row, a hash of counts). Cells are keyed by index unless items carry ids (then they move).
//
// state: { cells: [v | { id, v }], mark?: { cls: [index] }, ptr?: { name: index }, win?: [lo, hi],
//          rows?: [{ label, cells, mark, ptr }], note?: 'text over the row', lists?, table? }
import { marksOf, fit, pointers, extras } from './common.js';

const W = 54, G = 6;

function row(cells, mark, y, prefix, out, { idx = true, label } = {}) {
  const m = marksOf(mark);
  const x = i => i * (W + G);
  if (label) out.push({ key: prefix + ':label', type: 'text', x: -16, y: y + W / 2, text: label, size: 12, anchor: 'end', cls: 'row-title', layer: 'label' });
  cells.forEach((c, i) => {
    const item = c !== null && typeof c === 'object' ? c : { v: c };
    const key = item.id !== undefined ? `${prefix}:id:${item.id}` : `${prefix}:${i}`;
    const cls = (m.get(String(i)) || '') + (item.v === null || item.v === undefined || item.v === '' ? ' empty' : '');
    out.push({ key: key + ':box', type: 'rect', x: x(i), y, w: W, h: W, rx: 10, cls: 'cell ' + cls, layer: 'node' });
    out.push({ key: key + ':v', type: 'text', x: x(i) + W / 2, y: y + W / 2, text: item.v ?? '', size: String(item.v ?? '').length > 3 ? 13 : 17, cls: 'cell-v ' + cls, layer: 'label' });
    if (idx) out.push({ key: `${prefix}:i:${i}`, type: 'text', x: x(i) + W / 2, y: y - 12, text: i, size: 11, cls: 'idx', layer: 'label' });
  });
  return x;
}

export function array(f) {
  const out = [];
  const x = row(f.cells || [], f.mark, 0, 'a', out);
  if (f.win) {
    const [lo, hi] = f.win;
    if (lo <= hi) out.push({ key: 'win', type: 'rect', x: x(lo) - 5, y: -5, w: x(hi) - x(lo) + W + 10, h: W + 10, rx: 13, cls: 'win', layer: 'top' });
  }
  if (f.note) out.push({ key: 'note', type: 'text', x: ((f.cells || []).length * (W + G)) / 2 - G / 2, y: -44, text: f.note, size: 14, cls: 'note', layer: 'label' });
  out.push(...pointers(f.ptr, i => x(i) + W / 2, W + 20));
  let y = W + (f.ptr && Object.keys(f.ptr).length ? 72 : 36);
  for (const [k, r] of (f.rows || []).entries()) {
    y += 22;
    const xr = row(r.cells, r.mark, y, 'r' + k, out, { label: r.label });
    if (r.ptr) out.push(...pointers(r.ptr, i => xr(i) + W / 2, y + W + 20, { prefix: 'rp' + k }));
    y += W + (r.ptr ? 60 : 16);
  }
  out.push(...extras(f, 0, y + 20));
  return { shapes: out, view: fit(out, 40, 560, 240) };
}
