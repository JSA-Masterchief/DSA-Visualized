// Binary search on the answer: Koko must eat every pile within h hours, eating at most k bananas an hour. Faster
// speeds never make it slower, so "can she finish at speed k?" is false for slow speeds and true from some speed
// on. Binary search finds that first true speed, and each guess is checked by adding up the hours it would take.
const perPile = (piles, k) => piles.map(p => Math.ceil(p / k));

function parse(text) {
  const [l, r] = text.split('|');
  if (r === undefined) throw new Error('Write the pile sizes, then | and the hours: 3, 6, 7, 11 | 8');
  const piles = l.split(/[\s,]+/).filter(Boolean).map(Number);
  if (!piles.length || piles.some(p => !Number.isInteger(p) || p < 1)) throw new Error('Pile sizes are whole numbers of 1 or more.');
  if (piles.length > 12) throw new Error('Use 12 piles or fewer.');
  const h = Number(r.trim());
  if (!Number.isInteger(h)) throw new Error('Write the hours as a whole number after the |.');
  if (h < piles.length) throw new Error(`Koko needs at least one hour per pile, so use ${piles.length} hours or more.`);
  return { piles, h };
}

export default {
  viz: 'array',
  input: {
    kind: 'search',
    value: { piles: [3, 6, 7, 11], h: 8 },
    size: [1, 8], range: [1, 20],
    parse,
    format: v => v.piles.join(', ') + ' | ' + v.h,
    random: (n, rnd) => {
      const piles = Array.from({ length: Math.max(1, n) }, () => rnd(1, 20));
      return { piles, h: piles.length + rnd(0, 8) };
    },
    presets: {
      'Classic (Koko)': { piles: [3, 6, 7, 11], h: 8 },
      'Hours = piles: she must eat at the top speed': { piles: [3, 6, 7, 11], h: 4 },
      'Plenty of time: the slowest speed works': { piles: [3, 6, 7, 11], h: 40 },
    },
  },
  legend: [{ cls: 'cmp', label: 'the guess being checked' }, { cls: 'dim', label: 'ruled out' }, { cls: 'done', label: 'smallest speed that works' }],
  code: {
    cpp: `
bool canEat(const vector<int>& piles, int h, int k) {
  long long hours = 0;
  for (int p : piles) hours += (p + k - 1) / k;     // @hours
  return hours <= h;                                // @check
}
int minSpeed(const vector<int>& piles, int h) {
  int lo = 1, hi = *max_element(piles.begin(), piles.end());   // @range
  while (lo < hi) {                                 // @loop
    int mid = lo + (hi - lo) / 2;                   // @mid
    if (canEat(piles, h, mid)) hi = mid;            // @fits
    else lo = mid + 1;                              // @tooslow
  }
  return lo;                                        // @answer
}`,
    py: `
def can_eat(piles, h, k):
    hours = sum((p + k - 1) // k for p in piles)    # @hours
    return hours <= h                               # @check

def min_speed(piles, h):
    lo, hi = 1, max(piles)                          # @range
    while lo < hi:                                  # @loop
        mid = (lo + hi) // 2                        # @mid
        if can_eat(piles, h, mid):
            hi = mid                                # @fits
        else:
            lo = mid + 1                            # @tooslow
    return lo                                       # @answer`,
    js: `
function canEat(piles, h, k) {
  let hours = 0;
  for (const p of piles) hours += Math.ceil(p / k); // @hours
  return hours <= h;                                // @check
}
function minSpeed(piles, h) {
  let lo = 1, hi = Math.max(...piles);              // @range
  while (lo < hi) {                                 // @loop
    const mid = lo + ((hi - lo) >> 1);              // @mid
    if (canEat(piles, h, mid)) hi = mid;            // @fits
    else lo = mid + 1;                              // @tooslow
  }
  return lo;                                        // @answer
}`,
  },
  *run({ piles, h }) {
    const top = Math.max(...piles);
    let lo = 1, hi = top, guesses = 0;
    const f = (at, say, { mark = {}, rows, result, mid } = {}) => ({
      at, say,
      cells: Array.from({ length: top }, (_, i) => i + 1),
      mark: { dim: Array.from({ length: top }, (_, i) => i).filter(i => i + 1 < lo || i + 1 > hi), ...mark },
      ptr: { lo, hi, ...(mid === undefined ? {} : { mid }) },
      note: `${h} hours to finish`,
      rows: rows || [{ label: 'pile sizes', cells: piles }],
      vars: { lo, hi, guesses, ...(mid === undefined ? {} : { guess: mid }), ...(result === undefined ? {} : { speed: result }) },
    });
    yield f('range', `Speeds to consider: from ${lo} up to the biggest pile, ${top}. The answer is somewhere in that range.`);
    while (lo < hi) {
      const mid = lo + ((hi - lo) >> 1);
      guesses++;
      yield f('mid', `Try speed ${mid}, halfway between ${lo} and ${hi}.`, { mark: { cmp: [mid - 1] }, mid });
      const hrs = perPile(piles, mid), total = hrs.reduce((s, x) => s + x, 0);
      const rows = [{ label: 'pile sizes', cells: piles }, { label: `hours at ${mid}`, cells: hrs }];
      yield f('hours', `At speed ${mid}: ${hrs.join(' + ')} = ${total} hours.`, { mid, rows });
      if (total <= h) {
        yield f('check', `${total} ≤ ${h}: speed ${mid} works. A slower speed might too, so keep it and search lower.`, { mid, rows, mark: { cmp: [mid - 1] } });
        hi = mid;
        yield f('fits', `Set hi to ${hi}. The answer is at most ${hi}.`, { mid, rows: undefined });
      } else {
        yield f('check', `${total} > ${h}: speed ${mid} is too slow. Koko must go faster.`, { mid, rows, mark: { cmp: [mid - 1] } });
        lo = mid + 1;
        yield f('tooslow', `Set lo to ${lo}. The answer is at least ${lo}.`, { rows: undefined });
      }
    }
    yield f('answer', `lo = hi = ${lo}: the smallest speed that finishes in ${h} hours is ${lo}.`,
      { mark: { done: [lo - 1] }, result: lo });
  },
  test({ piles, h }, frames) {
    let want = Math.max(...piles);
    for (let k = 1; k <= Math.max(...piles); k++) if (perPile(piles, k).reduce((s, x) => s + x, 0) <= h) { want = k; break; }
    const got = frames[frames.length - 1].vars.speed;
    if (got !== want) return `expected speed ${want}, got ${got}`;
  },
};
