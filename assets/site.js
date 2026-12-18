// site.js — used by index.html (home) and every Topic/index.html (listing
// page). Each page sets `window.SITE_ROOT` to the relative path back to the
// repo root before loading this script, since folder depth changes:
//   home page:            SITE_ROOT = "."
//   Topic/index.html:     SITE_ROOT = ".."

function thumbHTML(variant) {
  const cls = `thumb-row thumb-${variant || 'default'}`;
  return `<div class="${cls}">
    <div class="thumb-box"></div><div class="thumb-box"></div>
    <div class="thumb-box"></div><div class="thumb-box"></div>
  </div>`;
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
      <div class="card-thumb">${thumbHTML(t.problems[0]?.thumb)}</div>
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
      <div class="card-thumb">${thumbHTML(p.thumb)}</div>
      <div class="card-name">${p.id}</div>
      <div class="card-meta"><span class="${diffClass(p.difficulty)}">${p.difficulty}</span></div>
    </a>`;
  }).join('');
}
