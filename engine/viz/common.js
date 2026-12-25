// Shared drawing helpers for the visualizers. Every helper returns scene shapes with stable keys.

/** Turn { cls: [keys] } into key -> "cls cls2" (later classes win ties by both being present). */
export function marksOf(mark) {
  const m = new Map();
  for (const cls in mark || {}) for (const k of mark[cls] || []) m.set(String(k), ((m.get(String(k)) || '') + ' ' + cls).trim());
  return m;
}

/** Bounding box of shapes (approximate for text), padded, as a viewBox. Keeps a minimum size so tiny inputs aren't blown up. */
export function fit(shapes, pad = 36, minW = 520, minH = 260) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const add = (x, y) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); };
  for (const s of shapes) {
    if (s.opacity === 0) continue;
    if (s.type === 'rect') { add(s.x, s.y); add(s.x + s.w, s.y + s.h); }
    else if (s.type === 'circle') { add(s.cx - s.r, s.cy - s.r); add(s.cx + s.r, s.cy + s.r); }
    else if (s.type === 'text') {
      const w = String(s.text).length * (s.size || 14) * 0.62;      // full width of the text
      const x0t = s.anchor === 'end' ? s.x - w : s.anchor === 'start' ? s.x : s.x - w / 2;
      add(x0t, s.y - 9); add(x0t + w, s.y + 9);
    }
    else if (s.type === 'line' || s.type === 'arrow') { add(s.x1, s.y1); add(s.x2, s.y2); }
  }
  if (x0 === Infinity) return [0, 0, minW, minH];
  let w = x1 - x0 + pad * 2, h = y1 - y0 + pad * 2, x = x0 - pad, y = y0 - pad;
  if (w < minW) { x -= (minW - w) / 2; w = minW; }
  if (h < minH) { y -= (minH - h) / 2; h = minH; }
  return [x, y, w, h];
}

/**
 * Pointer tags under (or over) positions: ptr = { name: index }, xOf(index) -> x. Several pointers on one index
 * stack, so `lo` and `mid` never overlap. Keys are the pointer names, so a moving pointer glides.
 */
export function pointers(ptr, xOf, y, { up = false, prefix = 'ptr' } = {}) {
  const out = [], used = new Map();
  for (const name in ptr || {}) {
    const idx = ptr[name];
    if (idx == null || idx === false) continue;
    const n = used.get(idx) || 0; used.set(idx, n + 1);
    const x = xOf(idx), dy = (up ? -1 : 1) * (n * 22);
    const yy = y + dy;
    out.push({ key: `${prefix}:${name}:caret`, type: 'text', x, y: up ? yy + 12 : yy - 2, text: up ? '▼' : '▲', size: 11, cls: 'ptr-caret p-' + name, layer: 'label' });
    out.push({ key: `${prefix}:${name}`, type: 'text', x, y: up ? yy - 4 : yy + 14, text: name, size: 13, cls: 'ptr p-' + name, layer: 'label' });
  }
  return out;
}

/** A labelled row of chips (a queue, a visited order, a result list). items: [{ id, label, cls }]. */
export function chips(title, items, x, y, prefix) {
  const out = [{ key: `${prefix}:title`, type: 'text', x, y, text: title, size: 12, anchor: 'start', cls: 'row-title', layer: 'label' }];
  let cx = x;
  const top = y + 16;
  if (!items.length) out.push({ key: `${prefix}:empty`, type: 'text', x: cx, y: top + 15, text: 'empty', size: 12, anchor: 'start', cls: 'muted-t', layer: 'label' });
  for (const it of items) {
    const label = String(it.label ?? it.id), w = Math.max(32, label.length * 8.5 + 18);
    out.push({ key: `${prefix}:c:${it.id}`, type: 'rect', x: cx, y: top, w, h: 30, rx: 8, cls: 'chip ' + (it.cls || ''), layer: 'node' });
    out.push({ key: `${prefix}:t:${it.id}`, type: 'text', x: cx + w / 2, y: top + 15, text: label, size: 13, cls: 'chip-t ' + (it.cls || ''), layer: 'label' });
    cx += w + 8;
  }
  return out;
}

/** A small table: cols [{ id, label }], rows [{ id, label, cells: { colId: value }, cls: { colId: cls } }]. */
export function table(t, x, y, prefix) {
  const out = [], cw = Math.max(46, ...t.cols.map(c => String(c.label).length * 8 + 20)), lw = 70, rh = 30;
  t.cols.forEach((c, j) => out.push({ key: `${prefix}:h:${c.id}`, type: 'text', x: x + lw + j * cw + cw / 2, y: y + rh / 2, text: c.label, size: 12, cls: 'th', layer: 'label' }));
  t.rows.forEach((r, i) => {
    const yy = y + rh * (i + 1);
    out.push({ key: `${prefix}:r:${r.id}`, type: 'text', x: x + lw - 10, y: yy + rh / 2, text: r.label, size: 12, anchor: 'end', cls: 'th', layer: 'label' });
    t.cols.forEach((c, j) => {
      const v = r.cells[c.id], cls = (r.cls && r.cls[c.id]) || '';
      out.push({ key: `${prefix}:b:${r.id}:${c.id}`, type: 'rect', x: x + lw + j * cw + 2, y: yy + 2, w: cw - 4, h: rh - 4, rx: 6, cls: 'tcell ' + cls, layer: 'node' });
      out.push({ key: `${prefix}:v:${r.id}:${c.id}`, type: 'text', x: x + lw + j * cw + cw / 2, y: yy + rh / 2, text: v === undefined ? '' : v, size: 13, cls: 'tval ' + cls, layer: 'label' });
    });
  });
  return out;
}

/** Extra rows under any visualizer: state.lists (chip rows) and state.table. Returns shapes, starting at y. */
export function extras(state, x, y) {
  const out = [];
  let yy = y;
  for (const [k, l] of (state.lists || []).entries()) { out.push(...chips(l.title, l.items, x, yy, 'list' + k)); yy += 62; }
  if (state.table) { out.push(...table(state.table, x, yy, 'tbl')); yy += 30 * (state.table.rows.length + 1) + 12; }
  return out;
}
