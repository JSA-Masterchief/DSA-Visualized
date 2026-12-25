// Gas station: a car drives a loop of stations. At each station it gains gas[i] and pays cost[i] to reach the next one.
// If the total gas covers the total cost, some start works. Keep a running tank from the current start. If the tank
// goes negative at station i, no start from the current one up to i can work (each would reach i with even less), so
// the next candidate start is i + 1 and the tank starts again from empty.
const parse = text => {
  const [g, c = ''] = text.split('|');
  const gas = g.split(/[\s,]+/).filter(Boolean).map(Number);
  const cost = c.split(/[\s,]+/).filter(Boolean).map(Number);
  if (!gas.length || !cost.length) throw new Error('Write the gas and the cost, separated by |, like 1, 2, 3 | 3, 2, 1.');
  if (gas.length !== cost.length) throw new Error('Give one cost for each station: both lists need the same length.');
  if (gas.length > 12) throw new Error('Keep it to 12 stations or fewer.');
  if ([...gas, ...cost].some(x => !Number.isInteger(x) || x < 0)) throw new Error('Use whole numbers of 0 or more.');
  return { gas, cost };
};

export default {
  viz: 'array',
  input: {
    kind: 'text',
    value: { gas: [1, 2, 3, 4, 5], cost: [3, 4, 5, 1, 2] },
    parse,
    format: v => `${v.gas.join(', ')} | ${v.cost.join(', ')}`,
    random: (n, rnd) => ({
      gas: Array.from({ length: n }, () => rnd(0, 6)),
      cost: Array.from({ length: n }, () => rnd(0, 6)),
    }),
    presets: {
      'Not enough gas in total': { gas: [2, 3, 4], cost: [3, 4, 3] },
      'Restart after a dip': { gas: [5, 1, 2, 3, 4], cost: [4, 4, 1, 5, 1] },
      'Every station works': { gas: [2, 2, 2], cost: [2, 2, 2] },
    },
  },
  legend: [
    { cls: 'cur', label: 'station being added' },
    { cls: 'win', label: 'the run from the current start' },
    { cls: 'pivot', label: 'current start' },
    { cls: 'dim', label: 'ruled out as a start' },
  ],
  code: {
    cpp: `
int canCompleteCircuit(const vector<int>& gas, const vector<int>& cost) {
  int total = 0, tank = 0, start = 0;                 // @init
  for (int i = 0; i < (int)gas.size(); i++) {         // @station
    int net = gas[i] - cost[i];
    total += net;
    tank += net;                                      // @tank
    if (tank < 0) {                                   // @stuck
      start = i + 1;                                  // @restart
      tank = 0;
    }
  }
  return total >= 0 ? start : -1;                     // @end
}`,
    py: `
def can_complete_circuit(gas, cost):
    total, tank, start = 0, 0, 0                      # @init
    for i in range(len(gas)):                         # @station
        net = gas[i] - cost[i]
        total += net
        tank += net                                   # @tank
        if tank < 0:                                  # @stuck
            start = i + 1                             # @restart
            tank = 0
    return start if total >= 0 else -1                # @end`,
    js: `
function canCompleteCircuit(gas, cost) {
  let total = 0, tank = 0, start = 0;                 // @init
  for (let i = 0; i < gas.length; i++) {              // @station
    const net = gas[i] - cost[i];
    total += net;
    tank += net;                                      // @tank
    if (tank < 0) {                                   // @stuck
      start = i + 1;                                  // @restart
      tank = 0;
    }
  }
  return total >= 0 ? start : -1;                     // @end
}`,
  },
  *run({ gas, cost }) {
    const n = gas.length;
    const net = gas.map((g, i) => g - cost[i]);
    let total = 0, tank = 0, start = 0;
    const tanks = net.map(() => null);
    const f = (at, say, i, vars = {}) => ({
      at, say,
      cells: gas.slice(),
      mark: { cur: i === null ? [] : [i], pivot: start < n ? [start] : [], dim: net.map((_, k) => k).filter(k => k < start) },
      ptr: { ...(start < n ? { start } : {}), ...(i === null ? {} : { i }) },
      win: i === null || start >= n ? undefined : [start, i],
      rows: [
        { label: 'cost', cells: cost.slice() },
        { label: 'tank', cells: tanks.slice() },
      ],
      note: `net = gas − cost · total ${total}`,
      vars: { station: i ?? '-', start: start < n ? start : '-', tank, total, ...vars },
    });
    yield f('init', `Start the guess at station ${start} with an empty tank. Each station adds its gas and then costs its trip.`, null);
    for (let i = 0; i < n; i++) {
      yield f('station', `Station ${i}: gas ${gas[i]}, cost ${cost[i]}, so the net gain is ${net[i]}.`, i);
      const before = tank;
      total += net[i]; tank += net[i];
      tanks[i] = tank;
      yield f('tank', `Tank: ${before} ${net[i] >= 0 ? '+' : '−'} ${Math.abs(net[i])} = ${tank}.`, i);
      if (tank < 0) {
        yield f('stuck', `The tank is ${tank}: the car cannot reach station ${i + 1} from station ${start}. Every start up to ${i} fails too, so the next guess is ${i + 1}.`, i);
        start = i + 1;
        tank = 0;
        yield f('restart', start < n ? `Start over at station ${start} with an empty tank.` : `No station is left to start from.`, i);
      }
    }
    const ok = total >= 0;
    yield f('end', ok
      ? `Total gas minus total cost is ${total}, so a loop exists. Start at station ${start}.`
      : `Total gas minus total cost is ${total}, which is negative. No start can finish the loop: answer −1.`, null, { answer: ok ? start : -1 });
  },
  test({ gas, cost }, frames) {
    const n = gas.length;
    const works = s => {
      let t = 0;
      for (let k = 0; k < n; k++) { const j = (s + k) % n; t += gas[j] - cost[j]; if (t < 0) return false; }
      return true;
    };
    const valid = [...Array(n).keys()].filter(works);
    const got = frames[frames.length - 1].vars.answer;
    if (valid.length === 0) return got === -1 ? undefined : `answered ${got}, but no start works`;
    if (!valid.includes(got)) return `answered ${got}, which is not a working start (working: ${valid.join(', ')})`;
  },
};
