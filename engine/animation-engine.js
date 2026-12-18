/**
 * animation-engine.js
 *
 * The idea here: I don't want to hand-write animation code for every single
 * problem. So the C++ solution just prints out a list of "steps" (plain
 * JSON, stuff like { action: "compare", indices: [2,5] }) and this file is
 * the only place that actually knows how to turn those steps into motion
 * with anime.js.
 *
 * TWO MODES
 * ---------
 * 1. Array mode (default). You hand the engine an array and it draws a row
 *    of boxes. Steps then animate those boxes. Actions understood:
 *      { action: "compare", indices: [2, 5] }
 *      { action: "swap", indices: [2, 5] }
 *      { action: "setBounds", left: 0, mid: 4, right: 8 }
 *      { action: "discard", range: [0, 3] }
 *      { action: "window", left: 1, right: 3 }     // sliding window band
 *      { action: "found", index: 4 }
 *      { action: "visit", index: 1 }
 *      { action: "insertMap", index: 1 }
 *      { action: "foundPair", indices: [0, 1] }
 *    Pass { variant: "bars" } to size each box's height by its value — used
 *    by the sorting visualisers.
 *
 * 2. Custom mode. For structures that aren't a flat array (stacks, linked
 *    lists, graphs, DP tables) the box renderer doesn't fit, so you give the
 *    engine a render function instead and it becomes a pure step sequencer:
 *      new DSAEngine(stage, [], {
 *        render: (step, cursor, instant) => { ...draw this step... },
 *        clear:  () => { ...reset your DOM to the start state... },
 *        narrationEl, onStepChange,
 *      });
 *    The engine still owns play / pause / step / back / reset; your render
 *    function just has to be a pure function of the step (back and reset
 *    replay from the start with instant=true, so never rely on deltas).
 *
 * Usage:
 *   const engine = new DSAEngine(stageEl, array, { narrationEl });
 *   engine.load(steps);
 *   engine.play();  // also: pause(), stepForward(), stepBack(), reset()
 */

class DSAEngine {
  constructor(container, array, opts = {}) {
    this.container = container;
    this.array = array || [];
    this.steps = [];
    this.cursor = -1;
    this.speed = opts.speed || 700;
    this.playing = false;
    this.onStepChange = opts.onStepChange || (() => {});
    this.narrationEl = opts.narrationEl || null;
    this.variant = opts.variant || 'boxes';
    this.customRender = opts.render || null;   // custom mode if provided
    this.customClear = opts.clear || null;
    this.pointerRow = null; // built lazily, only if a problem uses setBounds
    this.pointers = {};
    this._build();
  }

  get custom() { return !!this.customRender; }

  _build() {
    if (this.custom) {
      if (this.customClear) this.customClear();
      return;
    }
    this._buildBoxes();
  }

  _barHeight(val) {
    const vals = this.array.map((v) => (typeof v === 'number' ? v : 0));
    const max = Math.max(1, ...vals.map(Math.abs));
    return 34 + Math.round((Math.abs(val) / max) * 92); // 34..126px
  }

  _buildBoxes() {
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
    this.pointerRow = null;
    this.pointers = {};
  }

  load(steps) {
    this.steps = steps;
    this.cursor = -1;
    this._build();
    if (this.narrationEl) this.narrationEl.textContent = '';
  }

  reset() {
    this.pause();
    this.cursor = -1;
    this._build();
    if (this.narrationEl) this.narrationEl.textContent = '';
    this.onStepChange(this.cursor, this.steps.length);
  }

  async play() {
    this.playing = true;
    while (this.playing && this.cursor < this.steps.length - 1) {
      await this.stepForward();
      await this._sleep(this.speed);
    }
    this.playing = false;
  }

  pause() {
    this.playing = false;
  }

  async stepForward() {
    if (this.cursor >= this.steps.length - 1) return;
    this.cursor++;
    await this._apply(this.steps[this.cursor]);
    this.onStepChange(this.cursor, this.steps.length);
  }

  async stepBack() {
    if (this.cursor < 0) return;
    // Cheating a bit here: instead of writing a real "undo" for every
    // action, I just replay everything from scratch up to cursor-1. Step
    // counts on these problems are like a dozen, so it's instant anyway.
    const target = this.cursor - 1;
    this._build();
    this.cursor = -1;
    for (let i = 0; i <= target; i++) {
      this.cursor = i;
      await this._apply(this.steps[i], true);
    }
    this.onStepChange(this.cursor, this.steps.length);
  }

  _sleep(ms) {
    return new Promise((res) => setTimeout(res, ms));
  }

  _clearMarks() {
    this.boxes.forEach((b) => {
      b.classList.remove('is-compare', 'is-found', 'is-current');
    });
  }

  async _apply(step, instant = false) {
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

  // Builds the little L / M / R arrow row under the array the first time
  // a problem uses setBounds, and moves the arrows around with anime.js
  // instead of just recoloring box borders — reads a lot more like an
  // actual pointer walking across the array.
  _ensurePointerRow() {
    if (this.pointerRow) return;
    this.pointerRow = document.createElement('div');
    this.pointerRow.className = 'pointer-row';
    this.container.after(this.pointerRow);
    ['left', 'mid', 'right'].forEach((name) => {
      const el = document.createElement('div');
      el.className = `pointer-arrow pointer-${name}`;
      el.textContent = name === 'left' ? 'L' : name === 'mid' ? 'M' : 'R';
      el.style.opacity = '0';
      this.pointerRow.appendChild(el);
      this.pointers[name] = el;
    });
  }

  _movePointer(name, index) {
    const el = this.pointers[name];
    const box = this.boxes[index];
    if (!el || !box) return;
    const x = box.offsetLeft + box.offsetWidth / 2 - 8;
    el.style.opacity = '1';
    if (window.anime) {
      anime({ targets: el, left: x, duration: 420, easing: 'easeInOutQuad' });
    } else {
      el.style.left = `${x}px`;
    }
  }

  // ---- Action handlers ----

  async _handle_setBounds(step, dur) {
    this._ensurePointerRow();
    const { left, mid, right } = step;
    if (left != null) this._movePointer('left', left);
    if (mid != null) this._movePointer('mid', mid);
    if (right != null) this._movePointer('right', right);
    if (window.anime && dur && mid != null) {
      await anime({
        targets: this.boxes[mid],
        scale: [1, 1.12, 1],
        duration: dur,
        easing: 'easeInOutQuad',
      }).finished;
    }
  }

  async _handle_discard(step, dur) {
    const [from, to] = step.range;
    for (let i = from; i <= to; i++) {
      this.boxes[i]?.classList.add('is-discarded');
    }
    if (window.anime && dur) {
      await anime({
        targets: this.boxes.slice(from, to + 1),
        opacity: [1, 0.25],
        duration: dur,
        easing: 'easeOutQuad',
      }).finished;
    }
  }

  // Highlights a contiguous band [left, right] as the current window and
  // clears any previous band. Used by sliding-window problems.
  async _handle_window(step, dur) {
    const { left, right } = step;
    this.boxes.forEach((b, i) => {
      b.classList.toggle('is-window', i >= left && i <= right);
      b.classList.toggle('is-window-edge', i === left || i === right);
    });
    if (window.anime && dur) {
      await anime({
        targets: this.boxes.slice(left, right + 1),
        translateY: [-6, 0],
        duration: dur,
        easing: 'easeOutQuad',
      }).finished;
    }
  }

  async _handle_compare(step, dur) {
    this._clearMarks();
    const targets = step.indices.map((i) => this.boxes[i]).filter(Boolean);
    targets.forEach((b) => b.classList.add('is-compare'));
    if (window.anime && dur) {
      await anime({
        targets,
        translateY: [0, -12, 0],
        duration: dur,
        easing: 'easeInOutQuad',
      }).finished;
    }
  }

  async _handle_swap(step, dur) {
    const [i, j] = step.indices;
    const a = this.boxes[i];
    const b = this.boxes[j];
    if (!a || !b) return;
    if (window.anime && dur) {
      const dx = b.offsetLeft - a.offsetLeft;
      await Promise.all([
        anime({ targets: a, translateX: dx, duration: dur, easing: 'easeInOutQuad' }).finished,
        anime({ targets: b, translateX: -dx, duration: dur, easing: 'easeInOutQuad' }).finished,
      ]);
      anime.set([a, b], { translateX: 0 });
    }
    [this.array[i], this.array[j]] = [this.array[j], this.array[i]];
    a.querySelector('.dsa-val').textContent = this.array[i];
    b.querySelector('.dsa-val').textContent = this.array[j];
    if (this.variant === 'bars') {
      a.style.height = `${this._barHeight(this.array[i])}px`;
      b.style.height = `${this._barHeight(this.array[j])}px`;
    }
  }

  async _handle_found(step, dur) {
    this._clearMarks();
    const box = this.boxes[step.index];
    box?.classList.add('is-found');
    if (window.anime && dur) {
      await anime({
        targets: box,
        scale: [1, 1.3, 1],
        duration: dur * 1.5,
        easing: 'easeOutElastic(1, .6)',
      }).finished;
    }
  }

  // Marks a run of boxes as locked/sorted and leaves them marked.
  async _handle_lock(step, dur) {
    const idxs = step.indices || (step.index != null ? [step.index] : []);
    idxs.forEach((i) => this.boxes[i]?.classList.add('is-sorted'));
    if (window.anime && dur) {
      await anime({
        targets: idxs.map((i) => this.boxes[i]).filter(Boolean),
        scale: [1, 1.12, 1],
        duration: dur,
        easing: 'easeOutQuad',
      }).finished;
    }
  }

  // "I'm looking at this element right now" — used by hash-map / linear
  // scan style problems (Two Sum, sliding window, etc).
  async _handle_visit(step, dur) {
    this._clearMarks();
    const box = this.boxes[step.index];
    box?.classList.add('is-current');
    if (window.anime && dur) {
      await anime({
        targets: box,
        translateY: [-6, 0],
        duration: dur,
        easing: 'easeOutQuad',
      }).finished;
    }
  }

  // Marks an element as stored somewhere (hash map / set). Stays marked
  // until reset, unlike the other handlers which clear old marks first.
  async _handle_insertMap(step, dur) {
    const box = this.boxes[step.index];
    box?.classList.add('is-mapped');
    if (window.anime && dur) {
      await anime({
        targets: box,
        scale: [1, 1.1, 1],
        duration: dur,
        easing: 'easeOutQuad',
      }).finished;
    }
  }

  // Two (or more) indices together make up the answer.
  async _handle_foundPair(step, dur) {
    this._clearMarks();
    const targets = step.indices.map((i) => this.boxes[i]).filter(Boolean);
    targets.forEach((b) => b.classList.add('is-found'));
    if (window.anime && dur) {
      await anime({
        targets,
        scale: [1, 1.3, 1],
        duration: dur * 1.5,
        easing: 'easeOutElastic(1, .6)',
      }).finished;
    }
  }
}

/**
 * wireControls — standard play / pause / step / back / reset wiring so each
 * problem page doesn't repeat it. Pass the engine and the button elements.
 * Optional onReset runs after the engine resets (e.g. clear a side panel).
 */
function wireControls(engine, els, onReset) {
  const { play, fwd, back, reset, progress } = els;
  const setProgress = () => {
    if (progress) progress.textContent = `step ${engine.cursor + 1} / ${engine.steps.length}`;
  };
  setProgress();
  if (play) play.addEventListener('click', () => {
    if (engine.playing) { engine.pause(); play.textContent = '▶ play'; }
    else { play.textContent = '⏸ pause'; engine.play().then(() => { play.textContent = '▶ play'; }); }
  });
  if (fwd) fwd.addEventListener('click', () => engine.stepForward());
  if (back) back.addEventListener('click', () => engine.stepBack());
  if (reset) reset.addEventListener('click', () => {
    engine.reset();
    if (play) play.textContent = '▶ play';
    if (onReset) onReset();
  });
}
