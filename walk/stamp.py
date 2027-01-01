#!/usr/bin/env python3
"""Gives every script, picture and list of the 3D library a version mark, written into walk/index.html, so that one
refresh of the page brings everything that changed. Run it after any change in walk/, before publishing. refresh.py runs it too."""
import hashlib, json, os, re
W = os.path.dirname(os.path.abspath(__file__)); A, Z = '<!-- versions, written by stamp.py -->', '<!-- end versions -->'
def stamp():
    V = {f: hashlib.sha256(open(os.path.join(W, f), 'rb').read()).hexdigest()[:10] for f in sorted(os.listdir(W)) if f.endswith(('.js', '.webp')) or f == 'library.json'}
    block = A + '<script type="importmap">' + json.dumps({'imports': {'./' + f: f'./{f}?v={v}' for f, v in V.items() if f.endswith('.js')}}, separators=(',', ':')) + '</script><script>window.VER=' + json.dumps({f: v for f, v in V.items() if not f.endswith('.js')}, separators=(',', ':')) + '</script>' + Z
    p = os.path.join(W, 'index.html'); was = s = open(p, encoding='utf-8').read()
    s = re.sub(re.escape(A) + '.*?' + re.escape(Z), lambda m: block, s, flags=re.S) if A in s else s.replace('</head>', block + '\n</head>', 1)
    s = re.sub(r'src="walk\.js[^"]*"', f'src="walk.js?v={V["walk.js"]}"', s); assert A in s
    if s != was: open(p, 'w', encoding='utf-8').write(s)
    print('Stamped.' if s != was else 'Stamp is current.')
if __name__ == '__main__': stamp()
