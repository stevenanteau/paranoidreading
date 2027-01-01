#!/usr/bin/env python3
"""Run every night by .github/workflows/refresh-library.yml, or by hand. Looks for new videos and new Pagebound reads,
and rebuilds the 3D library only when something it is made from has changed. A failed fetch keeps the old list."""
import hashlib, os, subprocess, sys
from stamp import stamp
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P = lambda *a: os.path.join(ROOT, *a)
for f in ('fetch_pagebound.py', 'fetch_youtube.py'):
    try: print(f, 'ok' if subprocess.run([sys.executable, P('walk', f)], timeout=900).returncode == 0 else 'FAILED, kept the old list')
    except Exception as e: print(f, 'FAILED, kept the old list', str(e)[:80])
h = hashlib.sha256()
for f in ('data/catalogue.json', 'data/covers.json', 'data/eyes-wide-open.json', 'index.html', 'dossiers/gladio/index.html', 'walk/pagebound.json', 'walk/youtube.json', 'walk/synopses.json', 'walk/build_walk.py', 'walk/paper_covers.py'): h.update(open(P(f), 'rb').read())
now, mark = h.hexdigest(), P('walk/built.txt'); was = open(mark).read().strip() if os.path.exists(mark) else ''
if now == was: stamp(); print('Nothing new.'); raise SystemExit
if '--mark' not in sys.argv: [subprocess.run([sys.executable, P('walk', f)], check=True) for f in ('build_walk.py', 'finding_aid.py')]
open(mark, 'w').write(now + '\n'); stamp(); print('Rebuilt.')
