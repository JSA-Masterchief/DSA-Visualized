// player.js: runs a concept and drives the page: stage, caption, controls, code panel, variables and input.
//
// A concept module (concepts/<module>/<id>.js) exports:
//   viz      name of a visualizer in engine/viz/
//   input    { kind, value, size:[min,max], range:[lo,hi], presets:{label:value}, random(n, rnd) }
//   code     { cpp, py, js }: source with trailing labels  // @name  (or  # @name  in Python) on key lines
//   legend   [{ cls, label }] (optional, shown under the stage)
//   *run(v)  generator yielding frames: { at: 'label' | ['a','b'], say: 'caption', vars: {...}, ...state }
// The frames are computed up front, so stepping back and scrubbing are exact replays.
import { Scene } from './scene.js';
import { VIZ } from './viz/index.js';
import { parseInput, formatInput, randomFor } from './inputs.js';

const MAX_FRAMES = 4000;
const SPEEDS = [0.25, 0.5, 1, 2, 4];
const LABEL = /\s*(?:\/\/|#)\s*@([\w-]+(?:\s*,\s*[\w-]+)*)\s*$/;
const LANGS = { cpp: 'C++', py: 'Python', js: 'JavaScript' };
const KW = {
  cpp: /\b(int|long|void|bool|auto|for|while|if|else|return|const|vector|struct|class|true|false|break|continue|swap|size_t|double|string|queue|stack|priority_queue|pair|unordered_map|map|set|nullptr|new|delete|using|template|typename)\b/g,
  py: /\b(def|for|while|if|elif|else|return|in|range|len|and|or|not|True|False|None|break|continue|class|import|from|lambda|yield|is|pass|self)\b/g,
  js: /\b(function|const|let|var|for|while|if|else|return|of|in|true|false|null|undefined|break|continue|class|new|this|yield)\b/g,
};
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

function highlight(line, lang) {
  // strings and comments first (kept whole), then keywords and numbers in the remaining code
  const parts = line.split(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\/\/.*$|#.*$)/);
  return parts.map((p, i) => {
    if (i % 2) return p.startsWith('//') || (lang === 'py' && p.startsWith('#')) ? `<span class="c-cm">${esc(p)}</span>` : `<span class="c-st">${esc(p)}</span>`;
    return esc(p).replace(KW[lang], '<span class="c-kw">$1</span>').replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="c-nu">$1</span>');
  }).join('');
}

/** Split a labelled source into display lines and a label -> line-numbers map. */
export function parseCode(src) {
  const lines = src.replace(/^\n+|\s+$/g, '').split('\n');
  const map = {};
  const out = lines.map((l, i) => {
    const m = l.match(LABEL);
    if (m) {
      for (const lab of m[1].split(',').map(s => s.trim())) (map[lab] ||= []).push(i);
      return l.replace(LABEL, '');
    }
    return l;
  });
  return { lines: out, map };
}

export function computeFrames(concept, value) {
  const frames = [];
  for (const f of concept.run(structuredClone(value))) {
    frames.push(f);
    if (frames.length >= MAX_FRAMES) { frames.push({ ...f, say: 'Stopped after ' + MAX_FRAMES + ' steps: try a smaller input.' }); break; }
  }
  return frames;
}

export function mount(root, concept) {
  const $ = s => root.querySelector(s);
  const svg = $('.stage svg');
  const scene = new Scene(svg);
  const viz = VIZ[concept.viz];
  const code = {};
  for (const l in concept.code) code[l] = parseCode(concept.code[l]);
  let lang = (() => { try { return localStorage.getItem('dsa-lang') || 'cpp'; } catch { return 'cpp'; } })();
  if (!code[lang]) lang = Object.keys(code)[0];
  let value = structuredClone(concept.input.value);
  let frames = [], i = 0, timer = 0, playing = false, speed = 1, ctx = {};

  // ---------- code panel ----------
  const tabs = $('.code-tabs'), pre = $('.code-body');
  tabs.innerHTML = Object.keys(code).map(l => `<button type="button" data-l="${l}" aria-pressed="${l === lang}">${LANGS[l]}</button>`).join('');
  tabs.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    lang = b.dataset.l; try { localStorage.setItem('dsa-lang', lang); } catch {}
    tabs.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    drawCode(); markLine(frames[i]);
  };
  function drawCode() {
    pre.innerHTML = code[lang].lines.map((l, n) => `<div class="ln" data-n="${n}"><i>${n + 1}</i><span>${highlight(l, lang) || ' '}</span></div>`).join('');
  }
  function markLine(f) {
    pre.querySelectorAll('.ln.on').forEach(e => e.classList.remove('on'));
    if (!f || !f.at) return;
    const labs = Array.isArray(f.at) ? f.at : [f.at];
    let first = null;
    for (const lab of labs) for (const n of code[lang].map[lab] || []) {
      const el = pre.querySelector(`.ln[data-n="${n}"]`); if (el) { el.classList.add('on'); first ||= el; }
    }
    if (first) {
      const top = first.offsetTop - pre.clientHeight / 2 + first.clientHeight;
      pre.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  }

  // ---------- variables ----------
  const varsEl = $('.vars');
  let lastVars = {};
  function drawVars(f) {
    const v = f.vars || {};
    varsEl.innerHTML = Object.keys(v).length ? Object.entries(v).map(([k, x]) => {
      const s = Array.isArray(x) ? '[' + x.join(', ') + ']' : String(x);
      const ch = JSON.stringify(lastVars[k]) !== JSON.stringify(x) ? ' ch' : '';
      return `<div class="var${ch}"><b>${esc(k)}</b><span>${esc(s)}</span></div>`;
    }).join('') : '<p class="muted">No variables at this step.</p>';
    lastVars = v;
  }

  // ---------- stage + caption ----------
  const cap = $('.caption'), count = $('.count'), scrub = $('.scrub');
  function show(n, animate = true) {
    i = Math.max(0, Math.min(frames.length - 1, n));
    const f = frames[i];
    const { shapes, view } = viz(f, ctx, value);
    scene.set(shapes, view, animate ? tweenMs() : 0);
    cap.textContent = f.say || '';
    count.textContent = `Step ${i + 1} of ${frames.length}`;
    scrub.value = i;
    scrub.style.setProperty('--p', frames.length > 1 ? (i / (frames.length - 1) * 100) + '%' : '0%');
    markLine(f); drawVars(f);
    root.classList.toggle('done', i === frames.length - 1);
  }
  const interval = () => 1100 / speed;
  const tweenMs = () => Math.min(560, interval() * 0.72);

  // ---------- controls ----------
  const playBtn = $('.play');
  function setPlaying(p) {
    playing = p; clearTimeout(timer);
    playBtn.setAttribute('aria-label', p ? 'Pause' : 'Play');
    playBtn.classList.toggle('on', p);
    if (p) {
      if (i >= frames.length - 1) show(0, false);
      const tick = () => { if (i >= frames.length - 1) return setPlaying(false); show(i + 1); timer = setTimeout(tick, interval()); };
      timer = setTimeout(tick, interval() * 0.6);
    }
  }
  playBtn.onclick = () => setPlaying(!playing);
  $('.prev').onclick = () => { setPlaying(false); show(i - 1); };
  $('.next').onclick = () => { setPlaying(false); show(i + 1); };
  $('.first').onclick = () => { setPlaying(false); show(0); };
  $('.last').onclick = () => { setPlaying(false); show(frames.length - 1); };
  scrub.oninput = () => { setPlaying(false); show(+scrub.value, false); };
  const sp = $('.speed');
  sp.innerHTML = SPEEDS.map(s => `<option value="${s}"${s === 1 ? ' selected' : ''}>${s}×</option>`).join('');
  sp.onchange = () => { speed = +sp.value; if (playing) setPlaying(true); };
  root.addEventListener('keydown', e => {
    if (/input|textarea|select/i.test(e.target.tagName)) return;
    if (e.key === ' ') { e.preventDefault(); setPlaying(!playing); }
    if (e.key === 'ArrowRight') { setPlaying(false); show(i + 1); }
    if (e.key === 'ArrowLeft') { setPlaying(false); show(i - 1); }
  });

  // ---------- input ----------
  const inp = $('.input-text'), err = $('.input-err'), size = $('.size'), pre2 = $('.presets');
  const spec = concept.input;
  if (spec.size) { size.min = spec.size[0]; size.max = spec.size[1]; size.value = Array.isArray(value) ? value.length : spec.size[0]; }
  else size.closest('label').hidden = true;
  const presets = spec.presets || {};
  if (Object.keys(presets).length) {
    pre2.innerHTML = '<option value="">Examples…</option>' + Object.keys(presets).map(k => `<option>${esc(k)}</option>`).join('');
    pre2.onchange = () => { if (pre2.value) load(structuredClone(presets[pre2.value])); pre2.value = ''; };
  } else pre2.hidden = true;
  $('.random').onclick = () => load(randomFor(spec, +size.value || undefined));
  size.oninput = () => { $('.size-v').textContent = size.value; };
  size.onchange = () => load(randomFor(spec, +size.value));
  $('.input-form').onsubmit = e => {
    e.preventDefault();
    try { load(parseInput(spec, inp.value)); }
    catch (x) { err.textContent = x.message; err.hidden = false; }
  };

  function load(v, autoplay = true) {
    err.hidden = true;
    try { frames = computeFrames(concept, v); }
    catch (x) { err.textContent = 'That input did not work: ' + x.message; err.hidden = false; return; }
    value = v; ctx = {};
    inp.value = formatInput(spec, v);
    if (spec.size && Array.isArray(v)) { size.value = v.length; $('.size-v').textContent = v.length; }
    scrub.max = frames.length - 1;
    scene.clear();
    show(0, false);
    setPlaying(false);
    if (autoplay) setPlaying(true);
  }

  // legend
  const lg = $('.legend');
  lg.innerHTML = (concept.legend || []).map(x => `<span><i class="sw ${x.cls}"></i>${esc(x.label)}</span>`).join('');

  drawCode();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  load(value, false);
  // ?step=N (or ?step=last) opens paused on that step: handy for sharing a moment, and for visual review
  const want = new URLSearchParams(location.search).get('step');
  if (want) { show(want === 'last' ? frames.length - 1 : (parseInt(want, 10) || 1) - 1, false); return { load, show }; }
  // start playing once the stage is on screen (not while the visitor is reading something else)
  if (!reduce) new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { setPlaying(true); o.disconnect(); } }, { threshold: 0.4 }).observe(svg);
  return { load, show };
}
