// bars: sorting. Each bar is keyed by its item id, so when the algorithm swaps two items the bars slide past
// each other. An optional second row (aux) holds items that left the main row (merge sort's buffer).
//
// state: { bars: [{ id, v, label? } | null], aux?: [{ id, v, slot }], mark?: { cls: [ids] }, ptr?: { name: index },
//          range?: [lo, hi], split?: [index] (dividers), note?, lists?, table? }
// A null bar (or one with v === '' or hole: true) is an empty slot: a value has been lifted out of it.
// `label` replaces the index under a bar (e.g. 'O(n log n)').
import { marksOf, fit, pointers, extras } from './common.js';

const BW = 46, GAP = 10, H = 230;

export function bars(f, ctx) {
  const isHole = b => !b || b.hole || b.v === '' || b.v === null || b.v === undefined;
  const all = [...(f.bars || []), ...(f.aux || [])].filter(b => !isHole(b));
  ctx.max = Math.max(ctx.max || 1, ...all.map(b => Math.abs(+b.v) || 0));
  const m = marksOf(f.mark), out = [];
  const n = (f.bars || []).length;
  const colW = Math.max(BW + GAP, ...(f.bars || []).map(b => (b && b.label ? String(b.label).length * 7.6 + 14 : 0)));
  const x = i => i * colW + (colW - BW - GAP) / 2;
  if (f.range) {
    const [lo, hi] = f.range;
    out.push({ key: 'range', type: 'rect', x: x(lo) - 6, y: -H - 34, w: x(hi) - x(lo) + BW + 12, h: H + 58, rx: 12, cls: 'range', layer: 'back' });
  }
  for (const s of f.split || []) out.push({ key: 'split:' + s, type: 'line', x1: x(s) - GAP / 2, y1: -H - 20, x2: x(s) - GAP / 2, y2: 16, cls: 'split', layer: 'back' });
  const bar = (b, xx, base, hmax = H) => {
    const h = Math.max(6, (Math.abs(b.v) / ctx.max) * hmax), c = m.get(String(b.id)) || '';
    out.push({ key: 'b:' + b.id, type: 'rect', x: xx, y: base - h, w: BW, h, rx: 7, cls: 'bar ' + c, layer: 'node' });
    out.push({ key: 'v:' + b.id, type: 'text', x: xx + BW / 2, y: base - h - 13, text: b.v, size: 14, cls: 'bar-v ' + c, layer: 'label' });
  };
  (f.bars || []).forEach((b, i) => {
    if (isHole(b)) out.push({ key: 'hole:' + i, type: 'rect', x: x(i), y: -40, w: BW, h: 40, rx: 7, cls: 'cell empty', layer: 'back' });
    else bar(b, x(i), 0);
  });
  for (let i = 0; i < n; i++) {
    const lb = f.bars[i] && f.bars[i].label;
    out.push({ key: 'i:' + i, type: 'text', x: x(i) + BW / 2, y: 16, text: lb ?? i, size: lb ? 12 : 11, cls: lb ? 'th' : 'idx', layer: 'label' });
  }
  if (f.note) out.push({ key: 'note', type: 'text', x: (n * colW) / 2 - GAP / 2, y: -H - 56, text: f.note, size: 14, cls: 'note', layer: 'label' });
  out.push(...pointers(f.ptr, i => x(i) + BW / 2, 38));
  let below = 90;
  if (f.aux) {
    // a shorter second row right under the main one (indexes and pointers end near y 60), so the stage keeps its scale
    const HA = H * 0.5, base = 84 + HA;
    for (let i = 0; i < n; i++) out.push({ key: 'slot:' + i, type: 'rect', x: x(i), y: base - 4, w: BW, h: 4, rx: 2, cls: 'slot', layer: 'back' });
    out.push({ key: 'auxlbl', type: 'text', x: -14, y: base - 30, text: f.auxLabel || 'buffer', size: 12, anchor: 'end', cls: 'row-title', layer: 'label' });
    for (const b of f.aux) if (!isHole(b)) bar(b, x(b.slot), base, HA);
    below = base + 40;
  }
  out.push(...extras(f, 0, below));
  return { shapes: out, view: fit(out, 40, 560, 300) };
}
