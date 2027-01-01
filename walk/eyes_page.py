#!/usr/bin/env python3
"""Writes eyes-wide-open/index.html: every public Eyes Wide Open video with a link to it, and its sources underneath.
The videos and sources are in data/eyes-wide-open.json. Run by hand after changing that file, and after renaming a title."""
import json, os, datetime
from html import escape
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P = lambda *a: os.path.join(ROOT, *a)
D = json.load(open(P('data/eyes-wide-open.json'))); E = {e['id']: e for e in json.load(open(P('data/catalogue.json')))['entries']}
when = lambda d: (lambda x: f'{x:%B} {x.day}, {x.year}')(datetime.date.fromisoformat(d)); h = lambda s: escape(str(s), quote=True)
SHELF = {'monograph': 'nonfiction', 'article': 'articles', 'novel': 'novels', 'screen': 'film-tv'}
def src(i):
    e = E[i]; y = f' ({e["y"]})' if e.get('y') else ''
    return f'<li><a class="t" href="/{SHELF[e["x"]]}/#id={h(i)}">{h(e["t"])}</a>{y}<span class="w">{h(e.get("by", ""))}</span>' + (f'<a class="r" href="{h(e["url"])}" target="_blank" rel="noopener">Read it ↗</a>' if e['x'] == 'article' and e.get('url') else '') + '</li>'
def video(v):
    S = [i for i in v['src'] if i in E]; A = v.get('also', []); u = 'https://www.youtube.com/watch?v=' + v['id']
    return (f'<article class="v" id="v-{h(v["id"])}"><h3><a href="{u}" target="_blank" rel="noopener">{h(v["t"])}</a></h3><p class="m">{when(v["d"])}<a href="{u}" target="_blank" rel="noopener">Watch on YouTube ↗</a></p>'
        + (f'<ul class="s">{"".join(src(i) for i in S)}</ul>' if S else '<p class="none">No sources are listed for this one.</p>' if not A else '')
        + (f'<details><summary>{len(A)} more {"link" if len(A) == 1 else "links"} from the description</summary><ul class="s a">{"".join(f"<li><a href={chr(34)}{h(u)}{chr(34)} target=_blank rel=noopener>{h(t)} ↗</a></li>" for t, u in A)}</ul></details>' if A else '') + '</article>')
V = D['videos']; n = len({i for v in V for i in v['src']}); more = sum(len(v.get('also', [])) for v in V)
desc = f'The sources behind {len(V)} Eyes Wide Open videos, listed under each video: {n} books and articles by theme, from the OSS to the making of modern Japan.'
secs = ''.join(f'<section id="{s["id"]}"><h2>{h(s["t"])}</h2><p class="d">{h(s["d"])}</p>{"".join(video(v) for v in V if v["s"] == s["id"])}</section>' for s in D['sections'])
page = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Eyes Wide Open Sources · Paranoid Reading</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="canonical" href="https://paranoidreading.com/eyes-wide-open/"><meta property="og:site_name" content="Paranoid Reading"><meta property="og:type" content="website"><meta property="og:title" content="Eyes Wide Open Sources · Paranoid Reading"><meta property="og:description" content="{h(desc)}"><meta property="og:url" content="https://paranoidreading.com/eyes-wide-open/"><meta property="og:image" content="https://paranoidreading.com/img/og-card.png"><meta name="twitter:card" content="summary_large_image">
<meta name="description" content="{h(desc)}">
<style>
:root{{color-scheme:dark;--red:var(--c-d7263d,#d7263d);--ink:var(--c-ececec,#ececec);--ink2:var(--c-c8c8c8,#c8c8c8);--gray:var(--c-9a9a9a,#9a9a9a);--line:var(--c-2e2e2e,#2e2e2e);--bg:var(--c-0a0a0a,#0a0a0a)}}
*{{box-sizing:border-box}}html,body{{margin:0}}body{{background:var(--bg);color:var(--ink);font-family:"Inter Tight",Helvetica,Arial,sans-serif;line-height:1.5}}a{{color:var(--red)}}
.ew{{max-width:900px;margin:0 auto;padding:30px 40px 90px;font-size:17px}}.ew h1{{margin:0 0 10px}}.ew .lede{{font-size:19px;color:var(--ink2);margin:0 0 20px;max-width:62ch}}
.ew .tabs{{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}}.ew .tabs a{{border:1px solid var(--line);color:var(--ink);font-weight:700;font-size:15px;line-height:1;padding:13px 15px;text-decoration:none}}.ew .tabs a:hover{{border-color:var(--ink)}}
.ew input{{width:100%;background:none;border:1px solid var(--line);color:var(--ink);font:inherit;padding:11px 14px}}.ew input:focus-visible,.ew a:focus-visible,.ew summary:focus-visible{{outline:2px solid var(--red);outline-offset:2px}}.ew #n{{color:var(--gray);font-size:15px;margin:8px 0 0;min-height:1.5em}}
.ew section{{scroll-margin-top:20px}}.ew h2{{font-size:32px;font-weight:900;letter-spacing:-.02em;margin:44px 0 2px;padding-top:12px;border-top:3px solid var(--red);text-transform:none}}.ew .d{{color:var(--ink2);margin:0 0 8px}}
.ew .v{{padding:20px 0;border-bottom:1px solid var(--line);scroll-margin-top:20px}}.ew .v:target{{border-left:3px solid var(--red);padding-left:16px}}.ew h3{{font-size:21px;font-weight:800;line-height:1.25;margin:0 0 4px;text-transform:none;text-wrap:balance}}.ew h3 a{{color:var(--ink);text-decoration:none}}.ew h3 a:hover{{color:var(--red)}}
.ew .m{{color:var(--gray);font-size:15px;margin:0 0 10px}}.ew .m a{{margin-left:16px;font-weight:700}}.ew .none{{color:var(--gray);margin:0;font-size:16px}}
.ew ul.s{{list-style:none;margin:0;padding:0}}.ew ul.s li{{padding:6px 0;line-height:1.4}}.ew .t{{color:var(--ink);font-weight:600;text-decoration-color:var(--line);text-underline-offset:3px}}.ew .t:hover{{color:var(--red)}}.ew .w{{color:var(--gray);margin-left:10px}}.ew .r{{font-size:15px;margin-left:12px;white-space:nowrap}}
.ew details{{margin-top:8px}}.ew summary{{cursor:pointer;color:var(--gray);font-size:15.5px;font-weight:600;padding:6px 0}}.ew summary:hover{{color:var(--ink)}}.ew ul.a{{font-size:15.5px;padding-left:16px}}.ew ul.a a{{color:var(--ink2);overflow-wrap:anywhere}}.ew [hidden]{{display:none}}
@media(max-width:700px){{.ew{{padding:20px 16px 60px}}.ew .w{{display:block;margin:0}}.ew .r{{margin-left:0}}}}
</style>
<!--pr-shell--><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter+Tight:ital,wght@0,400;0,600;0,800;0,900;1,400&display=swap" rel="stylesheet"><link rel="stylesheet" href="/assets/pr-theme.css"><link rel="stylesheet" href="/assets/pr-shell.css"><style></style><!--/pr-shell-->
</head>
<body><script src="/assets/pr-shell.js"></script>
<main class="ew">
<h1>Eyes Wide Open</h1>
<p class="lede">The sources behind {len(V)} videos from the <a href="https://www.youtube.com/@eyes_wideopen" target="_blank" rel="noopener">Eyes Wide Open</a> YouTube channel, taken from the video descriptions. {n} books and articles are on file here, and the rest are linked. You can also walk the shelves in the <a href="/walk/">3D library</a>.</p>
<nav class="tabs" aria-label="Themes">{"".join(f'<a href="#{s["id"]}">{h(s["t"])}</a>' for s in D['sections'])}</nav>
<label class="x-sr" for="q" style="position:absolute;left:-9999px">Search videos and sources</label><input id="q" type="search" placeholder="Search by video, title or author"><p id="n" aria-live="polite"></p>
{secs}
<p style="margin-top:34px;color:var(--gray)">A fan's list. Paranoid Reading is not run by or connected to Eyes Wide Open.</p>
</main>
<script>
const q = document.getElementById('q'), V = [...document.querySelectorAll('.v')].map(e => [e, e.textContent.toLowerCase()]), S = [...document.querySelectorAll('.ew section')];
q.oninput = () => {{ const w = q.value.toLowerCase().trim().split(/\\s+/).filter(Boolean); let n = 0; for (const [e, t] of V) {{ const on = w.every(x => t.includes(x)); e.hidden = !on; n += on; }} for (const s of S) s.hidden = !s.querySelector('.v:not([hidden])'); document.getElementById('n').textContent = w.length ? (n ? n + (n === 1 ? ' video' : ' videos') : 'No video or source matches that.') : ''; }};
</script>
</body>
</html>
'''
os.makedirs(P('eyes-wide-open'), exist_ok=True); open(P('eyes-wide-open/index.html'), 'w').write(page); print(len(V), 'videos', n, 'sources', more, 'further links')
