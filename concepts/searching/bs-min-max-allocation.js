// Minimise the maximum: split the books (in order) among m students so the most pages any one student reads is as
// small as possible. The answer lies between the biggest book and the total. Binary search that range: for a guess
// "limit", a greedy pass hands books to one student until the next book would go over the limit, then starts the next
// student. If that needs more than m students, the limit is too small. A larger limit never needs more students, so
// the check is monotone and the search finds the smallest limit that works.
const parse = text => {
  const [l, r] = text.split('|');
  if (r === undefined) throw new Error('Write the page counts, then | and the number of students: 12, 34, 67, 90 | 2');
  const pages = l.split(/[\s,]+/).filter(Boolean).map(Number);
  if (!pages.length || pages.length > 12) throw new Error('Use 1 to 12 books.');
  if (pages.some(p => !Number.isInteger(p) || p < 1)) throw new Error('Page counts are whole numbers of 1 or more.');
  const m = Number(r.trim());
  if (!Number.isInteger(m) || m < 1 || m > pages.length) throw new Error(`Students: a whole number from 1 to ${pages.length}, because each one reads at least one book.`);
  return { pages, m };
};

export default {
  viz: 'bars',
  input: {
    kind: 'search', value: { pages: [12, 34, 67, 90], m: 2 }, parse,
    format: v => `${v.pages.join(', ')} | ${v.m}`,
    random: (n, rnd) => {
      const pages = Array.from({ length: rnd(4, 8) }, () => rnd(1, 40));
      return { pages, m: rnd(1, pages.length) };
    },
    presets: {
      'Classic: 2 students share 4 books': { pages: [12, 34, 67, 90], m: 2 },
      'One student reads everything (the answer is the total)': { pages: [10, 20, 30], m: 1 },
      'One book each: the answer is the biggest book': { pages: [25, 10, 40, 15], m: 4 },
    },
  },
  legend: [{ cls: 'cmp', label: 'book being added to the current student' }, { cls: 'done', label: 'books given to earlier students' }, { cls: 'swap', label: 'start of a new student (split)' }],
  code: {
    cpp: `
bool canAllocate(const vector<int>& pages, int students, int limit) {
  int used = 1, current = 0;                              // @init
  for (int p : pages) {                                   // @scan
    if (current + p > limit) {                            // @full
      used++;                                             // @newStudent
      current = 0;
    }
    current += p;                                         // @add
  }
  return used <= students;                                // @check
}

int minMaxPages(const vector<int>& pages, int students) {
  int lo = *max_element(pages.begin(), pages.end());      // @range
  int hi = accumulate(pages.begin(), pages.end(), 0);
  while (lo < hi) {                                       // @loop
    int mid = lo + (hi - lo) / 2;                         // @mid
    if (canAllocate(pages, students, mid)) hi = mid;      // @fits
    else lo = mid + 1;                                    // @tooslow
  }
  return lo;                                              // @end
}`,
    py: `
def can_allocate(pages, students, limit):
    used, current = 1, 0                                  # @init
    for p in pages:                                       # @scan
        if current + p > limit:                           # @full
            used += 1                                     # @newStudent
            current = 0
        current += p                                      # @add
    return used <= students                               # @check

def min_max_pages(pages, students):
    lo, hi = max(pages), sum(pages)                       # @range
    while lo < hi:                                        # @loop
        mid = lo + (hi - lo) // 2                         # @mid
        if can_allocate(pages, students, mid):            # @fits
            hi = mid
        else:
            lo = mid + 1                                  # @tooslow
    return lo                                             # @end`,
    js: `
function canAllocate(pages, students, limit) {
  let used = 1, current = 0;                              // @init
  for (const p of pages) {                                // @scan
    if (current + p > limit) {                            // @full
      used++;                                             // @newStudent
      current = 0;
    }
    current += p;                                         // @add
  }
  return used <= students;                                // @check
}

function minMaxPages(pages, students) {
  let lo = Math.max(...pages), hi = pages.reduce((s, x) => s + x, 0);   // @range
  while (lo < hi) {                                       // @loop
    const mid = lo + ((hi - lo) >> 1);                    // @mid
    if (canAllocate(pages, students, mid)) hi = mid;      // @fits
    else lo = mid + 1;                                    // @tooslow
  }
  return lo;                                              // @end
}`,
  },
  *run({ pages, m }) {
    const n = pages.length;
    let lo = Math.max(...pages), hi = pages.reduce((s, x) => s + x, 0), tries = 0;
    const bars = () => pages.map((v, i) => ({ id: i, v }));
    const frame = (at, say, { mid = null, range = null, split = [], cmp = [], done = [], vars = {} } = {}) => ({
      at, say, bars: bars(), range, split,
      mark: { cmp, done },
      note: mid === null ? `${m} student${m > 1 ? 's' : ''} to share ${n} books` : `limit: ${mid} pages per student`,
      vars: { lo, hi, ...(mid === null ? {} : { limit: mid }), tries, ...vars },
    });
    yield frame('range', `The answer is at least the biggest book, ${lo} pages, and at most all ${hi} pages. Search that range.`);
    while (lo < hi) {
      const mid = lo + ((hi - lo) >> 1);
      tries++;
      yield frame('mid', `Try a limit of ${mid} pages per student: can ${m} students share the books within it?`, { mid });
      let used = 1, cur = 0, start = 0;
      const split = [];
      for (let i = 0; i < n; i++) {
        const p = pages[i];
        const done = [...Array(start).keys()];
        if (cur + p > mid) {
          yield frame('newStudent', `Book ${i} (${p} pages) would push student ${used} to ${cur + p}, over ${mid}. A new student takes it.`, {
            mid, range: [start, i - 1], split: [...split, i], cmp: [i], done, vars: { students: used + 1 },
          });
          used++;
          split.push(i);
          start = i;
          cur = 0;
        }
        cur += p;
        yield frame('add', `Student ${used} now has ${cur} pages, within the limit of ${mid}.`, {
          mid, range: [start, i], split: [...split], cmp: [i], done: [...Array(start).keys()], vars: { students: used },
        });
      }
      const fits = used <= m;
      yield frame('check', fits
        ? `${used} student${used > 1 ? 's' : ''} cover the books within ${mid} pages, and ${m} are available: ${mid} works. Try lower.`
        : `${used} students are needed for a limit of ${mid}, but only ${m} are available: too small. Go higher.`, {
        mid, split, vars: { students: used },
      });
      if (fits) {
        hi = mid;
        yield frame('fits', `Set hi to ${hi}. The answer is at most ${hi}.`, { vars: { students: used } });
      } else {
        lo = mid + 1;
        yield frame('tooslow', `Set lo to ${lo}. The answer is at least ${lo}.`, { vars: { students: used } });
      }
    }
    // show the final allocation at the answer
    const answer = lo;
    let used = 1, cur = 0;
    const split = [];
    for (let i = 0; i < n; i++) {
      if (cur + pages[i] > answer) { used++; split.push(i); cur = 0; }
      cur += pages[i];
    }
    yield frame('end', `The smallest limit is ${answer} pages. With that limit, ${used} student${used > 1 ? 's' : ''} read the books in order, and no one reads more than ${answer}.`, {
      mid: answer, split, done: [], vars: { answer, students: used },
    });
  },
  test({ pages, m }, frames) {
    const n = pages.length;
    const pre = [0];
    for (const p of pages) pre.push(pre[pre.length - 1] + p);
    let cur = Array(n + 1).fill(Infinity);
    cur[0] = 0;
    for (let k = 1; k <= m; k++) {
      const nxt = Array(n + 1).fill(Infinity);
      nxt[0] = 0;
      for (let i = 1; i <= n; i++) for (let j = 0; j < i; j++) if (cur[j] < Infinity) nxt[i] = Math.min(nxt[i], Math.max(cur[j], pre[i] - pre[j]));
      cur = nxt;
    }
    const want = cur[n];
    const got = frames[frames.length - 1].vars.answer;
    if (got !== want) return `expected ${want}, got ${got}`;
  },
};
