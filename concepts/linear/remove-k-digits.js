// Remove K digits: to make the smallest number, a bigger digit in front of a smaller one should go. Read the digits
// left to right and keep them on a stack. While k is left and the top of the stack is bigger than the new digit, pop
// it: that costs one removal. If digits are still left to remove, they come off the end, because the stack is then
// rising. Finally, strip leading zeros, and answer 0 when nothing is left.

function parse(text) {
  const parts = text.split('|').map(s => (s || '').trim());
  if (parts.length !== 2 || parts[1] === '') throw new Error('Type the digits, then | and k, like 1432219 | 3.');
  const [num, kk] = parts;
  if (!/^\d+$/.test(num)) throw new Error('Use only digits, like 1432219.');
  if (num.length > 12) throw new Error('Keep the number to 12 digits or fewer.');
  const k = Number(kk);
  if (!Number.isInteger(k) || k < 0 || k > num.length) throw new Error(`k must be a whole number from 0 to ${num.length}.`);
  return { num, k };
}

function random(n) {
  const len = Math.min(9, Math.max(5, n));
  let num = String(1 + Math.floor(Math.random() * 9));
  while (num.length < len) num += String(Math.floor(Math.random() * 10));
  return { num, k: 1 + Math.floor(Math.random() * (len - 1)) };
}

export default {
  viz: 'stack',
  input: {
    kind: 'text', value: { num: '1432219', k: 3 }, size: [5, 9], parse, random,
    format: v => `${v.num} | ${v.k}`,
    presets: {
      'Leading zeros are dropped': { num: '10200', k: 1 },
      'Everything is removed': { num: '10', k: 2 },
      'Already rising (the end goes)': { num: '12345', k: 2 },
    },
  },
  legend: [{ cls: 'cur', label: 'digit just pushed' }, { cls: 'bad', label: 'removed (or about to be)' },
    { cls: 'done', label: 'digit read' }, { cls: 'dim', label: 'leading zero, stripped' }],
  code: {
    cpp: `
string removeKdigits(string num, int k) {
  string st;                                            // digits kept so far, rising
  for (char c : num) {                                  // @scan
    while (k > 0 && !st.empty() && st.back() > c) {     // @pop
      st.pop_back();                                    // a bigger digit in front of a smaller one
      k--;
    }
    st.push_back(c);                                    // @push
  }
  while (k > 0 && !st.empty()) {                        // @trim
    st.pop_back();                                      // the stack is rising, so take from the end
    k--;
  }
  size_t i = st.find_first_not_of('0');                 // @zeros
  st = (i == string::npos) ? "" : st.substr(i);
  return st.empty() ? "0" : st;                         // @end
}`,
    py: `
def remove_k_digits(num, k):
    st = []                                             # digits kept so far, rising
    for c in num:                                       # @scan
        while k and st and st[-1] > c:                  # @pop
            st.pop()                                    # a bigger digit in front of a smaller one
            k -= 1
        st.append(c)                                    # @push
    while k and st:                                     # @trim
        st.pop()                                        # the stack is rising, so take from the end
        k -= 1
    s = "".join(st).lstrip("0")                         # @zeros
    return s or "0"                                     # @end`,
    js: `
function removeKdigits(num, k) {
  const st = [];                                        // digits kept so far, rising
  for (const c of num) {                                // @scan
    while (k > 0 && st.length && st[st.length - 1] > c) {   // @pop
      st.pop();                                         // a bigger digit in front of a smaller one
      k--;
    }
    st.push(c);                                         // @push
  }
  while (k > 0 && st.length) {                          // @trim
    st.pop();                                           // the stack is rising, so take from the end
    k--;
  }
  const s = st.join('').replace(/^0+/, '');             // @zeros
  return s || '0';                                      // @end
}`,
  },
  *run(v) {
    const T = [...v.num];
    let k = v.k;
    const st = [];                                      // { id, v }: kept digits, rising
    const removed = [];                                 // { id, v }
    const processed = [];
    const frame = (at, say, { i = null, cls = {}, vars = {}, result = '-', kept = st } = {}) => ({
      at, say, kind: 'stack',
      tokens: T.slice(),
      tmark: { done: processed.slice(), cur: i === null ? [] : [i] },
      ptr: { i },
      items: kept.map(x => ({ id: x.id, v: x.v })),
      mark: cls,
      lists: [{ title: 'removed', items: removed.map(x => ({ id: x.id, label: x.v, cls: 'bad' })) }],
      vars: { digit: i === null ? '-' : T[i], k, removed: removed.length, result, ...vars },
    });
    for (let i = 0; i < T.length; i++) {
      const c = T[i];
      yield frame('scan', `Read digit ${c} at position ${i}. ${k} removal${k === 1 ? '' : 's'} left.`, { i });
      while (k > 0 && st.length && st[st.length - 1].v > c) {
        const t = st[st.length - 1];
        yield frame('pop', `${t.v} is bigger than ${c} and ${k} removal${k === 1 ? '' : 's'} are left: remove ${t.v}.`,
          { i, cls: { bad: [t.id] } });
        st.pop();
        removed.push(t);
        k--;
      }
      const id = 'd' + i;
      st.push({ id, v: c });
      processed.push(i);
      yield frame('push', `Push ${c}. The kept digits are now ${st.map(x => x.v).join('')}.`, { i, cls: { cur: [id] } });
    }
    while (k > 0 && st.length) {
      const t = st[st.length - 1];
      yield frame('trim', `Still ${k} to remove, and the digits only rise, so take ${t.v} from the end.`, { cls: { bad: [t.id] } });
      st.pop();
      removed.push(t);
      k--;
    }
    let lead = 0;
    while (lead < st.length - 1 && st[lead].v === '0') lead++;
    if (lead) {
      yield frame('zeros', `Strip ${lead} leading zero${lead > 1 ? 's' : ''}: they add nothing to the value.`,
        { cls: { dim: st.slice(0, lead).map(x => x.id) } });
    }
    const kept = st.slice(lead);
    const out = kept.map(x => x.v).join('') || '0';
    yield frame('end', out === '0' && kept.length === 0 ? 'Nothing is left, so the smallest number is 0.' : `Smallest number: ${out}.`,
      { kept, result: out, cls: { done: kept.map(x => x.id) } });
  },
  test(v, frames) {
    const { num, k } = v;
    const keep = num.length - k;
    let best = null;
    for (let m = 0; m < 1 << num.length; m++) {
      let s = '', bits = 0;
      for (let j = 0; j < num.length; j++) if (m >> j & 1) { s += num[j]; bits++; }
      if (bits !== keep) continue;
      const norm = s.replace(/^0+/, '') || '0';
      if (best === null || norm.length < best.length || (norm.length === best.length && norm < best)) best = norm;
    }
    const got = frames[frames.length - 1].vars.result;
    if (got !== best) return `got ${got}, expected ${best}`;
  },
};
