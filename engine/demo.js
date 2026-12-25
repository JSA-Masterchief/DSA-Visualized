// demo.js: the home page's live stage. Plays a few concepts back to back, forever, with their captions.
import { Scene } from './scene.js';
import { VIZ } from './viz/index.js';
import { computeFrames } from './player.js';

export async function mountDemo(root, paths) {
  const svg = root.querySelector('svg'), cap = root.querySelector('.demo-cap'), title = root.querySelector('.demo-title');
  const scene = new Scene(svg);
  const demos = [];
  for (const p of paths) {
    try {
      const c = (await import(p.src)).default;
      demos.push({ c, frames: computeFrames(c, structuredClone(c.input.value)), title: p.title });
    } catch { /* a demo that fails to load is skipped */ }
  }
  if (!demos.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let d = 0, i = 0, ctx = {};
  const step = () => {
    const demo = demos[d], f = demo.frames[i];
    const { shapes, view } = VIZ[demo.c.viz](f, ctx, demo.c.input.value);
    scene.set(shapes, view, i === 0 ? 0 : 520);
    cap.textContent = f.say || '';
    title.textContent = demo.title;
    i++;
    if (i >= demo.frames.length) { i = 0; d = (d + 1) % demos.length; setTimeout(() => { scene.clear(); ctx = {}; step(); }, 2200); return; }
    setTimeout(step, reduce ? 2400 : 900);
  };
  step();
}
