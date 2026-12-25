// Asteroid collision: asteroids move along a line. Positive values move right, negative values move left. Two
// asteroids collide only when a right-mover is directly left of a left-mover. Keep the survivors on a stack. A new
// left-mover fights the right-movers on top of the stack: the smaller one explodes, both explode when they are equal,
// and the new one stops when it is the smaller. Asteroids that never meet simply stay on the stack.

function parse(text) {
  const a = text.split(/[\s,]+/).filter(Boolean).map(Number);
  if (!a.length || a.some(x => !Number.isInteger(x) || x === 0)) {
    throw new Error('Use whole numbers, but not 0. Positive moves right, negative moves left. Example: 5, 10, -5');
  }
  if (a.length > 14) throw new Error('Keep it to 14 asteroids or fewer.');
  return a;
}

function random(n, rnd) {
  const len = Math.min(12, Math.max(4, n));
  return Array.from({ length: len }, () => (Math.random() < 0.5 ? -1 : 1) * rnd(1, 9));
}

export default {
  viz: 'stack',
  input: {
    kind: 'array', value: [5, 10, -5, -10, 8, -8, 3, -1], parse, random,
    presets: {
      'Equal asteroids destroy each other': [8, -8],
      'One left-mover clears the sky': [1, 2, 3, -10],
      'Left-movers never meet a right-mover': [-5, -2, 4, 7],
    },
  },
  legend: [{ cls: 'cur', label: 'asteroid being read' }, { cls: 'cmp', label: 'right-mover it may hit' },
    { cls: 'bad', label: 'explodes' }, { cls: 'done', label: 'survives to the end' }],
  code: {
    cpp: `
vector<int> asteroidCollision(const vector<int>& a) {
  vector<int> st;                                       // survivors, bottom to top
  for (int x : a) {                                     // @scan
    bool alive = true;
    while (alive && x < 0 && !st.empty() && st.back() > 0) {   // @check
      int top = st.back();                              // a right-mover waiting on the stack
      if (top < -x) {
        st.pop_back();                                  // @smaller
      } else if (top == -x) {
        st.pop_back();                                  // @equal
        alive = false;                                  // both explode
      } else {
        alive = false;                                  // @bigger
      }
    }
    if (alive) {
      st.push_back(x);                                  // @push
    }
  }
  return st;                                            // @end
}`,
    py: `
def asteroid_collision(a):
    st = []                                             # survivors, bottom to top
    for x in a:                                         # @scan
        alive = True
        while alive and x < 0 and st and st[-1] > 0:    # @check
            top = st[-1]                                # a right-mover waiting on the stack
            if top < -x:
                st.pop()                                # @smaller
            elif top == -x:
                st.pop()                                # @equal
                alive = False                           # both explode
            else:
                alive = False                           # @bigger
        if alive:
            st.append(x)                                # @push
    return st                                           # @end`,
    js: `
function asteroidCollision(a) {
  const st = [];                                        // survivors, bottom to top
  for (const x of a) {                                  // @scan
    let alive = true;
    while (alive && x < 0 && st.length && st[st.length - 1] > 0) {   // @check
      const top = st[st.length - 1];                    // a right-mover waiting on the stack
      if (top < -x) {
        st.pop();                                       // @smaller
      } else if (top === -x) {
        st.pop();                                       // @equal
        alive = false;                                  // both explode
      } else {
        alive = false;                                  // @bigger
      }
    }
    if (alive) {
      st.push(x);                                       // @push
    }
  }
  return st;                                            // @end
}`,
  },
  *run(a) {
    const T = a.map(x => (x > 0 ? '→' : '←') + Math.abs(x));
    let st = [];                                        // { id, v }: survivors, bottom to top
    const frame = (at, say, { i = null, tm = null, cls = {}, vars = {} } = {}) => ({
      at, say, kind: 'stack',
      tokens: T.slice(),
      tmark: tm ?? (i === null ? {} : { cur: [i] }),
      ptr: { i },
      items: st.map(x => ({ id: x.id, v: x.v })),
      mark: cls,
      vars: { asteroid: i === null ? '-' : a[i], top: st.length ? st[st.length - 1].v : '-', alive: st.length, ...vars },
    });
    for (let i = 0; i < a.length; i++) {
      const x = a[i];
      let alive = true;
      yield frame('scan', `Asteroid ${Math.abs(x)} moves ${x > 0 ? 'right' : 'left'}.`, { i });
      while (alive && x < 0 && st.length && st[st.length - 1].v > 0) {
        const t = st[st.length - 1];
        yield frame('check', `${t.v} moves right and ${-x} moves left, so they collide.`, { i, cls: { cmp: [t.id] } });
        if (t.v < -x) {
          yield frame('smaller', `${t.v} is smaller than ${-x}, so ${t.v} explodes. Check the next one.`, { i, cls: { bad: [t.id] } });
          st.pop();
        } else if (t.v === -x) {
          yield frame('equal', `Both are ${-t.v}: they destroy each other, so ${x} is gone too.`, { i, tm: { bad: [i] }, cls: { bad: [t.id] } });
          st.pop();
          alive = false;
        } else {
          yield frame('bigger', `${t.v} is bigger than ${-x}, so ${x} explodes and ${t.v} survives.`, { i, tm: { bad: [i] }, cls: { cmp: [t.id] } });
          alive = false;
        }
      }
      if (alive) {
        st.push({ id: 'a' + i, v: x });
        yield frame('push', `Nothing stops ${x}, so it stays on the stack.`, { i, cls: { cur: ['a' + i] } });
      }
    }
    const left = st.map(x => x.v);
    yield frame('end', left.length ? `Survivors, left to right: ${left.join(', ')}.` : 'Every asteroid was destroyed.',
      { cls: { done: st.map(x => x.id) }, vars: { survivors: left.length } });
  },
  test(a, frames) {
    // brute force: keep colliding the first adjacent pair (right-mover, left-mover) until none is left
    const arr = a.slice();
    let changed = true;
    while (changed) {
      changed = false;
      for (let i = 0; i + 1 < arr.length; i++) {
        if (arr[i] > 0 && arr[i + 1] < 0) {
          const x = arr[i], y = -arr[i + 1];
          if (x > y) arr.splice(i + 1, 1);
          else if (x < y) arr.splice(i, 1);
          else arr.splice(i, 2);
          changed = true;
          break;
        }
      }
    }
    const got = frames[frames.length - 1].items.map(x => x.v);
    if (JSON.stringify(got) !== JSON.stringify(arr)) return `survivors [${got}], expected [${arr}]`;
  },
};
