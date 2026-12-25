// node tests/run.mjs [module/id ...]
// For every concept: run the default input, each preset and 25 random inputs, and check that
//   1. the concept's own test(input, frames) passes (the algorithm's answer is right),
//   2. every frame's `at` label exists in all three languages' code,
//   3. every frame renders through its visualizer without throwing, and shapes have numeric coordinates,
//   4. frames carry a caption and the run ends (no runaway loops).
import { readFileSync, existsSync } from 'fs';
import { pathToFileURL } from 'url';
import { parseCode, computeFrames } from '../engine/player.js';
import { VIZ } from '../engine/viz/index.js';
import { randomFor, formatInput, parseInput } from '../engine/inputs.js';

const ROOT = new URL('..', import.meta.url);
const cur = JSON.parse(readFileSync(new URL('concepts/curriculum.json', ROOT), 'utf8'));
const only = process.argv.slice(2);
let fails = 0, ok = 0, missing = 0;

for (const m of cur.modules) for (const id of m.concepts) {
  const key = `${m.id}/${id}`;
  if (only.length && !only.includes(key)) continue;
  const js = new URL(`concepts/${key}.js`, ROOT), meta = new URL(`concepts/${key}.json`, ROOT);
  if (!existsSync(js) || !existsSync(meta)) { missing++; continue; }
  const errs = [];
  try {
    const M = JSON.parse(readFileSync(meta, 'utf8'));
    for (const f of ['title', 'summary', 'steps', 'complexity']) if (!M[f]) errs.push(`json: missing ${f}`);
    const c = (await import(js.href)).default;
    if (!VIZ[c.viz]) errs.push(`unknown viz ${c.viz}`);
    const langs = ['cpp', 'py', 'js'];
    const maps = {};
    for (const l of langs) { if (!c.code?.[l]) errs.push(`missing ${l} code`); else maps[l] = parseCode(c.code[l]).map; }
    const inputs = [['default', c.input.value], ...Object.entries(c.input.presets || {})];
    for (let k = 0; k < 25; k++) inputs.push(['random' + k, randomFor(c.input)]);
    for (const [name, value] of inputs) {
      let frames;
      try { frames = computeFrames(c, value); } catch (e) { errs.push(`${name}: run threw ${e.message}`); continue; }
      if (!frames.length) { errs.push(`${name}: no frames`); continue; }
      if (frames.length >= 4000) errs.push(`${name}: hit the frame limit`);
      // round-trip the input through the text box format
      try { const t = formatInput(c.input, value); parseInput(c.input, t); } catch (e) { errs.push(`${name}: input does not round-trip (${e.message})`); }
      const labs = new Set();
      frames.forEach((f, i) => {
        if (!f.say) errs.push(`${name} frame ${i}: no caption`);
        for (const a of [].concat(f.at || [])) labs.add(a);
        try {
          const { shapes, view } = VIZ[c.viz](f, {}, value);
          if (!Array.isArray(shapes) || view.some(v => !Number.isFinite(v))) errs.push(`${name} frame ${i}: bad view`);
          for (const s of shapes) for (const p of ['x', 'y', 'w', 'h', 'cx', 'cy', 'r', 'x1', 'y1', 'x2', 'y2'])
            if (p in s && !Number.isFinite(s[p])) { errs.push(`${name} frame ${i}: ${s.key}.${p} = ${s[p]}`); break; }
          const keys = new Set();
          for (const s of shapes) { if (keys.has(s.key)) { errs.push(`${name} frame ${i}: duplicate key ${s.key}`); break; } keys.add(s.key); }
        } catch (e) { errs.push(`${name} frame ${i}: viz threw ${e.message}`); }
      });
      for (const a of labs) for (const l of langs) if (maps[l] && !maps[l][a]) errs.push(`label @${a} missing in ${l}`);
      if (c.test) { const r = c.test(value, frames); if (r) errs.push(`${name}: ${r}`); }
      else errs.push('no test() to check the answer');
    }
  } catch (e) { errs.push('load failed: ' + e.message); }
  const uniq = [...new Set(errs)];
  if (uniq.length) { fails++; console.log(`FAIL ${key}\n  ` + uniq.slice(0, 12).join('\n  ')); }
  else { ok++; console.log(`ok   ${key}`); }
}
console.log(`\n${ok} passed, ${fails} failed, ${missing} not written yet`);
process.exit(fails ? 1 : 0);
