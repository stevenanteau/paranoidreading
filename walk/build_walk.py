#!/usr/bin/env python3
"""Rebuilds the walkable library from the live catalogue and Steven's Pagebound shelf.
     python3 walk/fetch_pagebound.py   (optional: newest reads, scores and reviews)
     python3 walk/fetch_covers.py      (optional: large covers from Open Library)
     python3 walk/build_walk.py
Reads  data/catalogue.json, data/covers.json, img/covers/, index.html (monthly picks), walk/pagebound.json,
       walk/mine/ and walk/big/ (large covers, not kept in the repo; the two fetch scripts bring them back)
Writes walk/library.json, walk/atlas-N.webp (shelf covers) and walk/large-N.webp (covers in the hand)"""
import json, re, glob, os, html, zlib, collections, unicodedata
from PIL import Image, ImageDraw, ImageFont, ImageOps
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)
cat = json.load(open(P('data/catalogue.json'))); covers = json.load(open(P('data/covers.json')))
topics = {t['id']: t for t in cat['topics']}; order = {t['id']: i for i, t in enumerate(cat['topics'])}
fams = cat['families']
CW, CH, SIZE, COLS, ROWS = 170, 256, 2048, 12, 8
FONT = next((f for f in ['/usr/share/fonts/opentype/inter/InterDisplay-Black.otf',
                         '/System/Library/Fonts/Helvetica.ttc', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'] if os.path.exists(f)), None)
MINT = 6      # a topic needs this many books to earn its own shelf sign

def shelve(kind):
    es = [e for e in cat['entries'] if e['x'] == kind and e.get('pending') != 1]
    groups = collections.OrderedDict()
    if kind == 'screen':
        for f in fams:
            g = [e for e in es if topics[e['tp'][0]]['family'] == f]
            if g: groups[f] = g
        small = [k for k in groups if len(groups[k]) < MINT]
        for k in small: groups['Fiction and Genre'].extend(groups.pop(k))
        return groups
    keep = {k for k, n in collections.Counter(e['tp'][0] for e in es).items() if n >= MINT}
    got = collections.defaultdict(list); rest = []
    for e in es:
        t = next((t for t in e['tp'] if t in keep), None)
        (got[t] if t else rest).append(e)
    famrank = {f: i for i, f in enumerate(fams)}
    if kind == 'novel': famrank['Fiction and Genre'] = -1; famrank['Forms and Traditions'] = 90
    for t in sorted(got, key=lambda t: (famrank[topics[t]['family']], order[t])): groups[topics[t]['label']] = got[t]
    if rest: groups['Loose Files'] = rest
    return groups

def surname(e):
    by = re.sub(r'^(Dir\.|Created by|Ed\.)\s*', '', e.get('by') or 'zz')
    by = re.split(r',| and | & ', by)[0].strip().split(' ')
    return unicodedata.normalize('NFKD', by[-1]).lower(), e.get('y') or 9999

import sys; sys.path.insert(0, P('walk')); from paper_covers import cover as paper_cover, spiral, halftone
AQUINO = {'z-E67LPDIG': ((spiral, 9, 1), '1980, with Vallely'), 'z-GKZRJN58': ((halftone, 3, 1), '1987')}      # on display in the warehouse: cover, line on the plinth
CLOTH = [((22,22,22),(236,236,236),(215,38,61)), ((125,22,34),(236,236,236),(10,10,10)), ((228,228,228),(14,14,14),(215,38,61)),
         ((58,58,60),(240,240,240),(215,38,61)), ((215,38,61),(12,12,12),(12,12,12))]
def font(s): return ImageFont.truetype(FONT, s) if FONT else ImageFont.load_default()
def wrap(d, text, f, w):
    out, cur = [], ''
    for word in text.split():
        t = (cur + ' ' + word).strip()
        if d.textlength(t, font=f) <= w or not cur: cur = t
        else: out.append(cur); cur = word
    return out + [cur]
def placeholder(e, k=1, folder=False):
    if e.get('ap') or e['id'] in AQUINO:
        return paper_cover(e, AQUINO.get(e['id'], (None, None))[0], 'ACADEMIC PAPER' if e.get('ap') else 'ARMY PAPER').resize((round(170 * k), round(256 * k)), Image.LANCZOS)
    if folder: return casefile(e, k)
    CW, CH = 170 * k, 256 * k; px = lambda v: round(v * k)
    bg, fg, ac = CLOTH[zlib.crc32(e['id'].encode()) % len(CLOTH)]
    im = Image.new('RGB', (px(170), px(256)), bg); d = ImageDraw.Draw(im); M = px(13)
    title = e['t'].split(':')[0] if len(e['t']) > 60 else e['t']
    for s in range(px(30), px(10), -1):
        f = font(s); L = wrap(d, title.upper(), f, CW - 2 * M)
        if len(L) * s * 1.02 < 150 * k and max(d.textlength(l, font=f) for l in L) <= CW - 2 * M: break
    L = L[:9]; d.rectangle((M, px(14), CW - M, px(18)), fill=ac); y = px(28)
    for l in L: d.text((M, y), l, font=f, fill=fg); y += int(s * 1.02)
    f2 = font(px(12)); by = re.sub(r'^(Dir\.|Created by)\s*', '', e.get('by') or '')
    B = wrap(d, by, f2, CW - 2 * M)[:3] if by else []; y = CH - px(16) - px(14) * len(B)
    for l in B: d.text((M, y), l, font=f2, fill=fg); y += px(14)
    return im
MONO = next((f for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf', '/System/Library/Fonts/Menlo.ttc'] if os.path.exists(f)), FONT)
def casefile(e, k):
    px = lambda v: round(v * k); tone = [(188, 194, 196), (172, 180, 184), (201, 205, 205), (158, 168, 173)][zlib.crc32(e['id'].encode()) % 4]
    im = Image.new('RGB', (px(170), px(256)), (20, 22, 23)); d = ImageDraw.Draw(im); off = zlib.crc32(e['t'].encode()) % 3 * 34
    d.rounded_rectangle((px(8 + off), 0, px(78 + off), px(30)), px(5), fill=tone); d.rectangle((0, px(14), px(170), px(256)), fill=tone)
    d.rectangle((px(14), px(34), px(156), px(178)), fill=(240, 242, 242)); ink = (22, 24, 26); red = (176, 24, 44)
    for s in range(px(17), px(7), -1):
        f = ImageFont.truetype(MONO, s); L = wrap(d, e['t'], f, px(126))
        if len(L) * s * 1.18 < px(106) and max(d.textlength(l, font=f) for l in L) <= px(126): break
    y = px(42)
    for l in L[:12]: d.text((px(22), y), l, font=f, fill=ink); y += int(s * 1.18)
    f = ImageFont.truetype(MONO, px(8)); y = px(152); who = ', '.join(str(x) for x in (e.get('by'), e.get('y')) if x)
    for l in wrap(d, who, f, px(128))[:2]: d.text((px(22), y), l, font=f, fill=(70, 74, 78)); y += px(11)
    g = (e.get('grade') or e.get('k') or 'File').upper(); f = ImageFont.truetype(MONO, px(11 if len(g) < 15 else 8)); w = d.textlength(g, font=f)
    st = Image.new('RGBA', (int(w) + px(14), px(24)), (0, 0, 0, 0)); q = ImageDraw.Draw(st); q.rectangle((px(1), px(1), st.width - px(2), px(22)), outline=red + (235,), width=max(1, px(2))); q.text((px(7), px(6)), g, font=f, fill=red + (235,))
    st = st.rotate(7, expand=True, resample=Image.BICUBIC); im.paste(st, (px(85) - st.width // 2, px(205) - st.height // 2), st); return im

for f in glob.glob(P('walk/atlas-*.webp')) + glob.glob(P('walk/small-*.webp')) + glob.glob(P('walk/large-*.webp')) + glob.glob(P('walk/gallery-*.webp')): os.remove(f)
MINE = json.load(open(P('walk/pagebound.json'))) if os.path.exists(P('walk/pagebound.json')) else []
# Steven wants no self help anywhere in the library, no matter what. Pagebound's labels catch most of it, the words below catch titles
# it has not labelled, and a book with no labels fetched yet waits until the next night.
SELF_LABEL = {'Self-Help', 'Personal Development', 'Productivity'}
SELF_TITLE = re.compile(r"\b(ikigai|kaizen|lykke|lagom|hygge|morning routine|habits?|productivity|self.help|self.improvement|mindset|life.changing|how to win friends|clean house & mind)\b", re.I)
self_help = lambda b: bool(SELF_LABEL & set(b.get('tags') or [])) or bool(SELF_TITLE.search(b['t'])) or 'tags' not in b
OUT = [b['t'] for b in MINE if self_help(b)]; MINE = [b for b in MINE if not self_help(b)]; print('Kept out:', '; '.join(OUT))
norm = lambda t: re.sub(r'[^a-z0-9 ]', '', unicodedata.normalize('NFKD', t or '').encode('ascii', 'ignore').decode().lower()).strip()
short = lambda t: re.sub(r'^(the|a|an) ', '', norm(re.split(r'[:(]|, or', t)[0]))
last = lambda a: (norm(re.split(r',| and | & ', a or '')[0]).split(' ') or [''])[-1]
mine_by = {(short(b['t']), last(b['by'])): b for b in MINE}
def his(e): return mine_by.get((short(e['t']), last(e.get('by')))) if e['x'] != 'screen' else None
cat_by = {(short(e['t']), last(e.get('by'))): e for e in cat['entries'] if e['x'] in ('novel', 'monograph') and e.get('pending') != 1}

out, sections, sheet, n, used, hi = [], [], None, 0, 0, []
index = {}
def save_sheet(k):                                                 # a sheet, and a small copy that loads first
    sheet.save(P(f'walk/atlas-{k}.webp'), quality=84, method=6); sheet.resize((512, 512), Image.LANCZOS).save(P(f'walk/small-{k}.webp'), quality=72, method=6)
def shelf(row, src, e, folder=False):                              # adds one book to the shelf sheets
    global sheet, n, used
    if n % (COLS * ROWS) == 0:
        if sheet: save_sheet(n // 96 - 1)
        sheet = Image.new('RGB', (SIZE, SIZE), (12, 12, 12))
    if src:
        im = Image.open(src).convert('RGB'); r = max(.5, min(1.0, im.width / im.height))
        if im.width > 230: hi.append((n, src, r))
        w, h = (CW, round(CW / r)) if r > CW / CH else (round(CH * r), CH)
        im = ImageOps.fit(im, (w, h), Image.LANCZOS); used += 1
    else: im = placeholder(e, 1, folder); w, h = CW, CH; row['ph'] = 1; hi.append((n, placeholder(e, 2.34, folder), CW / CH))
    c = n % 96; sheet.paste(im, ((c % COLS) * CW, (c // COLS) * CH))
    row.update(w=w, h=h, c='%02x%02x%02x' % im.crop((0, 0, 6, h)).resize((1, 1), Image.BOX).getpixel((0, 0))); out.append(row); n += 1
def first(*ps): return next((p for p in ps if os.path.isfile(p)), None)

for kind, label, path in (('novel', 'Fiction', 'novels'), ('monograph', 'Non-Fiction', 'nonfiction'), ('screen', 'Film and TV', 'film-tv')):
    sec = {'label': label, 'path': path, 'topics': []}
    for name, es in shelve(kind).items():
        es.sort(key=surname); sec['topics'].append([name, len(es)])
        for e in es:
            m = his(e); index[e['id']] = n
            row = dict(id=e['id'], t=e['t'], by=e.get('by', ''), y=e.get('y'), k=e['k'], s=e['s'], tg=(e.get('tg') or [])[:8], tp=[topics[t]['label'] for t in e['tp']])
            if e.get('pl'): row['pl'] = sorted({p['n'] for p in e['pl']})
            if e.get('note'): row['note'] = e['note']
            shelf(row, first(P('walk/big', e['id'] + '.jpg'), P('img/covers', covers.get(e['id'], '-')), P('walk/mine', (m or {}).get('id', '-') + '.jpg')), e)
    sections.append(sec)

SYN = json.load(open(P('walk/synopses.json'))) if os.path.exists(P('walk/synopses.json')) else {}    # short synopses for his reads that are not in the catalogue
def mine_row(b, e, rid, d=''):
    row = dict(id=rid, mid=b['id'], t=b['t'], by=b['by'] or '', y=(e or {}).get('y') or b.get('y'), k=(e or {}).get('k', 'Book'), s=(e or {}).get('s') or SYN.get(b['t'], ''), tg=((e or {}).get('tg') or [])[:8], sc=b['sc'])
    if d or b['fin']: row['d'] = d or b['fin'][-1]
    if b['rv']: row['rv'] = b['rv']
    if any(b.get('sub') or []): row['sub'] = b['sub']
    if e: row['cat'] = [e['id'], {'novel': 'novels', 'monograph': 'nonfiction'}[e['x']]]
    if e and e.get('pl'): row['pl'] = sorted({p['n'] for p in e['pl']})
    return row

# ---------- one floor for each of these years, newest first ----------
YEARS = sorted({d[:4] for b in MINE for d in b['fin'] if d >= '2025'}, reverse=True)   # a floor for every year since 2025; a new one opens with the first book he finishes in it
QUOTES = {'2026': ('One of my most rewarding reads of all time.', 'Stoner'), '2025': ('From page one to whatever the hell the last page was, Absurdistan hit perfectly for me.', 'Absurdistan')}
MONTHS = 'January February March April May June July August September October November December'.split()
reads = collections.defaultdict(dict)
for b in MINE:
    for d in b['fin']:
        if d[:4] in YEARS: reads[d[:4]][b['id']] = (d, b)   # a reread in the same year keeps its last date
floors = []
for y in sorted(reads, reverse=True):
    L = sorted(reads[y].values(), key=lambda x: (x[0] or '9', norm(x[1]['t']))); groups = collections.OrderedDict()
    for d, b in L: groups.setdefault(MONTHS[int(d[5:7]) - 1], []).append((d, b))
    sc = [b['sc'] for _, b in L if b['sc'] is not None]
    fl = dict(label=y, topics=[[k, len(g)] for k, g in groups.items()], n=len(L), avg=round(sum(sc) / len(sc), 1) if sc else None, quote=QUOTES.get(y), start=n)
    for k, g in groups.items():
        for d, b in g:
            e = cat_by.get((short(b['t']), last(b['by'])))
            row = mine_row(b, e, f"my-{y.lower()}-{b['id'][:8]}", d)
            shelf(row, first(P('walk/mine', b['id'] + '.jpg')), dict(id=b['id'], t=b['t'], by=b['by']))
    best = sorted(range(fl['start'], n), key=lambda i: (-(out[i]['sc'] or 0), -sum(x or 0 for x in out[i].get('sub', [])), -len(out[i].get('rv', ''))))
    fl['best'] = best[:2]; floors.append(fl)
for e in cat['entries']:                             # his review also sits on the library's copy
    m = his(e)
    if m and e['id'] in index: out[index[e['id']]]['his'] = {k: m[k] for k in ('sc', 'sub', 'rv') if m.get(k)}

# ---------- a room for each recommendation list ----------
ROOMS = {'TrueAnon': 'backroom', 'Death Is Just Around the Corner': 'parlour', 'William T. Vollmann': 'boxcar', 'Ali Winston': 'rooftop', 'Plastic Pills': 'pharmacy',
         '4th Reich Archaeology': 'dig', 'Ghost Stories for the End of the World': 'graveyard', 'Matt Christman': 'backyard', 'Eyes Wide Open': 'screens', 'The Brabant Killers': 'brabant'}
front = html.unescape(open(P('index.html')).read()); blurbs = dict(re.findall(r'x-list-card"><span class="x-pl">(.*?)</span><h3>.*?</h3><p>(.*?)</p>', front))
where = [(s['label'], t) for s in sections for t, k in s['topics'] for _ in range(k)]
rooms, shown = [], set()
for name, look in ROOMS.items():
    it = [i for i in range(len(where)) if name in out[i].get('pl', [])]; groups = collections.OrderedDict()
    for i in it: groups.setdefault(where[i][1] if len(it) > 100 else where[i][0], []).append(i)
    small = [g for g in groups if len(it) > 100 and len(groups[g]) < 9]; rest = [i for g in small for i in groups.pop(g)]
    if rest: groups['And the rest'] = rest
    items = [i for g in groups.values() for i in g]
    best = sorted(items, key=lambda i: (i in shown, -len(out[i]['pl']), 'ph' in out[i], -len(out[i].get('tg', []))))[:2]
    shown.update(best); rooms.append(dict(label=name, look=look, topics=[[g, len(v)] for g, v in groups.items()], items=items, n=len(items), best=best, blurb=blurbs.get(name, '')))

# ---------- Steven's Picks: everything he scored 4.5 or more ----------
extra = []                                           # titles that live only in a room
def group(label, rows): extra.append(dict(label=label, topics=[[label, len(rows)]])); return rows
NOT_PICKS = ('Bossypants', 'On Writing: A Memoir', 'Discipline with Dignity')   # Steven took these out of the room on Jan 1, 2027, and everything by Joseph P. Farrell
top = sorted([b for b in MINE if (b['sc'] or 0) >= 4.5 and not b['t'].startswith(NOT_PICKS) and 'Farrell' not in (b['by'] or '')], key=lambda b: (-b['sc'], last(b['by']), norm(b['t']))); at, lone = {}, []
for f in reversed(floors):
    for i in range(f['start'], f['start'] + f['n']): at[out[i]['mid']] = i
for b in top:
    if b['id'] in at: continue
    e = cat_by.get((short(b['t']), last(b['by']))); at[b['id']] = n; lone.append(b)
    shelf(mine_row(b, e, 'pick-' + b['id'][:8]), first(P('walk/mine', b['id'] + '.jpg')), dict(id=b['id'], t=b['t'], by=b['by']))
group("Steven\u2019s Picks", lone); five = [at[b['id']] for b in top if b['sc'] == 5]; near = [at[b['id']] for b in top if b['sc'] < 5]
best = sorted(five, key=lambda i: (-sum(x or 0 for x in out[i].get('sub', [])), -len(out[i].get('rv', ''))))[:2]
rooms.append(dict(label="Steven\u2019s Picks", look='study', topics=[['Five stars', len(five)], ['Four and a half stars', len(near)]], items=five + near, n=len(top), best=best, kind='picks', unit='books scored 4.5 or higher',
    blurb='Books I have scored four and a half stars or higher. Pick one up to read what I said about it.'))

# ---------- the gallery: public videos from the channel ----------
YT = json.load(open(P('walk/youtube.json'))) if os.path.exists(P('walk/youtube.json')) else []; art = []
L = [v for v in YT if os.path.exists(P('walk/yt', v['id'] + '.jpg'))]
if L:
    w, h, cols = 640, 360, 3; rows_ = -(-len(L) // cols); sh = Image.new('RGB', (w * cols, h * rows_))
    for q, v in enumerate(L):
        im = Image.open(P('walk/yt', v['id'] + '.jpg')).convert('RGB'); sh.paste(ImageOps.fit(im, (w, h), Image.LANCZOS), (q % cols * w, q // cols * h))
        art.append({**v, 'uv': [0, q % cols / cols, 1 - (q // cols + 1) / rows_, 1 / cols, 1 / rows_]})
    sh.save(P('walk/gallery-0.webp'), quality=86, method=6)
rooms.append(dict(label='YouTube Gallery', look='gallery', topics=[], items=[], n=len(art), best=[], kind='gallery', unit='videos', art=art, blurb=''))

# ---------- behind the locked door: the Gladio dossier, then the articles ----------
src = open(P('dossiers/gladio/index.html')).read(); SEC = json.loads(re.search(r'const SECTIONS = (\[.*?\]);\s*\n', src, re.S)[1]); DOS = json.loads(re.search(r'const ENTRIES = (\[.*?\]);\s*\n', src, re.S)[1])
known = {short(e['t']): index[e['id']] for e in cat['entries'] if e['id'] in index}; art_by = {e['id']: e for e in cat['entries'] if e['x'] == 'article' and e.get('pending') != 1}; art_t = {norm(e['t']): e for e in art_by.values()}; done, papers, loose = {}, [], []
def paper(e, d=None):
    done[e['id']] = n; papers.append(e); row = dict(id=e['id'], t=e['t'], by=e.get('by', ''), y=e.get('y'), k=e['k'], s=e['s'], tg=(e.get('tg') or [])[:8], src=1)
    for a in ('url', 'doi'):
        if e.get(a): row[a] = e[a]
    if e.get('pl'): row['pl'] = sorted({p['n'] for p in e['pl']})
    if e.get('ap'): row.update({'ap': 1, 'from': e.get('src') or '', 'pub': (e.get('bk') or e.get('src') or '').split(', vol')[0].split('. vol')[0].split(', no.')[0][:90]})
    if e.get('bk'): row['bk'] = e['bk']
    if d: row.update(note=d['note'], grade=d['grade'])
    shelf(row, None, {**e, 'grade': d and d['grade']}, True)
held, left = collections.OrderedDict(), []
for d in DOS:
    i = known.get(short(d['title'])) if d['kind'] in ('Book', 'Novel', 'Film') or 'z-' + d['id'] not in art_by else None; e = art_by.get('z-' + d['id']) or art_t.get(norm(d['title']))
    if i is None and e: i = done.get(e['id']); i = i if i is not None else (n, paper(e, d))[0]
    if i is None: left.append(d)
    held.setdefault(d['section'], []).append(i if i is not None else d['id'])
theme = collections.OrderedDict()
for e in art_by.values():
    if e['id'] not in done and e.get('ap'): theme.setdefault(topics[e['tp'][0]]['label'] if e['tp'] else 'More papers', []).append(e)
odd = [e for t in [t for t in theme if len(theme[t]) < 7] for e in theme.pop(t)]
if odd: theme['More papers'] = theme.get('More papers', []) + odd
press = [e for e in art_by.values() if e['id'] not in done and not e.get('ap')]
for g in theme.values():
    for e in sorted(g, key=surname): paper(e)
for e in sorted(press, key=surname): paper(e)
group('Articles and Journals', papers); gone = {}
for d in left:
    gone[d['id']] = n; row = dict(id='gd-' + d['id'], t=d['title'], by=d['cite'], y=d.get('year'), k=d['kind'], s=d['note'], note=d.get('annotate', ''), grade=d['grade'], tg=[], src=1)
    for a in ('url', 'doi'):
        if d.get(a): row[a] = d[a]
    shelf(row, None, dict(id=d['id'], t=d['title'], by='', y=d.get('year'), grade=d['grade']), True)
group('Gladio Dossier', left); tops, items = [], []
for t, g in theme.items(): tops.append([t, len(g)]); items += [done[e['id']] for e in sorted(g, key=surname)]
tops.append(['Press, magazines and reports', len(press)]); items += [done[e['id']] for e in sorted(press, key=surname)]; np = len(items)
for x in SEC:
    L = list(dict.fromkeys(i if isinstance(i, int) else gone[i] for i in held.get(x['id'], []))); tops.append(['Gladio dossier: ' + x['title'], len(L)]); items += L
nap = sum(1 for i in items if out[i].get('ap'))
rooms.append(dict(label='Behind the Locked Door', look='bunker', topics=tops, items=items, n=len(items), best=[done[i] for i in AQUINO if i in done], show=[v[1] for i, v in AQUINO.items() if i in done], kind='gladio', locked=1, ap=nap, unit='files, most of them academic papers',
    blurb=f'{nap} academic papers: journal articles, book chapters and theses, each with a navy band across the cover. Press and the Gladio dossier are on the shelves after them. Dossier files are stamped with the kind of claim they make, not how good they are. Ask at the desk. Mind the forklift.'))
# ---------- Eyes Wide Open: books and papers by theme, under the videos that cite them ----------
ew = json.load(open(P('data/eyes-wide-open.json'))); room = next(r for r in rooms if r['label'] == 'Eyes Wide Open'); where_is = {**index, **done}; left_ = set(room['items']); tops, items = [], []
for x in ew['sections']:
    L = [where_is[i] for i in x['shelf'] if i in where_is]; left_ -= set(L); L.sort(key=lambda i: (out[i].get('src', 0), last(out[i]['by']), norm(out[i]['t'])))
    if x is ew['sections'][-1]: L += sorted(left_)
    tops.append([x['t'], len(L)]); items += L
room.update(topics=tops, items=items, n=len(items), unit='sources, shelved by theme', sections=[dict(id=x['id'], t=x['t'], d=x['d']) for x in ew['sections']], videos=[dict(id=v['id'], t=v['t'], d=v['d'], s=v['s'], src=[where_is[i] for i in v['src'] if i in where_is], also=len(v.get('also', []))) for v in ew['videos']])
# ---------- The Brabant Killers: the order of the reading guide, and the other files on the case ----------
bg = json.load(open(P('data/brabant-guide.json'))); room = next(r for r in rooms if r['label'] == 'The Brabant Killers'); tops, items = [], []
for x in bg['sections']: L = [where_is[i] for i in x['ids'] if i in where_is]; tops.append([x['t'], len(L)]); items += L
room.update(topics=tops, items=items, n=len(items), best=[where_is[i] for i in ('z-7QH4GQJR', 'bk-tueurs-fous-leurquin') if i in where_is], unit='titles, from the reading guide by IRC_NIC')
print('picks', len(top), 'lone', len(lone), '| videos', len(art), '| dossier', len(DOS), 'loose', len(left), 'articles', len(papers))

save_sheet((n - 1) // 96)

# ---------- large covers, 20 to a sheet ----------
LW, LH = 400, 600
for k in range(0, len(hi), 20):
    sh = Image.new('RGB', (LW * 5, LH * 4), (12, 12, 12))
    for q, (i, src, r) in enumerate(hi[k:k + 20]):
        w, h = (LW, round(LW / r)) if r > LW / LH else (round(LH * r), LH)
        sh.paste(ImageOps.fit(src if isinstance(src, Image.Image) else Image.open(src).convert('RGB'), (w, h), Image.LANCZOS), (q % 5 * LW, q // 5 * LH)); out[i]['big'] = [k // 20, q, w, h]
    sh.save(P(f'walk/large-{k // 20}.webp'), quality=80, method=5)
front = open(P('index.html')).read()
picks = []
for m in re.finditer(r'(Book|Movie|TV Show) of the Month · ([A-Z][a-z]+ \d{4}).*?#id=([\w-]+)', front, re.S):
    if m[3] in index: picks.append([m[1], m[2], index[m[3]]])
def board(names, k):
    c = [i for i, b in enumerate(out) if not b.get('ph') and any(t in names for t in b.get('tp', []))]
    step = max(1, len(c) // k); return c[::step][:k]
pin = board({'Gladio and the Stay Behind Networks', 'The Strategy of Tension and the Years of Lead'}, 14)
json.dump(dict(sections=sections, floors=floors, rooms=rooms, extra=extra, books=out, picks=picks, pin=pin, cell=[CW, CH, SIZE, COLS, ROWS]), open(P('walk/library.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(n, 'shelved,', used, 'real covers,', (n - 1) // 96 + 1, 'sheets, picks', picks, 'pins', len(pin))
print(len(hi), 'large covers', sum('his' in b for b in out), 'catalogue titles Steven has read')
for s in floors + rooms: print(s['label'], s['topics'], s.get('avg', ''), [out[i]['t'] for i in s.get('best', [])])
