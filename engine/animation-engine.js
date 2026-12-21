/**
 * animation-engine.js
 *
 * The idea: I don't want to hand-write animation code for every problem. The
 * C++ solution prints a list of "steps" (plain JSON, e.g.
 * { action: "compare", indices: [2,5] }) and this file is the only place that
 * knows how to turn those steps into motion.
 *
 * DESIGN RULE (learned the hard way)
 * ----------------------------------
 * State is applied synchronously; animation is decoration layered on top.
 * An earlier version did `await anime(...).finished` in the middle of each
 * handler, so whenever requestAnimationFrame was throttled — a background
 * tab, a slow device, reduced-motion, a headless test run — the promise never
 * resolved and the whole visualisation froze halfway through a step. Now every
 * handler sets its final DOM state first and only then animates, and every
 * await is raced against a timeout. The picture is always correct even if not
 * a single frame is ever painted.
 *
 * TWO MODES
 * ---------
 * 1. Array mode (default): hand it an array, it draws a row of boxes.
 *      { action: "compare",   indices: [2, 5] }
 *      { action: "swap",      indices: [2, 5] }
 *      { action: "setBounds", left: 0, mid: 4, right: 8 }
 *      { action: "discard",   range: [0, 3] }
 *      { action: "window",    left: 1, right: 3 }
 *      { action: "found",     index: 4 }
 *      { action: "visit",     index: 1 }
 *      { action: "insertMap", index: 1 }
 *      { action: "foundPair", indices: [0, 1] }
 *      { action: "lock",      indices: [4, 5] }
 *      { action: "setValue",  index: 2, value: 9 }
 *    Pass { variant: "bars" } to size each box by its value (sorting).
 *
 * 2. Custom mode: for structures that aren't a flat array (stacks, lists,
 *    trees, graphs, grids, DP tables) pass a render function and the engine
 *    becomes a pure step sequencer:
 *      new DSAEngine(null, [], { render, clear, narrationEl, onStepChange })
 *    render(step, cursor, instant) must be a pure function of the step —
 *    back/reset replay from the start, so never rely on deltas.
 *
 * Usage:
 *   const engine = new DSAEngine(stageEl, array, { narrationEl });
 *   engine.load(steps);
 *   engine.play();  // also pause(), stepForward(), stepBack(), reset()
 */

class DSAEngine {
  constructor(container, array, opts = {}) {
    this.container = container;
    this.initialArray = Array.isArray(array) ? array.slice() : [];
    this.array = this.initialArray.slice();
    this.steps = [];
    this.cursor = -1;
    this.speed = opts.speed || 700;
    this.playing = false;
    this.onStepChange = opts.onStepChange || (() => {});
    this.narrationEl = opts.narrationEl || null;
    this.variant = opts.variant || 'boxes';
    this.customRender = opts.render || null;
    this.customClear = opts.clear || null;
    this.boxes = [];
    this.pointerRow = null;
    this.pointers = {};
    this._build();
  }

  get custom() { return !!this.customRender; }

  /** True when motion should be skipped entirely. */
  get _motionOff() {
    return !window.anime ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  /**
   * Animate as decoration. Never let a caller hang on it: if anime is missing
   * or rAF is throttled, this still resolves. Callers must have already
   * applied their final state before calling.
   */
  _anim(props, dur) {
    if (this._motionOff || !dur) return Promise.resolve();
    const targets = props.targets;
    if (!targets || (Array.isArray(targets) && targets.length === 0)) return Promise.resolve();
    let inst;
    try { inst = anime(props); } catch (e) { return Promise.resolve(); }
    return Promise.race([
      inst.finished.catch(() => {}),
      new Promise((res) => setTimeout(res, (props.duration || dur) + 150)),
    ]);
  }

  _build() {
    if (this.custom) {
      if (this.customClear) this.customClear();
      return;
    }
    this.array = this.initialArray.slice(); // swaps mutate this.array; start clean
    this._buildBoxes();
  }

  _barHeight(val) {
    const vals = this.initialArray.map((v) => (typeof v === 'number' ? v : 0));
    const max = Math.max(1, ...vals.map(Math.abs));
    return 34 + Math.round((Math.abs(val) / max) * 92); // 34..126px
  }

  _buildBoxes() {
    if (!this.container) return;
    // Drop any pointer row from a previous build, otherwise reset/step-back
    // leaves stacks of ghost arrows frozen at stale positions.
    if (this.pointerRow && this.pointerRow.parentNode) {
      this.pointerRow.parentNode.removeChild(this.pointerRow);
    }
    this.pointerRow = null;
    this.pointers = {};
    this.container.innerHTML = '';
    const bars = this.variant === 'bars';
    this.boxes = this.array.map((val, i) => {
      const box = document.createElement('div');
      box.className = bars ? 'dsa-box dsa-bar' : 'dsa-box';
      box.dataset.index = i;
      if (bars) box.style.height = `${this._barHeight(val)}px`;
      box.innerHTML = `<span class="dsa-val">${val}</span><span class="dsa-idx">${i}</span>`;
      this.container.appendChild(box);
      return box;
    });
  }

  load(steps) {
    this.steps = Array.isArray(steps) ? steps : [];
    this.cursor = -1;
    this._build();
    if (this.narrationEl) this.narrationEl.textContent = '';
    this.onStepChange(this.cursor, this.steps.length);
  }

  reset() {
    this.pause();
    this.cursor = -1;
    this._build();
    if (this.narrationEl) this.narrationEl.textContent = '';
    this.onStepChange(this.cursor, this.steps.length);
  }

  async play() {
    if (this.playing) return;
    this.playing = true;
    while (this.playing && this.cursor < this.steps.length - 1) {
      await this.stepForward();
      await this._sleep(this.speed);
    }
    this.playing = false;
  }

  pause() { this.playing = false; }

  async stepForward() {
    if (this.cursor >= this.steps.length - 1) return;
    this.cursor++;
    this.onStepChange(this.cursor, this.steps.length);
    await this._apply(this.steps[this.cursor]);
  }

  async stepBack() {
    if (this.cursor < 0) return;
    // No per-action undo: replay from scratch to cursor-1. These problems are
    // a few dozen steps at most, and instant=true makes the replay silent.
    this.pause();
    const target = this.cursor - 1;
    this._build();
    this.cursor = -1;
    for (let i = 0; i <= target; i++) {
      this.cursor = i;
      await this._apply(this.steps[i], true);
    }
    if (this.narrationEl) {
      this.narrationEl.textContent = target >= 0 ? (this.steps[target].note || '') : '';
    }
    this.onStepChange(this.cursor, this.steps.length);
  }

  /** Jump straight to a step index (used by the scrubber). */
  async seek(index) {
    this.pause();
    const target = Math.max(-1, Math.min(index, this.steps.length - 1));
    this._build();
    this.cursor = -1;
    for (let i = 0; i <= target; i++) {
      this.cursor = i;
      await this._apply(this.steps[i], true);
    }
    if (this.narrationEl) {
      this.narrationEl.textContent = target >= 0 ? (this.steps[target].note || '') : '';
    }
    this.onStepChange(this.cursor, this.steps.length);
  }

  _sleep(ms) { return new Promise((res) => setTimeout(res, ms)); }

  _clearMarks() {
    (this.boxes || []).forEach((b) => {
      b.classList.remove('is-compare', 'is-found', 'is-current');
    });
  }

  async _apply(step, instant = false) {
    if (!step) return;
    const dur = instant ? 0 : 420;
    if (this.narrationEl) this.narrationEl.textContent = step.note || '';
    if (this.custom) {
      await this.customRender(step, this.cursor, instant);
      return;
    }
    const handler = this[`_handle_${step.action}`];
    if (!handler) {
      console.warn(`No handler for action "${step.action}"`, step);
      return;
    }
    await handler.call(this, step, dur);
  }

  // ---- pointer row (L / M / R arrows under the array) ----

  _ensurePointerRow() {
    if (this.pointerRow || !this.container) return;
    this.pointerRow = document.createElement('div');
    this.pointerRow.className = 'pointer-row';
    this.container.after(this.pointerRow);
    ['left', 'mid', 'right'].forEach((name) => {
      const el = document.createElement('div');
      el.className = `pointer-arrow pointer-${name}`;
      el.textContent = name === 'left' ? 'L' : name === 'mid' ? 'M' : 'R';
      el.style.opacity = '0';
      el.style.left = '0px'; // give anime a numeric start value, never "auto"
      this.pointerRow.appendChild(el);
      this.pointers[name] = el;
    });
  }

  /**
   * Put an arrow under a box. The arrow is absolutely positioned inside
   * .pointer-row, so its coordinates must be measured relative to that row —
   * NOT via box.offsetLeft, which is relative to the box's offsetParent
   * (<body>, since #stage is statically positioned). Mixing those two frames
   * was throwing the arrows hundreds of pixels off the array.
   */
  _movePointer(name, index, dur = 420) {
    const el = this.pointers[name];
    const box = this.boxes[index];
    if (!el || !box || !this.pointerRow) return;
    // Keep the row the same width as the array so arrows never sit outside it.
    this.pointerRow.style.width = `${this.container.offsetWidth}px`;
    const br = box.getBoundingClientRect();
    const pr = this.pointerRow.getBoundingClientRect();
    const x = Math.round(br.left - pr.left + br.width / 2 - el.offsetWidth / 2);
    el.style.opacity = '1';
    // Set `left` directly and let the CSS transition on .pointer-arrow do the
    // gliding. Handing `left` to anime as a [from, to] tween writes the FROM
    // value synchronously, so a throttled rAF leaves the arrow parked at the
    // start of its own animation — which is how they all ended up at x=0.
    el.style.left = `${x}px`;
  }

  _hidePointer(name) {
    const el = this.pointers[name];
    if (el) el.style.opacity = '0';
  }

  // ---- Action handlers ----
  // Each one applies its final state first, then animates.

  async _handle_setBounds(step, dur) {
    this._ensurePointerRow();
    const { left, mid, right } = step;
    ['left', 'mid', 'right'].forEach((k) => {
      const v = step[k];
      if (v == null) this._hidePointer(k);
      else this._movePointer(k, v, dur);
    });
    this.boxes.forEach((b, i) => {
      b.classList.toggle('is-left', i === left);
      b.classList.toggle('is-mid', i === mid);
      b.classList.toggle('is-right', i === right);
    });
    if (mid != null && this.boxes[mid]) {
      await this._anim({ targets: this.boxes[mid], scale: [1, 1.12, 1], duration: dur, easing: 'easeInOutQuad' }, dur);
    }
  }

  async _handle_discard(step, dur) {
    const [from, to] = step.range;
    const targets = [];
    for (let i = from; i <= to; i++) {
      if (this.boxes[i]) { this.boxes[i].classList.add('is-discarded'); targets.push(this.boxes[i]); }
    }
    // No opacity tween here: an inline opacity from anime outranks the
    // .is-discarded rule. The class plus the CSS transition does the fade.
    await this._anim({ targets, scale: [1, 0.94, 0.94], duration: dur, easing: 'easeOutQuad' }, dur);
  }

  async _handle_window(step, dur) {
    const { left, right } = step;
    this.boxes.forEach((b, i) => {
      b.classList.toggle('is-window', i >= left && i <= right);
      b.classList.toggle('is-window-edge', i === left || i === right);
    });
    const band = this.boxes.slice(left, right + 1);
    await this._anim({ targets: band, scale: [0.96, 1], duration: dur, easing: 'easeOutQuad' }, dur);
    if (window.anime) anime.set(band, { scale: 1 });
  }

  async _handle_compare(step, dur) {
    this._clearMarks();
    const targets = (step.indices || []).map((i) => this.boxes[i]).filter(Boolean);
    targets.forEach((b) => b.classList.add('is-compare'));
    await this._anim({ targets, translateY: [0, -12, 0], duration: dur, easing: 'easeInOutQuad' }, dur);
  }

  async _handle_swap(step, dur) {
    const [i, j] = step.indices;
    const a = this.boxes[i];
    const b = this.boxes[j];
    if (!a || !b) return;
    // Swap the model + visible text immediately, so the array is correct even
    // if the slide animation never paints.
    [this.array[i], this.array[j]] = [this.array[j], this.array[i]];
    a.querySelector('.dsa-val').textContent = this.array[i];
    b.querySelector('.dsa-val').textContent = this.array[j];
    if (this.variant === 'bars') {
      a.style.height = `${this._barHeight(this.array[i])}px`;
      b.style.height = `${this._barHeight(this.array[j])}px`;
    }
    if (this._motionOff || !dur) return;
    const dx = b.offsetLeft - a.offsetLeft;
    await Promise.all([
      this._anim({ targets: a, translateX: [-dx, 0], duration: dur, easing: 'easeInOutQuad' }, dur),
      this._anim({ targets: b, translateX: [dx, 0], duration: dur, easing: 'easeInOutQuad' }, dur),
    ]);
    if (window.anime) anime.set([a, b], { translateX: 0 });
  }

  async _handle_setValue(step, dur) {
    const box = this.boxes[step.index];
    if (!box) return;
    this.array[step.index] = step.value;
    box.querySelector('.dsa-val').textContent = step.value;
    if (this.variant === 'bars') box.style.height = `${this._barHeight(step.value)}px`;
    box.classList.add('is-current');
    await this._anim({ targets: box, scale: [1, 1.14, 1], duration: dur, easing: 'easeOutQuad' }, dur);
  }

  async _handle_found(step, dur) {
    this._clearMarks();
    const box = this.boxes[step.index];
    if (box) box.classList.add('is-found');
    await this._anim({ targets: box, scale: [1, 1.3, 1], duration: dur * 1.5, easing: 'easeOutElastic(1, .6)' }, dur * 1.5);
  }

  async _handle_lock(step, dur) {
    const idxs = step.indices || (step.index != null ? [step.index] : []);
    const targets = idxs.map((i) => this.boxes[i]).filter(Boolean);
    targets.forEach((b) => b.classList.add('is-sorted'));
    await this._anim({ targets, scale: [1, 1.12, 1], duration: dur, easing: 'easeOutQuad' }, dur);
  }

  async _handle_visit(step, dur) {
    this._clearMarks();
    const box = this.boxes[step.index];
    if (box) box.classList.add('is-current');
    await this._anim({ targets: box, translateY: [-6, 0], duration: dur, easing: 'easeOutQuad' }, dur);
  }

  async _handle_insertMap(step, dur) {
    const box = this.boxes[step.index];
    if (box) box.classList.add('is-mapped');
    await this._anim({ targets: box, scale: [1, 1.1, 1], duration: dur, easing: 'easeOutQuad' }, dur);
  }

  async _handle_foundPair(step, dur) {
    this._clearMarks();
    const targets = (step.indices || []).map((i) => this.boxes[i]).filter(Boolean);
    targets.forEach((b) => b.classList.add('is-found'));
    await this._anim({ targets, scale: [1, 1.3, 1], duration: dur * 1.5, easing: 'easeOutElastic(1, .6)' }, dur * 1.5);
  }
}

/**
 * wireControls — play / pause / step / back / reset / scrub wiring, so each
 * problem page doesn't repeat it. Also owns the progress readout: it chains
 * onto whatever onStepChange the page already set rather than replacing it.
 */
function wireControls(engine, els, onReset) {
  const { play, fwd, back, reset, progress, scrub } = els;
  const prevHook = engine.onStepChange || (() => {});
  const refresh = (cursor, total) => {
    if (progress) progress.textContent = `step ${cursor + 1} / ${total}`;
    if (scrub) { scrub.max = String(total); scrub.value = String(cursor + 1); }
    if (play) play.textContent = engine.playing ? '⏸ pause' : '▶ play';
    if (back) back.disabled = cursor < 0;
    if (fwd) fwd.disabled = cursor >= total - 1;
  };
  engine.onStepChange = (c, t) => { prevHook(c, t); refresh(c, t); };
  refresh(engine.cursor, engine.steps.length);

  if (play) play.addEventListener('click', () => {
    if (engine.playing) { engine.pause(); play.textContent = '▶ play'; }
    else {
      play.textContent = '⏸ pause';
      engine.play().then(() => { play.textContent = '▶ play'; });
    }
  });
  if (fwd) fwd.addEventListener('click', () => engine.stepForward());
  if (back) back.addEventListener('click', () => engine.stepBack());
  if (scrub) scrub.addEventListener('input', () => engine.seek(parseInt(scrub.value, 10) - 1));
  if (reset) reset.addEventListener('click', () => {
    engine.reset();
    if (play) play.textContent = '▶ play';
    if (onReset) onReset();
  });
  // Keyboard: ← → to step, space to play/pause.
  document.addEventListener('keydown', (e) => {
    if (e.target && /input|textarea/i.test(e.target.tagName)) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); engine.stepForward(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); engine.stepBack(); }
    else if (e.key === ' ') { e.preventDefault(); if (play) play.click(); }
  });
}
