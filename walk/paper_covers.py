"""Ten generic covers for academic papers, drawn here from scratch. No journal's own cover is copied.
cover(e, i) returns cover number i % 10 with the paper's own title, author and year on it, 680 by 1024."""
import math, os, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); W, H = 680, 1024; NAVY = (20, 42, 84)
BOLD, BOOK = os.path.join(HERE, 'paper-bold.ttf'), os.path.join(HERE, 'paper.ttf')
PLAIN = next((f for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/System/Library/Fonts/Helvetica.ttc') if os.path.exists(f)), BOLD)
LIGHT = next((f for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf', PLAIN) if os.path.exists(f)), BOOK)
def face(text, path, size): return ImageFont.truetype(path if all(ord(c) < 0x100 or c in '\u2013\u2014\u2018\u2019\u201c\u201d\u2026\u0152\u0153' for c in text) else PLAIN if path == BOLD else LIGHT, size)
def wrap(d, text, f, w):
    out, cur = [], ''
    for word in text.split():
        t = (cur + ' ' + word).strip()
        if not cur or d.textlength(t, font=f) <= w: cur = t
        else: out.append(cur); cur = word
    return out + [cur]

# ---------- the ten pictures. Each fills its own box, drawn at twice the size and brought down so the lines are smooth ----------
def rosette(d, w, h, a, b, r):
    cx, cy, R = w / 2, h / 2, min(w, h) * .47
    for k, (n, lo) in enumerate(((11, .62), (17, .36), (7, .12))):
        for p in range(9):
            q = []
            for s in range(721): t = s / 720 * math.tau; m = R * (lo + .18 + .17 * math.sin(n * t + p * math.tau / 9)); q.append((cx + m * math.cos(t), cy + m * math.sin(t)))
            d.line(q, fill=a if k != 1 else b, width=3)
def redacted(d, w, h, a, b, r):
    y = h * .06
    while y < h * .94:
        x = w * .08
        while x < w * .9:
            l = r.uniform(.05, .26) * w; l = min(l, w * .92 - x); bar = r.random() < .42
            d.rectangle((x, y + (0 if bar else 11), x + l, y + (34 if bar else 21)), fill=b if bar else a); x += l + w * .018
        y += 54
def contours(d, w, h, a, b, r):
    P = [(r.uniform(.15, .85) * w, r.uniform(.15, .85) * h, r.uniform(.5, 1)) for _ in range(4)]; n = 7; S = 12
    f = lambda x, y: sum(s * math.exp(-((x - u) ** 2 + (y - v) ** 2) / (2 * (w * .2) ** 2)) for u, v, s in P)
    G = [[f(x * S, y * S) for x in range(int(w // S) + 2)] for y in range(int(h // S) + 2)]
    for k in range(1, 26):
        L = k * .055
        for y in range(len(G) - 1):
            for x in range(len(G[0]) - 1):
                c = ((x, y), (x + 1, y), (x + 1, y + 1), (x, y + 1)); v = [G[j][i] - L for i, j in c]; q = []
                for m in range(4):
                    u, z = v[m], v[(m + 1) % 4]
                    if (u > 0) != (z > 0): t = u / (u - z); p, o = c[m], c[(m + 1) % 4]; q.append(((p[0] + (o[0] - p[0]) * t) * S, (p[1] + (o[1] - p[1]) * t) * S))
                for m in range(0, len(q) - 1, 2): d.line((*q[m], *q[m + 1]), fill=b if k % 5 == 0 else a, width=6 if k % 5 == 0 else 3)
def halftone(d, w, h, a, b, r):
    s = 26; cx, cy = w / 2, h / 2
    for j in range(int(h / s) + 1):
        for i in range(int(w / s) + 2):
            x, y = i * s + (j % 2) * s / 2, j * s; u, v = (x - cx) / (w * .44), (y - cy) / (h * .36); lid = abs(v) - (1 - min(1, abs(u)) ** 2) * .95; q = math.hypot((x - cx), (y - cy)) / (min(w, h) * .25)
            k = .16 if lid > 0 else (.95 if q < .42 else .62 if q < 1 else .3 if lid < -.12 else .9); k = .95 if abs(lid) < .09 else k
            z = s * .62 * k; d.ellipse((x - z, y - z, x + z, y + z), fill=b if q < .42 else a)
def network(d, w, h, a, b, r):
    P = []
    while len(P) < 30:
        p = (r.uniform(.06, .94) * w, r.uniform(.08, .92) * h)
        if all(math.dist(p, q) > w * .11 for q in P): P.append(p)
    for p in P:
        for q in sorted(P, key=lambda q: math.dist(p, q))[1:4]: d.line((*p, *q), fill=a, width=4)
    hub = P[:3]
    for p in hub: [d.line((*p, *q), fill=b, width=6) for q in r.sample(P, 5)]
    for p in P: z = 40 if p in hub else r.choice((14, 18, 24)); d.ellipse((p[0] - z, p[1] - z, p[0] + z, p[1] + z), fill=b if p in hub else a)
def columns(d, w, h, a, b, r):
    n = 15; g = w * .88 / n; T = (.22, .3, .26, .38, .34, .47, .4, .55, .5, .86, .95, .62, .7, .58, .74)
    for i in range(n): v = T[i]; x = w * .06 + i * g; d.rectangle((x, h * .95 - h * .88 * v, x + g * .66, h * .95), fill=b if i in (9, 10) else a)
    d.rectangle((w * .05, h * .95, w * .95, h * .95 + 6), fill=a)
def waves(d, w, h, a, b, r):
    A = [(r.uniform(.4, 1), r.uniform(0, 6), r.uniform(.004, .011)) for _ in range(4)]
    for k in range(40):
        y0 = (k - 2) * h / 36; q = [(x, y0 + sum(m * 26 * math.sin(x * f + p + k * .17) for m, p, f in A)) for x in range(0, int(w) + 12, 12)]; d.line(q, fill=b if k % 6 == 0 else a, width=13 if k % 6 == 0 else 6, joint='curve')
def archive(d, w, h, a, b, r):
    g = h * .9; d.polygon(((w * .08, h * .34), (w * .5, h * .08), (w * .92, h * .34)), fill=a); d.rectangle((w * .08, h * .355, w * .92, h * .42), fill=a)
    for i in range(6):
        x = w * (.13 + i * .137); d.rectangle((x, h * .44, x + w * .055, h * .79), fill=a); d.rectangle((x - 9, h * .44, x + w * .055 + 9, h * .46), fill=a); d.rectangle((x - 9, h * .77, x + w * .055 + 9, h * .79), fill=a)
    for i in range(3): d.rectangle((w * (.1 - i * .03), h * (.8 + i * .04), w * (.9 + i * .03), h * (.83 + i * .04)), fill=a)
    d.rectangle((w * .466, h * .53, w * .534, h * .79), fill=b); d.ellipse((w * .5 - 34, h * .235 - 34, w * .5 + 34, h * .235 + 34), fill=b)
def cabinets(d, w, h, a, b, r):
    n, m = 5, 4; g = w * .9 / n; u = h * .9 / m; odd = (r.randrange(n), r.randrange(1, m))
    for i in range(n):
        for j in range(m):
            x, y = w * .05 + i * g, h * .05 + j * u; c = b if (i, j) == odd else a; d.rounded_rectangle((x + 7, y + 7, x + g - 7, y + u - 7), 10, outline=c, width=7, fill=c if (i, j) == odd else None); z = (255, 255, 255) if (i, j) == odd else a
            d.rectangle((x + g * .28, y + u * .26, x + g * .72, y + u * .42), outline=z, width=5); d.rounded_rectangle((x + g * .34, y + u * .6, x + g * .66, y + u * .7), 8, fill=z)
def spiral(d, w, h, a, b, r):
    cx, cy, R = w / 2, h / 2, math.hypot(w, h) / 2
    for k in range(18):
        q = []; e = []
        for s in range(60): t = s / 59; z = R * t ** 1.4; an = k * math.tau / 18 + t * 2.3; q.append((cx + z * math.cos(an), cy + z * math.sin(an))); e.append((cx + z * math.cos(an + .17), cy + z * math.sin(an + .17)))
        d.polygon(q + e[::-1], fill=b if k % 9 == 0 else a)

#        paper,            ink,             line,            accent,          picture,   where the picture goes
LOOK = [((240, 234, 218), (28, 30, 38),    (44, 70, 122),   (168, 42, 46),   rosette,   'below'),
        ((246, 246, 243), (18, 18, 20),    (150, 152, 156), (18, 18, 20),    redacted,  'below'),
        ((28, 66, 62),    (244, 240, 226), (118, 168, 156), (240, 196, 92),  contours,  'above'),
        ((178, 46, 42),   (255, 246, 234), (250, 214, 186), (30, 18, 20),    halftone,  'above'),
        ((226, 232, 240), (20, 34, 62),    (112, 136, 178), (212, 84, 40),   network,   'below'),
        ((246, 206, 92),  (34, 28, 22),    (78, 62, 40),    (190, 48, 38),   columns,   'below'),
        ((66, 42, 84),    (248, 238, 244), (160, 124, 186), (244, 150, 110), waves,     'above'),
        ((206, 196, 176), (38, 30, 24),    (96, 74, 52),    (150, 36, 32),   archive,   'below'),
        ((58, 72, 60),    (242, 240, 226), (168, 180, 150), (214, 120, 48),  cabinets,  'above'),
        ((24, 26, 32),    (240, 240, 236), (78, 86, 102),   (70, 176, 190),  spiral,    'above')]
ART = {}
def base(i):
    if i not in ART:
        paper, ink, line, accent, draw, where = LOOK[i]; im = Image.new('RGB', (W, H), paper); w, h = (W - 72) * 2, 400 * 2; a = Image.new('RGB', (w, h), paper); draw(ImageDraw.Draw(a), w, h, line, accent, random.Random(40 + i))
        im.paste(a.resize((w // 2, h // 2), Image.LANCZOS), (36, 510 if where == 'below' else 108)); ART[i] = im
    return ART[i]
def cover(e, i, band='ACADEMIC PAPER'):
    i %= len(LOOK); paper, ink, line, accent, _, where = LOOK[i]; im = base(i).copy(); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, 86), fill=NAVY); d.rectangle((0, 86, W, 90), fill=(255, 255, 255)); t = band; f = ImageFont.truetype(BOLD, 56); d.text((W / 2, 43), t, font=f, fill=(255, 255, 255), anchor='mm')
    top, tall = (116, 372) if where == 'below' else (528, 356); title = e['t']
    for s in range(66, 21, -2):
        f = face(title, BOLD, s); L = wrap(d, title, f, W - 80)
        if len(L) * s * 1.2 <= tall and max(d.textlength(l, font=f) for l in L) <= W - 80: break
    y = top
    for l in L[:int(tall / (s * 1.2)) or 1]: d.text((40, y), l, font=f, fill=ink); y += s * 1.2
    who = ' '.join(x for x in ((e.get('by') or '').strip(), str(e.get('y') or '')) if x); who = (e.get('by') or '') + (f", {e['y']}" if e.get('by') and e.get('y') else str(e.get('y') or ''))
    f = face(who, BOOK, 27); L = wrap(d, who, f, W - 80); L = L[:1] + ([L[1] + ('...' if len(L) > 2 else '')] if len(L) > 1 else [])
    d.rectangle((40, 922, W - 40, 925), fill=ink); y = 936
    for l in L: d.text((40, y), l, font=f, fill=ink); y += 36
    return im
if __name__ == '__main__':
    import json
    A = [e for e in json.load(open(os.path.join(HERE, '../data/catalogue.json')))['entries'] if e.get('ap')]; S = Image.new('RGB', (5 * 350, 2 * 525), (30, 30, 30))
    for i in range(10): S.paste(cover(A[i * 31 + 7], i).resize((340, 512), Image.LANCZOS), (i % 5 * 350 + 5, i // 5 * 525 + 6))
    S.save('/home/claude/w/covers.png')
