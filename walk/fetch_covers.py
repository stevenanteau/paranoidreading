#!/usr/bin/env python3
"""Finds large covers on Open Library and saves them as walk/big/<entry id>.jpg.
For a book that has a small cover, only the same picture in a larger size is taken. For a book with none, the title and
author must both match. Results are logged in walk/big-log.json, so a rerun only looks at books it has not tried yet.
     python3 walk/fetch_covers.py            then check the new ones by eye, then python3 walk/build_walk.py"""
import json, re, os, sys, io, time, unicodedata, threading, subprocess, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P = lambda *a: os.path.join(ROOT, *a)
cat = json.load(open(P('data/catalogue.json')))['entries']; covers = json.load(open(P('data/covers.json')))
LOG = P('walk/big-log.json'); log = json.load(open(LOG)) if os.path.exists(LOG) else {}; os.makedirs(P('walk/big'), exist_ok=True)
UA = 'ParanoidReading/1.0 (paranoidreading.com; cover lookup)'; lock = threading.Lock(); last = [0.0]
def get(url, api=True):
    for n in range(3):
        if api:
            with lock: w = last[0] + .36 - time.time(); last[0] = max(time.time(), last[0] + .36)
            if w > 0: time.sleep(w)
        r = subprocess.run(['curl', '-sL', '--fail', '-m', '40', '-A', UA, url], capture_output=True)
        if r.returncode == 0: return r.stdout
        time.sleep(2 * (n + 1))
    return None
norm = lambda s: re.sub(r'[^a-z0-9 ]', '', unicodedata.normalize('NFKD', s or '').encode('ascii', 'ignore').decode().lower().replace('&', ' and ')).strip()
main = lambda t: re.sub(r'^(the|a|an) ', '', norm(re.split(r'[:(]', t)[0]))
def dh(im, n=12): im = im.convert('L').resize((n + 1, n), Image.LANCZOS); p = list(im.getdata()); return [p[r * (n + 1) + c] > p[r * (n + 1) + c + 1] for r in range(n) for c in range(n)]
dist = lambda a, b: sum(x != y for x, y in zip(a, b))
def img(cid, size=''):
    d = get(f'https://covers.openlibrary.org/b/id/{cid}{size}.jpg', False)
    try: im = Image.open(io.BytesIO(d)).convert('RGB'); return im if im.width > 60 else None
    except Exception: return None
def save(e, cid):
    im = img(cid) or img(cid, '-L')
    if not im or im.width < 260 or not .5 < im.width / im.height < 1.05: return 0
    if im.width > 640: im = im.resize((640, round(im.height * 640 / im.width)), Image.LANCZOS)
    im.save(P('walk/big', e['id'] + '.jpg'), quality=84, optimize=True); return im.width
def look(e):
    by = re.split(r',| and | & |;', re.sub(r'^(Ed\.|Edited by)\s*', '', e.get('by') or ''))[0]; sur = norm(by).split(' ')[-1]
    short = re.split(r'[:(]', e['t'])[0].strip(); q = urllib.parse.urlencode({'q': re.sub(r'[^\w\s\'-]', ' ', short + ' ' + by), 'limit': 8, 'fields': 'key,title,author_name,cover_i,edition_count,editions,editions.title,editions.cover_i,editions.language'})
    d = get('https://openlibrary.org/search.json?' + q)
    if d is None: return {'r': 'error'}
    docs = [w for w in json.loads(d).get('docs', []) if sur and any(sur in norm(a).split(' ') for a in w.get('author_name', []))]
    for w in docs: w['ed'] = (w.get('editions', {}).get('docs') or [{}])[0]; w['names'] = [main(w['title']), main(w['ed'].get('title', ''))]
    me = main(e['t']); docs = [w for w in docs if me in w['names']] or [w for w in docs if len(me) > 7 and any(n.startswith(me) for n in w['names'])]
    docs.sort(key=lambda w: -w.get('edition_count', 0))
    ids = [c for w in docs for c in ([w['ed'].get('cover_i')] if main(w['ed'].get('title', '')) == me else []) + ([w.get('cover_i')] if w['names'][0] == me or e['id'] in covers else []) if c]
    small = P('img/covers', covers[e['id']]) if e['id'] in covers else None
    if not docs: return {'r': 'no match'}
    if not small:
        for c in ids:
            w = save(e, c)
            if w: return {'r': 'new', 'cid': c, 'w': w, 't': docs[0]['title']}
        eds = json.loads(get(f"https://openlibrary.org{docs[0]['key']}/editions.json?limit=200") or b'{}').get('entries', [])
        for x in [x for x in eds if main(x.get('title')) == me and x.get('covers')][:12]:
            w = save(e, x['covers'][0]) if x['covers'][0] and x['covers'][0] > 0 else 0
            if w: return {'r': 'new', 'cid': x['covers'][0], 'w': w, 't': x['title']}
        return {'r': 'no cover'}
    want = dh(Image.open(small)); tried = set()
    def same(c):
        if c in tried or not c or c < 0: return False
        tried.add(c); im = img(c, '-M'); return im is not None and dist(want, dh(im)) <= 16
    for c in ids:
        if same(c): w = save(e, c); return {'r': 'larger' if w else 'small source', 'cid': c, 'w': w}
    eds = get(f"https://openlibrary.org{docs[0]['key']}/editions.json?limit=200")
    for c in [c for x in json.loads(eds or b'{}').get('entries', []) for c in (x.get('covers') or [])[:1]][:60]:
        if same(c): w = save(e, c); return {'r': 'larger' if w else 'small source', 'cid': c, 'w': w}
    return {'r': 'not found'}
def one(e):
    try: r = look(e)
    except Exception as x: r = {'r': 'error', 'x': str(x)[:80]}
    with lock:
        log[e['id']] = r
        if len(log) % 20 == 0: json.dump(log, open(LOG, 'w'), indent=0)
todo = [e for e in cat if e['x'] in ('novel', 'monograph') and e.get('pending') != 1 and log.get(e['id'], {}).get('r', 'error') == 'error']
todo.sort(key=lambda e: e['id'] in covers)
if len(sys.argv) > 1: todo = todo[:int(sys.argv[1])]
with ThreadPoolExecutor(6) as ex: list(ex.map(one, todo))
json.dump(log, open(LOG, 'w'), indent=0)
import collections; print(collections.Counter(v['r'] for v in log.values()))
