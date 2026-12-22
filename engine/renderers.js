/**
 * renderers.js — shared "custom mode" renderers for the structures that
 * aren't a flat array: linked lists, stacks/queues, binary trees, graphs,
 * tables (DP / Fenwick / segment trees), bit rows and point sets.
 *
 * WHY THIS EXISTS
 * ---------------
 * Every problem used to hand-write its own render() inline in its page. That
 * duplicated the fiddly parts (arrow directions, null terminators, SVG
 * layout) and each copy drifted — one page drew a linked list whose ∅ sat on
 * the wrong end, so the picture wasn't a valid list at all. These renderers
 * are written once, tested once, and reused.
 *
 * THE CONTRACT: FULL-STATE FRAMES
 * -------------------------------
 * A step is a complete description of the frame, never a delta. The C++
 * prints the whole structure each step (for a list: every node's `next`), so
 * the renderer only ever draws what the algorithm actually reported. That
 * makes step-back and reset exact replays, and makes it impossible for the
 * picture to drift away from the code.
 *
 * Each factory returns { render(step), clear() } to hand to DSAEngine:
 *     const r = Renderers.list(stage, data);
 *     new DSAEngine(null, [], { render: r.render, clear: r.clear, ... });
 */
const Renderers = (() => {

  function h(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  const svgEl = (tag, attrs = {}) => {
    const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  };
  /** Apply a {className: [ids]} highlight map onto a list of elements. */
  function applyMarks(elements, marks, baseClass) {
    elements.forEach((el, i) => { if (el) el.className = baseClass; });
    if (!marks) return;
    for (const cls in marks) {
      for (const i of marks[cls] || []) {
        if (elements[i]) elements[i].classList.add(cls);
      }
    }
  }
  /** Render a { label: value } side panel; values may be arrays. */
  function renderPanels(host, panels) {
    host.innerHTML = '';
    if (!panels) return;
    for (const label in panels) {
      const box = h('div', 'panel-block');
      box.appendChild(h('h3', 'side-h', label));
      const v = panels[label];
      if (Array.isArray(v)) {
        const row = h('div', 'chip-row');
        if (v.length === 0) row.appendChild(h('span', 'chip-empty', '(empty)'));
        v.forEach((item) => row.appendChild(h('span', 'chip', String(item))));
        box.appendChild(row);
      } else {
        box.appendChild(h('div', 'panel-val', String(v)));
      }
      host.appendChild(box);
    }
  }

  /* ------------------------------------------------------------------ *
   * LINKED LIST                                                         *
   * data: { vals: [...] }                                               *
   * step: { next: [...]  // next[i] = index of i's successor, -1 = null *
   *         head: int, marks: {cls:[i]}, panels: {...} }                *
   * Nodes keep their positions; only the arrows move. The ∅ terminator  *
   * is drawn next to whichever node actually points at null, on the     *
   * side that has no incoming link — so the drawing is always a list    *
   * you can read.                                                       *
   * ------------------------------------------------------------------ */
  function list(stage, data) {
    const n = data.vals.length;
    stage.innerHTML = '';
    const wrap = h('div', 'll-wrap');
    const row = h('div', 'll-row');
    // The arrow layer sits on top of the node row and is redrawn from
    // scratch every frame, so a link from node 0 to node 3, a link pointing
    // backwards, and a cycle all draw correctly. The old gap-glyph version
    // could only express "i points at its neighbour", which quietly drew a
    // different list than the algorithm was holding.
    const svg = svgEl('svg', { class: 'll-arcs' });
    wrap.append(svg, row);
    const panels = h('div', 'll-panels row');
    stage.append(wrap, panels);

    const nodes = [];
    for (let i = 0; i < n; i++) {
      const node = h('div', 'll-node', String(data.vals[i]));
      row.appendChild(node); nodes.push(node);
      if (i < n - 1) row.appendChild(h('div', 'll-gap'));
    }

    const ARC_PAD = 46;   // headroom above the row for the bowed arcs
    const BELOW = 30;     // headroom below for backward arcs

    function geom() {
      const wr = wrap.getBoundingClientRect();
      return nodes.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          left: r.left - wr.left, right: r.right - wr.left,
          midX: r.left - wr.left + r.width / 2,
          top: r.top - wr.top, bottom: r.bottom - wr.top,
          midY: r.top - wr.top + r.height / 2,
        };
      });
    }

    function arrowHead(x, y, dir) {
      const k = 5;
      const p = svgEl('path', {
        class: 'll-head',
        d: `M ${x} ${y} l ${-dir * k} ${-k} l 0 ${2 * k} z`,
      });
      return p;
    }

    function draw(step) {
      const next = (step && step.next) || data.vals.map((_, i) => (i < n - 1 ? i + 1 : -1));
      applyMarks(nodes, step && step.marks, 'll-node');
      const g = geom();
      const wr = wrap.getBoundingClientRect();
      svg.setAttribute('width', wr.width);
      svg.setAttribute('height', wr.height);
      svg.setAttribute('viewBox', `0 0 ${wr.width} ${wr.height}`);
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      if (!g.length) { renderPanels(panels, step && step.panels); return; }

      const linkCls = (step && step.linkMarks) || {};
      const classFor = (i) => {
        for (const cls in linkCls) if ((linkCls[cls] || []).includes(i)) return ' ' + cls;
        return '';
      };

      for (let i = 0; i < n; i++) {
        const j = next[i];
        const a = g[i];
        if (j == null || j < 0) {
          // Null terminator, drawn beside whichever node is actually the
          // tail — which is not always the last one on screen.
          const t = svgEl('text', { x: a.right + 9, y: a.midY + 4, class: 'll-nullmark' });
          t.textContent = '⌀';
          svg.appendChild(t);
          const l = svgEl('line', { x1: a.right + 1, y1: a.midY, x2: a.right + 6, y2: a.midY, class: 'll-arc' });
          svg.appendChild(l);
          continue;
        }
        const b = g[j];
        const cls = 'll-arc' + classFor(i);
        if (j === i + 1) {
          const y = a.midY;
          svg.appendChild(svgEl('line', { x1: a.right + 2, y1: y, x2: b.left - 7, y2: y, class: cls }));
          const hd = arrowHead(b.left - 2, y, 1); hd.setAttribute('class', 'll-head' + classFor(i));
          svg.appendChild(hd);
        } else if (j > i) {
          // forward skip: bow over the top
          const y0 = a.top, lift = Math.min(ARC_PAD - 6, 14 + (j - i) * 7);
          const d = `M ${a.midX} ${y0} C ${a.midX} ${y0 - lift}, ${b.midX} ${y0 - lift}, ${b.midX} ${b.top - 2}`;
          svg.appendChild(svgEl('path', { d, class: cls, fill: 'none' }));
          const hd = svgEl('path', { class: 'll-head' + classFor(i),
            d: `M ${b.midX} ${b.top - 1} l -5 -6 l 10 0 z` });
          svg.appendChild(hd);
        } else {
          // backwards: bow under the row
          const y0 = a.bottom, drop = Math.min(BELOW - 6, 12 + (i - j) * 5);
          const d = `M ${a.midX} ${y0} C ${a.midX} ${y0 + drop}, ${b.midX} ${y0 + drop}, ${b.midX} ${b.bottom + 2}`;
          svg.appendChild(svgEl('path', { d, class: cls + ' back', fill: 'none' }));
          const hd = svgEl('path', { class: 'll-head back' + classFor(i),
            d: `M ${b.midX} ${b.bottom + 1} l -5 6 l 10 0 z` });
          svg.appendChild(hd);
        }
      }

      // "head" label above whichever node the algorithm says is the head.
      const head = step && step.head != null ? step.head : 0;
      if (head >= 0 && g[head]) {
        const t = svgEl('text', { x: g[head].midX, y: 12, class: 'll-headlabel', 'text-anchor': 'middle' });
        t.textContent = 'head';
        svg.appendChild(t);
      }
      renderPanels(panels, step && step.panels);
    }
    return {
      render: (step) => draw(step),
      clear: () => draw(null),
    };
  }

  /* ------------------------------------------------------------------ *
   * STACK / QUEUE                                                       *
   * data: { input: [...] (optional row of chars/values) }               *
   * step: { stack: [...], queue: [...], cursor: int,                    *
   *         marks: {cls:[i]} on the input row, panels: {...} }          *
   * ------------------------------------------------------------------ */
  function stack(stage, data) {
    stage.innerHTML = '';
    const inputRow = h('div', 'char-row');
    const cells = (data.input || []).map((c) => {
      const e = h('div', 'char', String(c)); inputRow.appendChild(e); return e;
    });
    const cols = h('div', 'stack-cols');
    const stackCol = h('div', 'stack-col');
    stackCol.appendChild(h('h3', 'side-h', data.stackLabel || 'stack'));
    const stackWrap = h('div', 'stack-wrap');
    stackCol.append(stackWrap, h('div', 'stack-base', 'bottom'));
    const panels = h('div', 'll-panels');
    cols.append(stackCol, panels);
    if (data.input) stage.appendChild(inputRow);
    stage.appendChild(cols);

    function draw(step) {
      applyMarks(cells, step && step.marks, 'char');
      stackWrap.innerHTML = '';
      const items = (step && step.stack) || [];
      items.forEach((v, i) => {
        const e = h('div', 'stack-item', String(v));
        if (step && step.popping && i === items.length - 1) e.classList.add('pop');
        stackWrap.appendChild(e);
      });
      renderPanels(panels, step && step.panels);
    }
    return { render: (s) => draw(s), clear: () => draw(null) };
  }

  /* ------------------------------------------------------------------ *
   * BINARY TREE (also used for heaps, BSTs, tries, segment trees)       *
   * data: { nodes: [{id, label, parent, side}] } — positions are        *
   *        computed here from depth + in-order rank, so the C++ never   *
   *        has to know about pixels.                                    *
   * step: { marks: {cls:[id]}, edgeMarks: {cls:[childId]},              *
   *         labels: {id: "text"}, panels: {...} }                       *
   * ------------------------------------------------------------------ */
  function tree(stage, data) {
    stage.innerHTML = '';
    const nodes = data.nodes;
    const byId = new Map(nodes.map((d) => [d.id, d]));
    const kids = new Map(nodes.map((d) => [d.id, []]));
    // A forest, not just a tree: "Same Tree" and friends draw two trees in
    // one picture, so every parentless node is a root and they are laid out
    // left to right. Taking only the last one left the other tree's nodes
    // with no coordinates at all.
    const roots = [];
    for (const d of nodes) {
      if (d.parent == null || d.parent < 0) roots.push(d.id);
      else kids.get(d.parent).push(d.id);
    }
    for (const [, arr] of kids) {
      arr.sort((a, b) => (byId.get(a).side === 'L' ? -1 : 1) - (byId.get(b).side === 'L' ? -1 : 1));
    }
    // Two layouts. A binary tree (some node is explicitly a right child) uses
    // in-order placement, which is what makes left/right readable. Anything
    // else — a trie, a general n-ary tree — centres each parent over its
    // children; running in-order on those produces a diagonal cascade rather
    // than a tree.
    const isBinary = nodes.some((d) => d.side === 'R');
    const depth = new Map(), xi = new Map();
    let counter = 0, maxDepth = 0;
    const walk = (function () { return function walk(id, d) {
      if (id == null) return;
      depth.set(id, d); maxDepth = Math.max(maxDepth, d);
      const ch = kids.get(id) || [];
      if (!isBinary) {
        if (ch.length === 0) { xi.set(id, counter++); return; }
        ch.forEach((c) => walk(c, d + 1));
        const xsum = ch.reduce((acc, c) => acc + xi.get(c), 0);
        xi.set(id, xsum / ch.length);
        return;
      }
      const left = ch.filter((c) => byId.get(c).side !== 'R');
      const right = ch.filter((c) => byId.get(c).side === 'R');
      left.forEach((c) => walk(c, d + 1));
      xi.set(id, counter++);
      right.forEach((c) => walk(c, d + 1));
    }; })();
    roots.forEach((r, i) => { if (i) counter += 1; walk(r, 0); });

    const R = 20, gapX = 62, gapY = 74, pad = 34;
    const W = Math.max(320, Math.max(...[...xi.values()]) * gapX + pad * 2);
    const H = maxDepth * gapY + pad * 2;
    const svg = svgEl('svg', { class: 'tree-svg', width: W, height: H, viewBox: `0 0 ${W} ${H}` });
    const pos = (id) => ({ x: pad + (xi.get(id) || 0) * gapX, y: pad + (depth.get(id) || 0) * gapY });
    const edgeEls = new Map(), nodeEls = new Map(), textEls = new Map();
    for (const d of nodes) {
      if (d.parent == null || d.parent < 0) continue;
      const a = pos(d.parent), b = pos(d.id);
      const line = svgEl('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: 'tedge' });
      svg.appendChild(line); edgeEls.set(d.id, line);
    }
    for (const d of nodes) {
      const p = pos(d.id);
      const g = svgEl('g', { class: 'tnode' });
      g.appendChild(svgEl('circle', { cx: p.x, cy: p.y, r: R }));
      const t = svgEl('text', { x: p.x, y: p.y + 5, 'text-anchor': 'middle' });
      t.textContent = d.label;
      g.appendChild(t); svg.appendChild(g);
      nodeEls.set(d.id, g); textEls.set(d.id, t);
    }
    const holder = h('div', 'tree-holder'); holder.appendChild(svg);
    const panels = h('div', 'll-panels');
    const cols = h('div', 'graph-stage'); cols.append(holder, panels);
    stage.appendChild(cols);

    function draw(step) {
      for (const [id, g] of nodeEls) g.setAttribute('class', 'tnode');
      for (const [id, l] of edgeEls) l.setAttribute('class', 'tedge');
      for (const d of nodes) textEls.get(d.id).textContent = d.label;
      if (step) {
        for (const cls in step.marks || {}) {
          for (const id of step.marks[cls]) {
            const g = nodeEls.get(id);
            if (g) g.setAttribute('class', 'tnode ' + cls);
          }
        }
        for (const cls in step.edgeMarks || {}) {
          for (const id of step.edgeMarks[cls]) {
            const l = edgeEls.get(id);
            if (l) l.setAttribute('class', 'tedge ' + cls);
          }
        }
        for (const id in step.labels || {}) {
          const t = textEls.get(Number(id));
          if (t) t.textContent = step.labels[id];
        }
      }
      renderPanels(panels, step && step.panels);
    }
    return { render: (s) => draw(s), clear: () => draw(null) };
  }

  /* ------------------------------------------------------------------ *
   * GRAPH — free-form node positions supplied by the problem            *
   * data: { n, x:[...], y:[...], edges:[[u,v],...], labels?:[...] }     *
   * step: { marks: {cls:[node]}, edgeMarks: {cls:[edgeIndex]},          *
   *         panels: {...} }                                            *
   * ------------------------------------------------------------------ */
  function graph(stage, data) {
    stage.innerHTML = '';
    const W = data.width || 460, H = data.height || 230;
    const svg = svgEl('svg', { class: 'graph-svg', width: W, height: H, viewBox: `0 0 ${W} ${H}` });
    const edgeEls = (data.edges || []).map(([u, v]) => {
      const l = svgEl('line', { x1: data.x[u], y1: data.y[u], x2: data.x[v], y2: data.y[v], class: 'gedge' });
      svg.appendChild(l); return l;
    });
    const nodeEls = [], textEls = [];
    for (let i = 0; i < data.n; i++) {
      const g = svgEl('g', { class: 'gnode' });
      g.appendChild(svgEl('circle', { cx: data.x[i], cy: data.y[i], r: data.r || 18 }));
      const t = svgEl('text', { x: data.x[i], y: data.y[i] + 5, 'text-anchor': 'middle' });
      t.textContent = (data.labels && data.labels[i] != null) ? data.labels[i] : i;
      g.appendChild(t); svg.appendChild(g);
      nodeEls.push(g); textEls.push(t);
    }
    const holder = h('div', 'tree-holder'); holder.appendChild(svg);
    const panels = h('div', 'll-panels');
    const cols = h('div', 'graph-stage'); cols.append(holder, panels);
    stage.appendChild(cols);

    function draw(step) {
      nodeEls.forEach((g) => g.setAttribute('class', 'gnode'));
      edgeEls.forEach((l) => l.setAttribute('class', 'gedge'));
      textEls.forEach((t, i) => { t.textContent = (data.labels && data.labels[i] != null) ? data.labels[i] : i; });
      if (step) {
        for (const cls in step.marks || {}) {
          for (const i of step.marks[cls]) if (nodeEls[i]) nodeEls[i].setAttribute('class', 'gnode ' + cls);
        }
        for (const cls in step.edgeMarks || {}) {
          for (const i of step.edgeMarks[cls]) if (edgeEls[i]) edgeEls[i].setAttribute('class', 'gedge ' + cls);
        }
        for (const id in step.labels || {}) {
          const t = textEls[Number(id)]; if (t) t.textContent = step.labels[id];
        }
      }
      renderPanels(panels, step && step.panels);
    }
    return { render: (s) => draw(s), clear: () => draw(null) };
  }

  /* ------------------------------------------------------------------ *
   * TABLE — 1D or 2D grid of cells (DP tables, grids, Fenwick trees)    *
   * data: { rows, cols, rowLabels?, colLabels?, caption? }              *
   * step: { cells: [[v,...],...] or [v,...],                            *
   *         marks: {cls: [[r,c],...] or [i,...]}, panels: {...} }       *
   * ------------------------------------------------------------------ */
  function table(stage, data) {
    stage.innerHTML = '';
    const rows = data.rows || 1, cols = data.cols;
    const oneD = rows === 1;
    const grid = h('div', 'tbl');
    const cellEls = [];
    if (data.colLabels) {
      const head = h('div', 'tbl-row');
      if (data.rowLabels) head.appendChild(h('div', 'tbl-corner', ''));
      data.colLabels.forEach((l) => head.appendChild(h('div', 'tbl-head', String(l))));
      grid.appendChild(head);
    }
    for (let r = 0; r < rows; r++) {
      const tr = h('div', 'tbl-row');
      if (data.rowLabels) tr.appendChild(h('div', 'tbl-head tbl-rowhead', String(data.rowLabels[r])));
      const line = [];
      for (let c = 0; c < cols; c++) {
        const cell = h('div', 'tbl-cell');
        cell.appendChild(h('span', 'tbl-v', '·'));
        if (oneD) cell.appendChild(h('span', 'tbl-i', String(c)));
        tr.appendChild(cell); line.push(cell);
      }
      grid.appendChild(tr); cellEls.push(line);
    }
    const panels = h('div', 'll-panels');
    const cols2 = h('div', 'graph-stage');
    const holder = h('div', 'tree-holder'); holder.appendChild(grid);
    cols2.append(holder, panels);
    stage.appendChild(cols2);

    function draw(step) {
      for (const line of cellEls) for (const c of line) { c.className = 'tbl-cell'; c.querySelector('.tbl-v').textContent = '·'; }
      if (step) {
        let vals = step.cells;
        if (vals && !Array.isArray(vals[0])) vals = [vals];
        if (vals) {
          vals.forEach((line, r) => line.forEach((v, c) => {
            if (cellEls[r] && cellEls[r][c]) {
              cellEls[r][c].querySelector('.tbl-v').textContent = (v === null || v === undefined) ? '·' : String(v);
            }
          }));
        }
        for (const cls in step.marks || {}) {
          for (const m of step.marks[cls]) {
            const [r, c] = Array.isArray(m) ? m : [0, m];
            if (cellEls[r] && cellEls[r][c]) cellEls[r][c].classList.add(cls);
          }
        }
      }
      renderPanels(panels, step && step.panels);
    }
    return { render: (s) => draw(s), clear: () => draw(null) };
  }

  /* ------------------------------------------------------------------ *
   * BITS — rows of binary digits, for bit-manipulation problems         *
   * data: { width }                                                     *
   * step: { rows: [{label, bits: "1011", cls}], marks: {cls:[col]},     *
   *         panels }                                                    *
   * ------------------------------------------------------------------ */
  function bits(stage, data) {
    stage.innerHTML = '';
    const host = h('div', 'bits-host');
    const panels = h('div', 'll-panels');
    const cols = h('div', 'graph-stage');
    const holder = h('div', 'tree-holder'); holder.appendChild(host);
    cols.append(holder, panels); stage.appendChild(cols);
    function draw(step) {
      host.innerHTML = '';
      const rows = (step && step.rows) || [];
      for (const r of rows) {
        const line = h('div', 'bit-row' + (r.cls ? ' ' + r.cls : ''));
        line.appendChild(h('span', 'bit-label', r.label));
        const digits = String(r.bits).padStart(data.width || 8, '0');
        [...digits].forEach((d, i) => {
          const b = h('span', 'bit' + (d === '1' ? ' on' : ''), d);
          if (step.marks) for (const cls in step.marks) if ((step.marks[cls] || []).includes(i)) b.classList.add(cls);
          line.appendChild(b);
        });
        if (r.value != null) line.appendChild(h('span', 'bit-value', '= ' + r.value));
        host.appendChild(line);
      }
      renderPanels(panels, step && step.panels);
    }
    return { render: (s) => draw(s), clear: () => draw(null) };
  }

  /* ------------------------------------------------------------------ *
   * POINTS — 2D scatter with an optional polyline (geometry problems)   *
   * data: { pts: [[x,y],...], width, height }                           *
   * step: { hull: [i,...], marks: {cls:[i]}, panels }                   *
   * ------------------------------------------------------------------ */
  function points(stage, data) {
    stage.innerHTML = '';
    const W = data.width || 420, H = data.height || 300, pad = 26;
    const xs = data.pts.map((p) => p[0]), ys = data.pts.map((p) => p[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minY = Math.min(...ys), maxY = Math.max(...ys);
    const sx = (v) => pad + ((v - minX) / Math.max(1, maxX - minX)) * (W - pad * 2);
    const sy = (v) => H - pad - ((v - minY) / Math.max(1, maxY - minY)) * (H - pad * 2);
    const svg = svgEl('svg', { class: 'graph-svg', width: W, height: H, viewBox: `0 0 ${W} ${H}` });
    const poly = svgEl('polyline', { class: 'hull-line', points: '', fill: 'none' });
    svg.appendChild(poly);
    const dots = data.pts.map((p, i) => {
      const g = svgEl('g', { class: 'gnode pt' });
      g.appendChild(svgEl('circle', { cx: sx(p[0]), cy: sy(p[1]), r: 7 }));
      const t = svgEl('text', { x: sx(p[0]) + 12, y: sy(p[1]) - 8 });
      t.textContent = i; g.appendChild(t); svg.appendChild(g); return g;
    });
    const holder = h('div', 'tree-holder'); holder.appendChild(svg);
    const panels = h('div', 'll-panels');
    const cols = h('div', 'graph-stage'); cols.append(holder, panels); stage.appendChild(cols);
    function draw(step) {
      dots.forEach((g) => g.setAttribute('class', 'gnode pt'));
      poly.setAttribute('points', '');
      if (step) {
        if (step.hull) poly.setAttribute('points', step.hull.map((i) => `${sx(data.pts[i][0])},${sy(data.pts[i][1])}`).join(' '));
        for (const cls in step.marks || {}) {
          for (const i of step.marks[cls]) if (dots[i]) dots[i].setAttribute('class', 'gnode pt ' + cls);
        }
      }
      renderPanels(panels, step && step.panels);
    }
    return { render: (s) => draw(s), clear: () => draw(null) };
  }


  /* ------------------------------------------------------------------ *
   * INTERVALS - horizontal bars on a shared timeline                    *
   * data: { count, min, max }                                           *
   * step: { bars: [{lo, hi, row, cls, label}], marks, panels }          *
   * ------------------------------------------------------------------ */
  function intervals(stage, data) {
    stage.innerHTML = '';
    const W = data.width || 460, rowH = 26, pad = 8;
    const lo = data.min, hi = data.max;
    const sx = (v) => pad + ((v - lo) / Math.max(1, hi - lo)) * (W - pad * 2);
    const host = h('div', 'iv-host');
    const axis = h('div', 'iv-axis');
    for (let t = lo; t <= hi; t += Math.max(1, Math.round((hi - lo) / 8))) {
      const tick = h('span', 'iv-tick', String(t));
      tick.style.left = `${sx(t)}px`;
      axis.appendChild(tick);
    }
    const band = h('div', 'iv-band');
    host.append(band, axis);
    const panels = h('div', 'll-panels');
    const cols = h('div', 'graph-stage');
    const holder = h('div', 'tree-holder'); holder.appendChild(host);
    cols.append(holder, panels); stage.appendChild(cols);
    host.style.width = `${W}px`;

    function draw(step) {
      band.innerHTML = '';
      const bars = (step && step.bars) || [];
      let maxRow = 0;
      for (const b of bars) {
        const el = h('div', 'iv-bar' + (b.cls ? ' ' + b.cls : ''), b.label != null ? String(b.label) : '');
        el.style.left = `${sx(b.lo)}px`;
        el.style.width = `${Math.max(14, sx(b.hi) - sx(b.lo))}px`;
        el.style.top = `${(b.row || 0) * rowH}px`;
        band.appendChild(el);
        maxRow = Math.max(maxRow, b.row || 0);
      }
      band.style.height = `${(maxRow + 1) * rowH + 6}px`;
      renderPanels(panels, step && step.panels);
    }
    return { render: (s) => draw(s), clear: () => draw(null) };
  }

  return { list, stack, tree, graph, table, bits, points, intervals, _h: h, _panels: renderPanels };
})();
