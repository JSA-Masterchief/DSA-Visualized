// site.js — used by index.html (home) and every Topic/index.html (listing
// page). Each page sets `window.SITE_ROOT` to the relative path back to the
// repo root before loading this script, since folder depth changes:
//   home page:            SITE_ROOT = "."
//   Topic/index.html:     SITE_ROOT = ".."

/**
 * One glyph per topic, drawn inline as SVG. Twenty-four identical
 * placeholder thumbnails told the reader nothing; these actually show the
 * shape of the structure, so the grid is scannable at a glance.
 * Every glyph uses the same 64x40 box, the same 2px stroke and the same two
 * palette colours, so they read as one set.
 */
const ICON_BOX = 'viewBox="0 0 64 40" width="64" height="40" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';

function boxes(xs, y, w, h, hot) {
  return xs.map((x, i) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" class="${hot && hot.includes(i) ? 'ic-hot' : 'ic-dim'}"/>`
  ).join('');
}

const TOPIC_ICONS = {
  'Arrays': () => boxes([6, 20, 34, 48], 14, 12, 12, [1]),
  'Strings': () => boxes([6, 20, 34, 48], 14, 12, 12, [0, 2]) +
    `<text x="10" y="24" class="ic-t">a</text><text x="38" y="24" class="ic-t">c</text>`,
  'Linked Lists': () =>
    `<circle cx="12" cy="20" r="6" class="ic-dim"/><circle cx="32" cy="20" r="6" class="ic-hot"/><circle cx="52" cy="20" r="6" class="ic-dim"/>
     <path d="M19 20h6M39 20h6" class="ic-hot"/><path d="M24 17l3 3-3 3M44 17l3 3-3 3" class="ic-hot"/>`,
  'Stacks': () =>
    `<rect x="18" y="26" width="28" height="8" rx="2" class="ic-dim"/><rect x="18" y="16" width="28" height="8" rx="2" class="ic-dim"/>
     <rect x="18" y="6" width="28" height="8" rx="2" class="ic-hot"/><path d="M52 10v18" class="ic-dim"/>`,
  'Queues': () => boxes([14, 28, 42], 14, 10, 12, [0]) +
    `<path d="M4 20h7M53 20h7" class="ic-hot"/><path d="M57 17l3 3-3 3" class="ic-hot"/>`,
  'Hash Maps': () =>
    `<rect x="4" y="8" width="18" height="10" rx="2" class="ic-hot"/><rect x="4" y="22" width="18" height="10" rx="2" class="ic-dim"/>
     <path d="M24 13h12M24 27h12" class="ic-dim"/><path d="M33 10l3 3-3 3M33 24l3 3-3 3" class="ic-dim"/>
     <rect x="40" y="6" width="20" height="28" rx="3" class="ic-dim"/>`,
  'Sliding Window': () => boxes([4, 18, 32, 46], 18, 12, 12) +
    `<rect x="15" y="8" width="32" height="26" rx="3" class="ic-hot"/>`,
  'Two Pointers': () => boxes([6, 20, 34, 48], 16, 12, 12) +
    `<path d="M12 8v4M54 8v4" class="ic-hot"/><path d="M9 11l3-3 3 3M51 11l3-3 3 3" class="ic-hot"/>`,
  'Prefix Sum': () =>
    `<path d="M6 32h8v-8h8v-6h8v-8h8v-4h8" class="ic-hot"/><path d="M6 36h52" class="ic-dim"/>`,
  'Sorting': () =>
    `<rect x="6" y="26" width="8" height="8" rx="1" class="ic-dim"/><rect x="19" y="20" width="8" height="14" rx="1" class="ic-dim"/>
     <rect x="32" y="13" width="8" height="21" rx="1" class="ic-hot"/><rect x="45" y="6" width="8" height="28" rx="1" class="ic-hot"/>`,
  'Recursion': () =>
    `<rect x="4" y="6" width="56" height="28" rx="3" class="ic-dim"/><rect x="13" y="12" width="38" height="18" rx="2" class="ic-dim"/>
     <rect x="22" y="17" width="20" height="9" rx="2" class="ic-hot"/>`,
  'Backtracking': () =>
    `<path d="M32 8v6M32 14L18 24M32 14l14 10" class="ic-dim"/><circle cx="32" cy="8" r="4" class="ic-hot"/>
     <circle cx="18" cy="28" r="4" class="ic-dim"/><circle cx="46" cy="28" r="4" class="ic-hot"/>
     <path d="M15 25l6 6M21 25l-6 6" class="ic-bad"/>`,
  'Trees': () =>
    `<circle cx="32" cy="8" r="4" class="ic-hot"/><circle cx="18" cy="30" r="4" class="ic-dim"/><circle cx="46" cy="30" r="4" class="ic-dim"/>
     <path d="M29 11l-8 16M35 11l8 16" class="ic-dim"/>`,
  'BST': () =>
    `<circle cx="32" cy="8" r="4" class="ic-hot"/><circle cx="18" cy="30" r="4" class="ic-dim"/><circle cx="46" cy="30" r="4" class="ic-hot"/>
     <path d="M29 11l-8 16M35 11l8 16" class="ic-dim"/><text x="6" y="20" class="ic-t">&lt;</text><text x="52" y="20" class="ic-t">&gt;</text>`,
  'Heaps': () =>
    `<path d="M32 5L10 35h44z" class="ic-dim"/><circle cx="32" cy="11" r="3.5" class="ic-hot"/>
     <circle cx="23" cy="25" r="3.5" class="ic-dim"/><circle cx="41" cy="25" r="3.5" class="ic-dim"/>`,
  'Graphs': () =>
    `<circle cx="10" cy="12" r="4" class="ic-dim"/><circle cx="32" cy="6" r="4" class="ic-hot"/><circle cx="54" cy="16" r="4" class="ic-dim"/>
     <circle cx="20" cy="32" r="4" class="ic-dim"/><circle cx="44" cy="33" r="4" class="ic-dim"/>
     <path d="M13 11l15-4M36 8l15 6M12 16l7 12M23 31l18 2M34 10l8 20" class="ic-dim"/>`,
  'Tries': () =>
    `<circle cx="32" cy="7" r="4" class="ic-hot"/><path d="M29 10L18 22M35 10l11 12" class="ic-dim"/>
     <circle cx="18" cy="25" r="4" class="ic-dim"/><circle cx="46" cy="25" r="4" class="ic-dim"/>
     <text x="15" y="28" class="ic-t">c</text><text x="43" y="28" class="ic-t">d</text>`,
  'Dynamic Programming': () => {
    let g = '';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++)
      g += `<rect x="${8 + c * 13}" y="${6 + r * 10}" width="11" height="8" rx="1.5" class="${(r + c) % 3 === 0 ? 'ic-hot' : 'ic-dim'}"/>`;
    return g;
  },
  'Greedy': () =>
    `<path d="M6 34h10v-8h10v-8h10v-8h12" class="ic-dim"/><path d="M44 10l6 0 0 6" class="ic-hot"/>
     <path d="M40 30l14-14" class="ic-hot"/>`,
  'Bit Manipulation': () =>
    `<text x="4" y="26" class="ic-b ic-hot-t">1</text><text x="18" y="26" class="ic-b">0</text>
     <text x="32" y="26" class="ic-b ic-hot-t">1</text><text x="46" y="26" class="ic-b">0</text>
     <path d="M4 32h56" class="ic-dim"/>`,
  'Segment Trees': () =>
    `<rect x="6" y="28" width="52" height="7" rx="2" class="ic-dim"/>
     <rect x="6" y="17" width="25" height="7" rx="2" class="ic-dim"/><rect x="33" y="17" width="25" height="7" rx="2" class="ic-hot"/>
     <rect x="18" y="6" width="28" height="7" rx="2" class="ic-dim"/>`,
  'Fenwick Tree': () => boxes([6, 19, 32, 45], 20, 11, 14, [1, 3]) +
    `<path d="M11 16h18M37 16h18" class="ic-hot"/><path d="M11 13v3M29 13v3M37 13v3M55 13v3" class="ic-dim"/>`,
  'Union Find': () =>
    `<circle cx="12" cy="12" r="4" class="ic-dim"/><circle cx="12" cy="28" r="4" class="ic-dim"/><circle cx="25" cy="20" r="4" class="ic-hot"/>
     <circle cx="52" cy="12" r="4" class="ic-dim"/><circle cx="52" cy="28" r="4" class="ic-dim"/><circle cx="39" cy="20" r="4" class="ic-hot"/>
     <path d="M15 14l7 4M15 26l7-4M49 14l-7 4M49 26l-7-4" class="ic-dim"/><path d="M29 20h6" class="ic-hot"/>`,
  'Geometry': () =>
    `<path d="M10 28L20 8l24 4 10 14-18 8z" class="ic-hot"/>
     <circle cx="10" cy="28" r="2.5" class="ic-hot"/><circle cx="20" cy="8" r="2.5" class="ic-hot"/>
     <circle cx="44" cy="12" r="2.5" class="ic-hot"/><circle cx="54" cy="26" r="2.5" class="ic-hot"/>
     <circle cx="36" cy="34" r="2.5" class="ic-hot"/><circle cx="30" cy="22" r="2.5" class="ic-dim"/>`,
};

function topicIcon(topicId) {
  const draw = TOPIC_ICONS[topicId];
  return `<svg ${ICON_BOX} class="ic" aria-hidden="true">${draw ? draw() : boxes([6, 20, 34, 48], 14, 12, 12)}</svg>`;
}

function diffClass(diff) {
  if (diff === 'Medium') return 'diff-medium';
  if (diff === 'Hard') return 'diff-hard';
  return 'diff-easy';
}

async function loadManifest() {
  const res = await fetch(`${window.SITE_ROOT}/assets/manifest.json`);
  return res.json();
}

function renderTopicsGrid(container, manifest) {
  container.innerHTML = manifest.topics.map((t) => {
    const count = t.problems.length;
    const href = `${window.SITE_ROOT}/${encodeURIComponent(t.id)}/index.html`;
    const badge = count === 0 ? 'soon' : `${count} problem${count === 1 ? '' : 's'}`;
    return `<a class="card${count === 0 ? ' is-empty' : ''}" href="${href}">
      <div class="card-thumb">${topicIcon(t.id)}</div>
      <div class="card-name">${t.id}</div>
      <div class="count-badge">${badge}</div>
    </a>`;
  }).join('');
}

// Small summary line for the home page: "N problems across M topics".
function summarise(manifest) {
  const topics = manifest.topics.filter((t) => t.problems.length > 0).length;
  const problems = manifest.topics.reduce((s, t) => s + t.problems.length, 0);
  return `${problems} problem${problems === 1 ? '' : 's'} across ${topics} topic${topics === 1 ? '' : 's'} so far — more added as I go.`;
}

function renderProblemsGrid(container, topicId, manifest) {
  const topic = manifest.topics.find((t) => t.id === topicId);
  if (!topic || topic.problems.length === 0) {
    container.innerHTML = `<div class="empty-state">Nothing here yet — this one's still on the list.</div>`;
    return;
  }
  container.innerHTML = topic.problems.map((p) => {
    const href = `${window.SITE_ROOT}/${encodeURIComponent(topicId)}/${encodeURIComponent(p.id)}/index.html`;
    return `<a class="card" href="${href}">
      <div class="card-thumb">${topicIcon(topicId)}</div>
      <div class="card-name">${p.id}</div>
      <div class="card-meta"><span class="${diffClass(p.difficulty)}">${p.difficulty}</span></div>
    </a>`;
  }).join('');
}
