#!/usr/bin/env python3
"""Generate a problem page from a spec.

Every problem page is the same page: breadcrumb, header, stage, narration,
legend, controls, scrubber, footer. Only the renderer and the copy change.
Generating them keeps 30-odd pages from drifting apart, which is exactly how
the hand-written ones ended up with different bugs.

    python tools/gen_page.py specs/problems.json
"""
import json, os, sys, html

PAGE = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>{title} — DSA Visualized</title>
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="description" content="{blurb_plain}" />
<link rel="stylesheet" href="../../engine/engine.css" />
</head>
<body>

<div class="crumbs">
  <a href="../../index.html">DSA Visualized</a> / <a href="../index.html">{topic}</a> / {title}
</div>

<header>
  <div class="eyebrow">{topic} &nbsp;·&nbsp; {difficulty}</div>
  <h1>{title}</h1>
  <p class="sub">{blurb}</p>
</header>

<div id="stage"{stage_class}></div>
<div id="narration"></div>
{extra_html}

<div class="legend">
{legend}
</div>

<div class="controls">
  <button id="btn-reset" title="reset (R)">⟲ reset</button>
  <button id="btn-back" title="previous step (←)">◀ step</button>
  <button id="btn-play" title="play / pause (space)">▶ play</button>
  <button id="btn-fwd" title="next step (→)">step ▶</button>
</div>
<div class="scrub-wrap"><input type="range" id="scrub" min="0" max="1" value="0" aria-label="scrub steps" /></div>
<div id="progress">step 0 / 0</div>

<footer>
  {footer}<br/>
  Every frame below is printed by <code>solution.cpp</code> into
  <code>steps.json</code> — the picture can't drift from the algorithm.
</footer>

<script src="https://cdnjs.cloudflare.com/ajax/libs/animejs/3.2.1/anime.min.js"></script>
<script src="../../engine/animation-engine.js"></script>
<script src="../../engine/renderers.js"></script>
<script>
  fetch('steps.json').then((r) => r.json()).then((DATA) => {{
    const stage = document.getElementById('stage');
    const narration = document.getElementById('narration');
{setup}
    engine.load(DATA.steps);
    wireControls(engine, {{
      play: document.getElementById('btn-play'),
      fwd: document.getElementById('btn-fwd'),
      back: document.getElementById('btn-back'),
      reset: document.getElementById('btn-reset'),
      progress: document.getElementById('progress'),
      scrub: document.getElementById('scrub'),
    }});
{extra_js}    window.__engine = engine; // handle for tests/geometry-check.html
  }});
</script>

</body>
</html>
"""

CUSTOM_SETUP = """    const r = Renderers.{renderer}(stage, DATA.init);
    const engine = new DSAEngine(null, [], {{
      speed: {speed},
      render: r.render,
      clear: r.clear,
      narrationEl: narration,
    }});"""

ARRAY_SETUP = """    const engine = new DSAEngine(stage, DATA.init.array, {{
      speed: {speed},{variant}
      narrationEl: narration,
    }});"""

README = """# {title}

**{topic} · {difficulty}**

{blurb_plain}

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

{complexity}

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `{renderer}`) |
"""


def legend_html(items):
    out = []
    for label, color in items:
        if color:
            out.append(f'  <span><span class="dot" style="background:var(--{color})"></span> {label}</span>')
        else:
            out.append(f'  <span>{label}</span>')
    return "\n".join(out)


def main(spec_path):
    specs = json.load(open(spec_path, encoding="utf-8"))
    made = []
    for s in specs:
        d = os.path.join(s["topic"], s["title"])
        os.makedirs(d, exist_ok=True)
        if s["renderer"] == "array":
            variant = f'\n      variant: "{s["variant"]}",' if s.get("variant") else ""
            setup = ARRAY_SETUP.format(speed=s.get("speed", 800), variant=variant)
            stage_class = ""
        else:
            setup = CUSTOM_SETUP.format(renderer=s["renderer"], speed=s.get("speed", 800))
            stage_class = ' class="free"'
        page = PAGE.format(
            title=html.escape(s["title"]), topic=html.escape(s["topic"]),
            difficulty=s["difficulty"], blurb=s["blurb"],
            blurb_plain=html.escape(s["blurb"].replace("<code>", "").replace("</code>", "")),
            legend=legend_html(s.get("legend", [])), footer=s.get("footer", ""),
            setup=setup, stage_class=stage_class,
            extra_html=s.get("extraHTML", ""), extra_js=s.get("extraJS", ""))
        open(os.path.join(d, "index.html"), "w", encoding="utf-8", newline="\n").write(page)
        open(os.path.join(d, "README.md"), "w", encoding="utf-8", newline="\n").write(
            README.format(title=s["title"], topic=s["topic"], difficulty=s["difficulty"],
                          blurb_plain=s["blurb"].replace("<code>", "`").replace("</code>", "`"),
                          complexity=s.get("complexity", ""), renderer=s["renderer"]))
        made.append(d)
    print(f"generated {len(made)} pages")
    for m in made:
        print("  " + m)


if __name__ == "__main__":
    main(sys.argv[1])
