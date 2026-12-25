// BST floor and ceil. The floor of a target is the largest key <= target; the ceil is the smallest key >= target.
// One walk from the root finds both. A key below the target is the best floor so far, and its left side (all of
// it smaller) is ruled out. A key above the target is the best ceil so far, and its right side (all larger) is ruled
// out. An exact hit answers both at once. The walk costs the height of the tree, not the number of keys.
// Builds the tree by plain insertion; keys are distinct, so an id follows its key.
function build(keys) {
  const N = new Map();
  let root = null;
  for (const k of keys) {
    const id = 'n' + k;
    N.set(id, { key: k, left: null, right: null });
    if (root === null) { root = id; continue; }
    let cur = root;
    for (;;) {
      const n = N.get(cur), side = k < n.key ? 'left' : 'right';
      if (n[side] === null) { n[side] = id; break; }
      cur = n[side];
    }
  }
  return { N, root };
}

const nodesOf = N => [...N].map(([id, n]) => ({ id, label: n.key, left: n.left, right: n.right }));

function subtreeIds(N, id, out = []) {
  if (id === null) return out;
  out.push(id);
  subtreeIds(N, N.get(id).left, out);
  subtreeIds(N, N.get(id).right, out);
  return out;
}

export default {
  viz: 'tree',
  input: {
    kind: 'array', value: { keys: [50, 30, 70, 20, 40, 60, 80], target: 35 },
    parse: text => {
      const m = text.match(/^(.*)\|\s*(-?\d+)\s*$/);
      if (!m) throw new Error('Write the keys, then | and the target, like 50, 30, 70 | 35');
      const keys = m[1].split(',').map(s => s.trim()).filter(Boolean).map(Number);
      if (!keys.length || keys.some(x => !Number.isFinite(x))) throw new Error('Use whole numbers separated by commas, like 50, 30, 70.');
      if (new Set(keys).size !== keys.length) throw new Error('The keys must be different.');
      if (keys.length > 15) throw new Error('Keep it to 15 keys or fewer.');
      return { keys, target: Number(m[2]) };
    },
    format: v => v.keys.join(', ') + ' | ' + v.target,
    random: (n, rnd) => {
      const s = new Set(), want = rnd(6, 10);
      while (s.size < want) s.add(rnd(1, 99));
      return { keys: [...s], target: rnd(0, 100) };
    },
    presets: {
      'Target between two keys': { keys: [50, 30, 70, 20, 40, 60, 80], target: 35 },
      'Smaller than every key: no floor': { keys: [50, 30, 70, 20, 40, 60, 80], target: 5 },
      'Larger than every key: no ceil': { keys: [50, 30, 70, 20, 40, 60, 80], target: 90 },
    },
  },
  legend: [
    { cls: 'cur', label: 'being looked at' }, { cls: 'done', label: 'floor so far (largest key <= target)' },
    { cls: 'frontier', label: 'ceil so far (smallest key >= target)' }, { cls: 'dim', label: 'ruled out' },
  ],
  code: {
    cpp: `
struct Node { int key; Node* left; Node* right; };

// Returns {floor, ceil}. A side with no answer stays nullopt.
pair<optional<int>, optional<int>> floorCeil(Node* root, int target) {
  optional<int> floor, ceil;                              // @start
  Node* cur = root;
  while (cur) {
    if (cur->key == target) return {target, target};      // @exact
    if (cur->key < target) {
      floor = cur->key;                                   // @floor
      cur = cur->right;
    } else {
      ceil = cur->key;                                    // @ceil
      cur = cur->left;
    }
  }
  return {floor, ceil};                                   // @result
}`,
    py: `
class Node:
    def __init__(self, key, left=None, right=None):
        self.key, self.left, self.right = key, left, right

def floor_ceil(root, target):
    floor = ceil = None                                   # @start
    cur = root
    while cur is not None:
        if cur.key == target:
            return target, target                         # @exact
        if cur.key < target:
            floor = cur.key                               # @floor
            cur = cur.right
        else:
            ceil = cur.key                                # @ceil
            cur = cur.left
    return floor, ceil                                    # @result`,
    js: `
class Node {
  constructor(key, left = null, right = null) { this.key = key; this.left = left; this.right = right; }
}

function floorCeil(root, target) {
  let floor = null, ceil = null;                          // @start
  let cur = root;
  while (cur) {
    if (cur.key === target) return [target, target];      // @exact
    if (cur.key < target) {
      floor = cur.key;                                    // @floor
      cur = cur.right;
    } else {
      ceil = cur.key;                                     // @ceil
      cur = cur.left;
    }
  }
  return [floor, ceil];                                   // @result
}`,
  },
  *run({ keys, target }) {
    const { N, root } = build(keys);
    let floor = null, ceil = null, floorId = null, ceilId = null;
    const dim = new Set();
    const snap = (at, say, o = {}) => {
      const note = {};
      if (floorId) note[floorId] = 'floor';
      if (ceilId) note[ceilId] = note[ceilId] ? 'floor and ceil' : 'ceil';
      return {
        at, say, root, nodes: nodesOf(N), note,
        mark: {
          cur: o.cur ? [o.cur] : [],
          done: floorId ? [floorId] : [],
          frontier: ceilId && ceilId !== floorId ? [ceilId] : [],
          dim: [...dim],
        },
        vars: { target, floor: floor ?? 'none', ceil: ceil ?? 'none' },
        ...(o.result !== undefined ? { result: o.result } : {}),
      };
    };
    yield snap('start', `Look for the floor and the ceil of ${target}. Start at the root ${N.get(root).key}.`, { cur: root });
    let cur = root;
    while (cur !== null) {
      const n = N.get(cur);
      if (n.key === target) {
        floor = ceil = n.key; floorId = ceilId = cur;
        yield snap('exact', `${n.key} is exactly ${target}, so it is both the floor and the ceil.`, { cur });
        break;
      }
      if (n.key < target) {
        floor = n.key; floorId = cur;
        for (const id of subtreeIds(N, n.left)) dim.add(id);
        yield snap('floor', `${n.key} < ${target}, so ${n.key} is the best floor so far. Its left side is all smaller, so it is ruled out. A bigger floor can only be on the right.`, { cur });
        cur = n.right;
      } else {
        ceil = n.key; ceilId = cur;
        for (const id of subtreeIds(N, n.right)) dim.add(id);
        yield snap('ceil', `${n.key} > ${target}, so ${n.key} is the best ceil so far. Its right side is all larger, so it is ruled out. A smaller ceil can only be on the left.`, { cur });
        cur = n.left;
      }
    }
    yield snap('result', `The floor of ${target} is ${floor ?? 'none'} and the ceil is ${ceil ?? 'none'}.`, { result: { floor, ceil } });
  },
  test({ keys, target }, frames) {
    const last = frames[frames.length - 1];
    const below = keys.filter(k => k <= target), above = keys.filter(k => k >= target);
    const wantF = below.length ? Math.max(...below) : null, wantC = above.length ? Math.min(...above) : null;
    if (!last.result) return 'no result on the last frame';
    if (last.result.floor !== wantF) return `floor of ${target} is ${last.result.floor}, should be ${wantF}`;
    if (last.result.ceil !== wantC) return `ceil of ${target} is ${last.result.ceil}, should be ${wantC}`;
  },
};
