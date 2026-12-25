"""Build the site: the course home page and one page per concept.

    python tools/build.py

Reads concepts/curriculum.json (modules in order, each listing concept ids) and, for every concept,
concepts/<module>/<id>.json (the lesson text). The animation logic lives next to it in <id>.js and is loaded by
the page; this script only writes HTML. Output: index.html and learn/<module>/<id>/index.html.
"""
import html
import json
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CON = ROOT / "concepts"
OUT = ROOT / "learn"
SITE_URL = "https://jsa-masterchief.github.io/DSA-Visualized/"
REPO = "https://github.com/JSA-Masterchief/DSA-Visualized"
E = html.escape
FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
         '<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;1,9..144,400;1,9..144,500'
         '&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">')
LOGO = ('<svg viewBox="0 0 24 24" fill="none" stroke="#c9a45c" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="5" r="2.4"/>'
        '<circle cx="6" cy="17" r="2.4"/><circle cx="18" cy="17" r="2.4"/><path d="M10.8 7.1 7.2 14.9M13.2 7.1l3.6 7.8"/></svg>')
ICONS = {
    "first": '<svg viewBox="0 0 24 24"><path d="M6 5h2v14H6zM20 5v14l-10-7z"/></svg>',
    "prev": '<svg viewBox="0 0 24 24"><path d="M17 5v14L7 12z"/></svg>',
    "play": '<svg class="i-play" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg><svg class="i-pause" viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',
    "next": '<svg viewBox="0 0 24 24"><path d="M7 5v14l10-7z"/></svg>',
    "last": '<svg viewBox="0 0 24 24"><path d="M16 5h2v14h-2zM4 5v14l10-7z"/></svg>',
}


def head(title, desc, depth, path):
    up = "../" * depth
    return (f'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>{E(title)}</title><meta name="description" content="{E(desc)}"><link rel="canonical" href="{SITE_URL}{path}">'
            f'<meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{SITE_URL}{path}">'
            f'<meta name="theme-color" content="#09090b"><link rel="icon" href="{up}engine/favicon.svg">{FONTS}'
            f'<link rel="stylesheet" href="{up}engine/style.css"></head>')


def bar(depth, total):
    up = "../" * depth
    return (f'<header class="bar"><div class="wrap"><a class="brand" href="{up}">{LOGO}DSA Visualized</a><nav>'
            f'<a href="{up}#course">Course</a><a class="prog-pill" href="{up}#course" title="Your progress"><i><b></b></i><span class="prog-n">0 / {total}</span></a>'
            f'<a href="{REPO}">GitHub</a></nav></div></header>')


FOOT = (f'<footer><div class="wrap"><span>DSA Visualized · every animation runs the real algorithm in your browser · code MIT</span>'
        f'<a href="{REPO}">Source on GitHub</a></div></footer>')

PROGRESS_JS = """<script>
(()=>{let d={};try{d=JSON.parse(localStorage.getItem('dsa-done')||'{}')}catch{}
const n=Object.keys(d).filter(k=>d[k]).length,t=%d;
document.querySelectorAll('.prog-n').forEach(e=>e.textContent=n+' / '+t);
document.querySelectorAll('.prog-pill i b,.big-prog .track b').forEach(e=>e.style.setProperty('--p',(n/t*100)+'%%'));
document.querySelectorAll('.big-prog span').forEach(e=>e.textContent=n+' of '+t+' concepts done');
document.querySelectorAll('[data-cid]').forEach(e=>e.classList.toggle('is-done',!!d[e.dataset.cid]));})();
</script>"""


def load():
    cur = json.loads((CON / "curriculum.json").read_text(encoding="utf-8"))
    mods = []
    for m in cur["modules"]:
        items = []
        for cid in m["concepts"]:
            meta_p = CON / m["id"] / f"{cid}.json"
            js_p = CON / m["id"] / f"{cid}.js"
            if not meta_p.exists() or not js_p.exists():
                continue                      # planned but not written yet
            meta = json.loads(meta_p.read_text(encoding="utf-8"))
            meta.update(id=cid, module=m["id"])
            items.append(meta)
        mods.append(dict(m, items=items))
    return mods


def concept_page(c, mod, prev, nxt, total, number):
    cid, mid = c["id"], mod["id"]
    path = f"learn/{mid}/{cid}/"
    cx = "".join(f"<tr><td>{E(k)}</td><td>{E(v)}</td></tr>" for k, v in c.get("complexity", []))
    steps = "".join(f"<li>{s}</li>" for s in c.get("steps", []))          # steps may contain <b> emphasis
    when = "".join(f"<li>{s}</li>" for s in c.get("when", []))
    pitfalls = "".join(f"<li>{s}</li>" for s in c.get("pitfalls", []))
    tags = "".join(f'<span class="tag">{t}</span>' for t in c.get("tags", []))
    pn = ""
    if prev:
        pn += f'<a href="../../{prev["module"]}/{prev["id"]}/">← {E(prev["title"])}</a>'
    if nxt:
        pn += f'<a href="../../{nxt["module"]}/{nxt["id"]}/">{E(nxt["title"])} →</a>'
    page = head(f"{c['title']}: animated, step by step · DSA Visualized", c["summary"], 3, path)
    page += f"""<body>{bar(3, total)}<main class="wrap">
<div class="crumbs"><a href="../../../">Course</a> / <a href="../../../#{mid}">{E(mod['title'])}</a> / {E(c['title'])}</div>
<div class="c-head"><div><div class="eyebrow"><b>●</b> {E(mod['title'])} · {number:02d}</div><h1>{E(c['title'])}</h1><p>{E(c['summary'])}</p>
<div class="tags">{tags}</div></div></div>
<div class="lab lab-root" tabindex="-1">
<div class="card stage-card"><div class="stage"><svg role="img" aria-label="Animation of {E(c['title'])}" preserveAspectRatio="xMidYMid meet"></svg></div>
<div class="caption" aria-live="polite"></div>
<div class="controls"><button class="cbtn first" type="button" aria-label="Back to the start">{ICONS['first']}</button>
<button class="cbtn prev" type="button" aria-label="Previous step">{ICONS['prev']}</button>
<button class="cbtn play" type="button" aria-label="Play">{ICONS['play']}</button>
<button class="cbtn next" type="button" aria-label="Next step">{ICONS['next']}</button>
<button class="cbtn last" type="button" aria-label="Jump to the end">{ICONS['last']}</button>
<input class="scrub" type="range" min="0" max="0" value="0" aria-label="Step"><span class="count"></span>
<select class="speed" aria-label="Speed"></select></div>
<div class="legend"></div></div>
<div class="side">
<div class="card code-card"><div class="code-top"><h2>Code</h2><div class="code-tabs" role="group" aria-label="Language"></div></div><pre class="code-body"></pre></div>
<div class="card vars-card"><h2>Variables</h2><div class="vars"></div></div>
<div class="card input-card"><h2>Try your own</h2>
<form class="input-form"><input class="input-text" aria-label="Input" spellcheck="false"><button class="ibtn primary" type="submit">Run</button></form>
<div class="input-row"><button class="ibtn random" type="button">Random</button><label>size <input class="size" type="range"><span class="size-v"></span></label><select class="presets" aria-label="Examples"></select></div>
<p class="input-help">{E(c.get('inputHelp', ''))}</p><p class="input-err" hidden></p></div>
</div></div>
<div class="learn">
<section class="card"><h2>How it works</h2><ol>{steps}</ol>{('<h2 style="margin-top:22px">When to use it</h2><ul>' + when + '</ul>') if when else ''}</section>
<section class="card"><h2>Cost</h2><table class="cx"><thead><tr><th>Case</th><th>Time / space</th></tr></thead><tbody>{cx}</tbody></table>
{('<h2 style="margin-top:22px">Watch out for</h2><ul>' + pitfalls + '</ul>') if pitfalls else ''}</section>
</div>
<div class="card complete"><button class="done-btn" type="button" aria-pressed="false">Mark as complete</button><div class="pn">{pn}</div></div>
</main>{FOOT}
<script type="module">
import {{ mount }} from '../../../engine/player.js';
import concept from '../../../concepts/{mid}/{cid}.js';
mount(document.querySelector('.lab-root'), concept);
const b = document.querySelector('.done-btn'), key = '{mid}/{cid}';
let d = {{}}; try {{ d = JSON.parse(localStorage.getItem('dsa-done') || '{{}}'); }} catch {{}}
const paint = () => {{ b.setAttribute('aria-pressed', String(!!d[key])); b.textContent = d[key] ? '✓ Completed' : 'Mark as complete'; }};
paint();
b.onclick = () => {{ d[key] = !d[key]; try {{ localStorage.setItem('dsa-done', JSON.stringify(d)); }} catch {{}} paint(); location.reload(); }};
</script>{PROGRESS_JS % total}</body></html>"""
    out = OUT / mid / cid
    out.mkdir(parents=True, exist_ok=True)
    (out / "index.html").write_text(page, encoding="utf-8")


DEMOS = [{"src": "../concepts/graphs/dijkstra.js", "title": "Dijkstra's shortest paths"},
         {"src": "../concepts/trees/avl-tree.js", "title": "AVL tree rotations"},
         {"src": "../concepts/sorting/bubble-sort.js", "title": "Bubble sort"}]


def home(mods, total):
    flat = [(m, c) for m in mods for c in m["items"]]
    first = f'learn/{flat[0][0]["id"]}/{flat[0][1]["id"]}/' if flat else "#course"
    first_title = flat[0][1]["title"] if flat else "the course"
    blocks = []
    for k, m in enumerate(mods, 1):
        if not m["items"]:
            continue
        cards = "".join(
            f'<a class="ccard" data-cid="{m["id"]}/{c["id"]}" href="learn/{m["id"]}/{c["id"]}/"><span class="tick">✓</span>'
            f'<b>{E(c["title"])}</b><p>{E(c["summary"])}</p><span class="meta"><span>{E(c.get("level", ""))}</span></span></a>'
            for c in m["items"])
        blocks.append(f'<section class="module" id="{m["id"]}"><div class="module-head"><h2><em>{k:02d}</em>{E(m["title"])}</h2>'
                      f'<span>{len(m["items"])} concept{"s" if len(m["items"]) != 1 else ""}</span></div><p>{E(m.get("blurb", ""))}</p><div class="cgrid">{cards}</div></section>')
    page = head("DSA Visualized: every data structure and algorithm, animated", f"A complete, finishable course of {total} data structures and algorithms. Each one is animated step by step from the real code, with your own inputs.", 0, "")
    page += f"""<body>{bar(0, total)}<main class="wrap">
<section class="hero"><div class="hero-grid"><div><div class="eyebrow"><b>●</b> A complete course · {len(mods)} modules · {total} concepts</div>
<h1>Watch the algorithm<br><span>think.</span></h1>
<p>Every core data structure and algorithm, animated from the code that runs it. Type your own input, step forward and back, and see the exact line doing the work.</p>
<div class="big-prog"><div class="track"><b></b></div><span>0 of {total} concepts done</span></div>
<a class="start-btn" href="{first}">Start with {first_title} →</a></div>
<div class="card demo"><div class="demo-top"><span class="demo-dot"></span><span class="demo-title"></span></div><div class="demo-stage"><svg role="img" aria-label="Live algorithm animation" preserveAspectRatio="xMidYMid meet"></svg></div><p class="demo-cap" aria-live="off"></p></div>
</div></section>
<div id="course">{''.join(blocks)}</div></main>{FOOT}{PROGRESS_JS % total}
<script type="module">import {{ mountDemo }} from './engine/demo.js';
mountDemo(document.querySelector('.demo'), {json.dumps(DEMOS)});</script></body></html>"""
    (ROOT / "index.html").write_text(page, encoding="utf-8")


def main():
    mods = load()
    flat = [(m, c) for m in mods for c in m["items"]]
    total = len(flat)
    if OUT.exists():
        shutil.rmtree(OUT)
    for k, (m, c) in enumerate(flat):
        prev = flat[k - 1][1] if k else None
        nxt = flat[k + 1][1] if k + 1 < len(flat) else None
        number = m["items"].index(c) + 1
        concept_page(c, m, prev, nxt, total, number)
    home(mods, total)
    (ROOT / "engine" / "favicon.svg").write_text(LOGO.replace('aria-hidden="true"', 'xmlns="http://www.w3.org/2000/svg"'), encoding="utf-8")
    urls = [SITE_URL] + [f"{SITE_URL}learn/{m['id']}/{c['id']}/" for m, c in flat]
    (ROOT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
                                      + "".join(f"<url><loc>{u}</loc></url>" for u in urls) + "</urlset>", encoding="utf-8")
    readme = ROOT / "README.md"
    if readme.exists():
        nl = "\n"
        rows = nl.join(f"| **{m['title']}** | {len(m['items'])} | " + ", ".join(f"[{c['title']}](https://jsa-masterchief.github.io/DSA-Visualized/learn/{m['id']}/{c['id']}/)" for c in m["items"]) + " |"
                       for m in mods if m["items"])
        table = f"**{total} concepts in {sum(1 for m in mods if m['items'])} modules.**{nl}{nl}| Module | # | Concepts |{nl}|---|---|---|{nl}{rows}"
        t = readme.read_text(encoding="utf-8")
        a, b = t.index("<!-- course:start -->"), t.index("<!-- course:end -->")
        readme.write_text(t[:a] + "<!-- course:start -->" + nl + table + nl + t[b:], encoding="utf-8")
    print(f"built {total} concept pages in {len(mods)} modules")


if __name__ == "__main__":
    main()
