/**
 * DSA Visualized — Animation Engine
 * -----------------------------------
 * This file is the ONLY place that knows about anime.js.
 * Every problem just produces a plain array of step objects like:
 *   { "action": "compare", "indices": [2, 5] }
 *   { "action": "swap", "indices": [2, 5] }
 *   { "action": "setBounds", "left": 0, "mid": 4, "right": 8 }
 *   { "action": "discard", "range": [0, 3] }
 *   { "action": "found", "index": 4 }
 *
 * The engine renders an array of boxes and replays the steps, so any
 * array-based algorithm (binary search, sorting, sliding window, two
 * pointers) can reuse the same handlers instead of writing new
 * animation code from scratch.
 *
 * Usage (see problems/binary-search/index.html for a full example):
 *
 *   const engine = new DSAEngine(document.getElementById('stage'), array);
 *   engine.load(steps);
 *   engine.play();     // engine.pause(), engine.stepForward(), engine.stepBack(), engine.reset()
 */

class DSAEngine {
  constructor(container, array, opts = {}) {
    this.container = container;
    this.array = array;
    this.steps = [];
    this.cursor = -1; // index of the last step applied
    this.speed = opts.speed || 600; // ms per step
    this.playing = false;
    this.onStepChange = opts.onStepChange || (() => {});
    this._buildBoxes();
  }

  _buildBoxes() {
    this.container.innerHTML = '';
    this.boxes = this.array.map((val, i) => {
      const box = document.createElement('div');
      box.className = 'dsa-box';
      box.dataset.index = i;
      box.innerHTML = `<span class="dsa-val">${val}</span><span class="dsa-idx">${i}</span>`;
      this.container.appendChild(box);
      return box;
    });
  }

  load(steps) {
    this.steps = steps;
    this.cursor = -1;
    this._buildBoxes();
  }

  reset() {
    this.pause();
    this.cursor = -1;
    this._buildBoxes();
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
    // Simplest correct approach: replay from the start up to cursor-1.
    // DSA step counts are small (dozens, not thousands) so this is cheap
    // and avoids writing an "undo" for every action type.
    const target = this.cursor - 1;
    this._buildBoxes();
    this.cursor = -1;
    for (let i = 0; i <= target; i++) {
      this.cursor = i;
      await this._apply(this.steps[i], true); // instant, no animation
    }
    this.onStepChange(this.cursor, this.steps.length);
  }

  _sleep(ms) {
    return new Promise((res) => setTimeout(res, ms));
  }

  _clearMarks() {
    this.boxes.forEach((b) => {
      b.classList.remove('is-left', 'is-mid', 'is-right', 'is-compare', 'is-found');
    });
  }

  async _apply(step, instant = false) {
    const dur = instant ? 0 : 400;
    const handler = this[`_handle_${step.action}`];
    if (!handler) {
      console.warn(`No handler for action "${step.action}"`, step);
      return;
    }
    await handler.call(this, step, dur);
  }

  // ---- Action handlers: add one method per action your algorithm emits ----

  async _handle_setBounds(step, dur) {
    this._clearMarks();
    const { left, mid, right } = step;
    if (left != null) this.boxes[left]?.classList.add('is-left');
    if (mid != null) this.boxes[mid]?.classList.add('is-mid');
    if (right != null) this.boxes[right]?.classList.add('is-right');
    if (window.anime && dur) {
      anime({
        targets: [this.boxes[left], this.boxes[mid], this.boxes[right]].filter(Boolean),
        scale: [1, 1.15, 1],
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
      await anime({
        targets: a,
        translateX: dx,
        duration: dur,
        easing: 'easeInOutQuad',
      }).finished;
      await anime({
        targets: b,
        translateX: -dx,
        duration: dur,
        easing: 'easeInOutQuad',
      }).finished;
      anime.set([a, b], { translateX: 0 });
    }
    // swap underlying values + DOM order so future steps stay correct
    [this.array[i], this.array[j]] = [this.array[j], this.array[i]];
    a.querySelector('.dsa-val').textContent = this.array[i];
    b.querySelector('.dsa-val').textContent = this.array[j];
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

  // "Currently looking at this element" — used by hash-map / linear scan
  // style problems (Two Sum, sliding window, etc).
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

  // Marks an element as "stored" (e.g. added to a hash map / set).
  // Stays marked across future steps until reset.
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

  // Two (or more) indices together form the answer.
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
