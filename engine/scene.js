// scene.js: a tiny keyed SVG scene graph that tweens every numeric attribute between frames.
//
// A visualizer describes a frame as a flat list of shapes, each with a stable `key`. The scene matches keys
// to the shapes already on screen and animates them from where they are to where they should be: a bar that
// swaps slides, a tree node that rotates glides, an arrow that is re-pointed swings. New keys fade in, missing
// keys fade out. Colours change through CSS classes, so they cross-fade with a CSS transition.
//
// Shapes:  rect {x,y,w,h,rx}  circle {cx,cy,r}  text {x,y,size,text,anchor}  line {x1,y1,x2,y2}
//          arrow {x1,y1,x2,y2,bend,head}  (a line or curve with an arrowhead)   path {d} (not tweened)
// Common:  key, layer ('back'|'edge'|'node'|'label'|'top'), cls, opacity (default 1), flash (pulse once)

const NS = 'http://www.w3.org/2000/svg';
const NUM = {
  rect: ['x', 'y', 'w', 'h', 'rx', 'opacity'],
  circle: ['cx', 'cy', 'r', 'opacity'],
  text: ['x', 'y', 'size', 'opacity'],
  line: ['x1', 'y1', 'x2', 'y2', 'opacity'],
  arrow: ['x1', 'y1', 'x2', 'y2', 'bend', 'opacity'],
  path: ['opacity'],
};
const LAYERS = ['back', 'edge', 'node', 'label', 'top'];
const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;

export class Scene {
  constructor(svg) {
    this.svg = svg;
    this.items = new Map();
    this.layers = {};
    const defs = document.createElementNS(NS, 'defs');
    defs.innerHTML = '<marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
      + '<path d="M0,0 L10,5 L0,10 z" fill="context-stroke"/></marker>';
    svg.appendChild(defs);
    for (const l of LAYERS) {
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'L-' + l);
      svg.appendChild(g);
      this.layers[l] = g;
    }
    this.view = null;      // current viewBox [x, y, w, h]
    this.raf = 0;
  }

  /** Show a frame: `shapes` is the full list for this frame; `view` the viewBox; `dur` the tween length in ms. */
  set(shapes, view, dur = 400) {
    const seen = new Set();
    for (const s of shapes) {
      seen.add(s.key);
      let it = this.items.get(s.key);
      if (!it || it.type !== s.type) {
        if (it) this._remove(it, true);
        it = this._create(s);
      }
      it.to = this._numbers(s);
      it.from = { ...it.cur };
      this._apply(it, s);
      it.dying = false;
    }
    for (const it of this.items.values()) {
      if (!seen.has(it.key) && !it.dying) {
        it.dying = true;
        it.from = { ...it.cur };
        it.to = { ...it.cur, opacity: 0 };
      }
    }
    if (view) {
      this.viewFrom = this.view ? [...this.view] : view;
      this.viewTo = view;
      if (!this.view) this.view = [...view];
    }
    this._run(Math.max(0, dur));
  }

  _numbers(s) {
    const o = {};
    for (const k of NUM[s.type]) o[k] = s[k] ?? (k === 'opacity' ? 1 : k === 'bend' ? 0 : k === 'rx' ? 0 : k === 'size' ? 14 : 0);
    return o;
  }

  _create(s) {
    const tag = s.type === 'arrow' ? 'path' : s.type;
    const el = document.createElementNS(NS, tag);
    if (s.type === 'arrow') el.setAttribute('marker-end', 'url(#ah)');
    (this.layers[s.layer || 'node'] || this.layers.node).appendChild(el);
    const to = this._numbers(s);
    // enter: start where it will be, transparent (and slightly smaller for nodes)
    const cur = { ...to, opacity: 0 };
    if (s.type === 'circle') cur.r = to.r * 0.4;
    if (s.enterFrom) Object.assign(cur, s.enterFrom, { opacity: 0 });
    const it = { key: s.key, type: s.type, el, cur, from: cur, to };
    this.items.set(s.key, it);
    return it;
  }

  _apply(it, s) {
    const el = it.el;
    const cls = 'sh ' + (s.cls || '');
    if (el.getAttribute('class') !== cls) el.setAttribute('class', cls);
    if (s.type === 'text') {
      if (el.textContent !== String(s.text)) el.textContent = s.text;
      el.setAttribute('text-anchor', s.anchor || 'middle');
      el.setAttribute('dominant-baseline', 'central');
    }
    if (s.type === 'path') el.setAttribute('d', s.d);
    if (s.type === 'arrow') { it.head = s.head !== false; el.setAttribute('marker-end', it.head ? 'url(#ah)' : ''); }
    if (s.flash) { el.classList.remove('flash'); void el.getBoundingClientRect(); el.classList.add('flash'); }
    if (s.title) {
      let t = el.querySelector('title');
      if (!t) { t = document.createElementNS(NS, 'title'); el.appendChild(t); }
      t.textContent = s.title;
    }
  }

  _remove(it) { it.el.remove(); this.items.delete(it.key); }

  _run(dur) {
    cancelAnimationFrame(this.raf);
    const t0 = performance.now();
    const step = now => {
      const t = dur ? Math.min(1, (now - t0) / dur) : 1;
      const k = ease(t);
      for (const it of [...this.items.values()]) {
        for (const p in it.to) it.cur[p] = lerp(it.from[p] ?? it.to[p], it.to[p], k);
        this._draw(it);
        if (t === 1 && it.dying) this._remove(it);
      }
      if (this.viewTo) {
        this.view = this.viewTo.map((v, i) => lerp(this.viewFrom[i], v, k));
        this.svg.setAttribute('viewBox', this.view.map(v => v.toFixed(1)).join(' '));
      }
      if (t < 1) this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  }

  _draw(it) {
    const c = it.cur, el = it.el;
    el.style.opacity = c.opacity.toFixed(3);
    switch (it.type) {
      case 'rect':
        el.setAttribute('x', c.x.toFixed(2)); el.setAttribute('y', c.y.toFixed(2));
        el.setAttribute('width', Math.max(0, c.w).toFixed(2)); el.setAttribute('height', Math.max(0, c.h).toFixed(2));
        el.setAttribute('rx', c.rx.toFixed(2)); break;
      case 'circle':
        el.setAttribute('cx', c.cx.toFixed(2)); el.setAttribute('cy', c.cy.toFixed(2)); el.setAttribute('r', Math.max(0, c.r).toFixed(2)); break;
      case 'text':
        el.setAttribute('x', c.x.toFixed(2)); el.setAttribute('y', c.y.toFixed(2)); el.style.fontSize = c.size.toFixed(2) + 'px'; break;
      case 'line':
        el.setAttribute('x1', c.x1.toFixed(2)); el.setAttribute('y1', c.y1.toFixed(2));
        el.setAttribute('x2', c.x2.toFixed(2)); el.setAttribute('y2', c.y2.toFixed(2)); break;
      case 'arrow': {
        const mx = (c.x1 + c.x2) / 2, my = (c.y1 + c.y2) / 2, dx = c.x2 - c.x1, dy = c.y2 - c.y1;
        const len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
        const qx = mx + nx * c.bend, qy = my + ny * c.bend;
        el.setAttribute('d', `M${c.x1.toFixed(2)},${c.y1.toFixed(2)} Q${qx.toFixed(2)},${qy.toFixed(2)} ${c.x2.toFixed(2)},${c.y2.toFixed(2)}`);
        break;
      }
    }
  }

  clear() { for (const it of [...this.items.values()]) this._remove(it); this.view = null; }
}

/** Shorten a segment by r1 at the start and r2 at the end (so arrows stop at a node's rim). */
export function trim(x1, y1, x2, y2, r1, r2) {
  const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1;
  return [x1 + dx / d * r1, y1 + dy / d * r1, x2 - dx / d * r2, y2 - dy / d * r2];
}
