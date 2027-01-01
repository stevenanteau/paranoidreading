#!/usr/bin/env python3
"""Pulls Steven's finished books, dates, scores and reviews from his public Pagebound profile into walk/pagebound.json,
and each cover into walk/mine/<book uuid>.jpg. Run again any time, then python3 walk/build_walk.py"""
import json, os, re, io, time, subprocess, html
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P = lambda *a: os.path.join(ROOT, *a)
API = 'https://prod-pagebound-api.onrender.com/api/v1/users/81152/'; os.makedirs(P('walk/mine'), exist_ok=True)
def get(u):
    for n in range(6):
        r = subprocess.run(['curl', '-sL', '--fail', '-m', '60', u], capture_output=True)
        if r.returncode == 0: return r.stdout
        time.sleep(2 + 2 * n)
def pages(path):
    out = []
    for i in range(1, 80):
        d = json.loads(get(f'{API}{path}&page={i}')); L = d if isinstance(d, list) else next((v for v in d.values() if isinstance(v, list)), [])
        if not L: return out
        out += L; time.sleep(.6)
def iso(s): m = re.match(r'(\d\d)/(\d\d)/(\d{4})$', s or ''); return f'{m[3]}-{m[1]}-{m[2]}' if m else None
def clean(s): s = html.unescape(re.sub(r'<br ?/?>|</p>', '\n', s or '')); return re.sub(r'\n{3,}', '\n\n', re.sub(r'<[^>]+>', '', s)).strip()
books = {}
def add(bid, uuid, title, author, img): return books.setdefault(bid, dict(id=uuid, t=re.sub(r'\s*\([^)]*\)$', '', title).strip(), by=author, img=img, fin=[], rv='', sc=None))
for f in pages('user_books?status=finished&sort_by=title&asc=true'):
    b = add(f['book_id'], f['book_uuid'], f['title'], f['author_name'], f['image_url'])
    b['fin'] = sorted({d for i in f['reading_instances'] for d in [iso(i.get('finished_reading_at_date'))] if d})
for r in pages('reviews?sort_by=newest&only_written_reviews=false'):
    k = r['book']; b = add(r['book_id'], k['uuid'], k['title'], k['author_name'], k['image_url'])
    b['img'] = k.get('image_url_large') or k['image_url'] or b['img']; b['y'] = k.get('pub_year'); b['rv'] = clean(r['review']); num = lambda x: float(x) if x else None
    b['sc'] = num(r['overall_rating']); b['sub'] = [num(r[x + '_rating']) for x in ('entertainment', 'quality', 'character', 'plot')]
for b in books.values():
    p = P('walk/mine', b['id'] + '.jpg')
    if os.path.exists(p) or not b['img']: continue
    try:
        im = Image.open(io.BytesIO(get(b['img']))).convert('RGB')
        if im.width > 640: im = im.resize((640, round(im.height * 640 / im.width)), Image.LANCZOS)
        im.save(p, quality=86)
    except Exception as x: print('no cover', b['t'], str(x)[:60])
# Pagebound's own genre labels, asked for once per book. build_walk.py uses them to keep self help out.
old = {b['id']: b['tags'] for b in json.load(open(P('walk/pagebound.json'))) if 'tags' in b} if os.path.exists(P('walk/pagebound.json')) else {}
for b in books.values():
    if b['id'] in old: b['tags'] = old[b['id']]; continue
    try: b['tags'] = [t['name'] for t in json.loads(get('https://prod-pagebound-api.onrender.com/api/v1/books/' + b['id']))['book']['tags']]; time.sleep(.4)
    except Exception as x: print('no labels yet', b['t'], str(x)[:60])
if len(books) < 200: raise SystemExit('Pagebound sent too little, so the old list stays')
json.dump(list(books.values()), open(P('walk/pagebound.json'), 'w'), ensure_ascii=False, indent=0)
print(len(books), 'books,', sum(bool(b['rv']) for b in books.values()), 'written reviews,', len(os.listdir(P('walk/mine'))), 'covers')
