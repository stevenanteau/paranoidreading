"""Covers for academic papers, drawn here from scratch. No journal's own cover is copied.
Each paper gets a picture that suits its subject (THEMES), drawn differently every time, in one of several colour sets and layouts.
cover(e) returns it with the paper's own title, author and year, 680 by 1024. Covers close together on a shelf never share a picture or a colour set."""
import html, math, os, random, re, zlib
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

# ---------- the pictures. d is the pen, w and h the box, a the line colour, b the accent, p the paper, r this paper's own dice. Each fills its own box, drawn at twice the size and brought down so the lines are smooth ----------
def rosette(d, w, h, a, b, r, p):
    cx, cy, R = w / 2, h / 2, min(w, h) * .47
    for k, (n, lo) in enumerate(((r.randint(5, 15), .62), (r.randint(9, 21), .36), (r.randint(3, 9), .12))):
        for p in range(9):
            q = []
            for s in range(721): t = s / 720 * math.tau; m = R * (lo + .18 + .17 * math.sin(n * t + p * math.tau / 9)); q.append((cx + m * math.cos(t), cy + m * math.sin(t)))
            d.line(q, fill=a if k != 1 else b, width=3)
def redacted(d, w, h, a, b, r, p):
    y = h * .06
    while y < h * .94:
        x = w * .08
        while x < w * .9:
            l = r.uniform(.05, .26) * w; l = min(l, w * .92 - x); bar = r.random() < .42
            d.rectangle((x, y + (0 if bar else 11), x + l, y + (34 if bar else 21)), fill=b if bar else a); x += l + w * .018
        y += 54
def contours(d, w, h, a, b, r, p):
    P = [(r.uniform(.15, .85) * w, r.uniform(.15, .85) * h, r.uniform(.5, 1)) for _ in range(4)]; n = 7; S = 20
    f = lambda x, y: sum(s * math.exp(-((x - u) ** 2 + (y - v) ** 2) / (2 * (w * .2) ** 2)) for u, v, s in P)
    G = [[f(x * S, y * S) for x in range(int(w // S) + 2)] for y in range(int(h // S) + 2)]
    for k in range(1, 18):
        L = k * .08
        for y in range(len(G) - 1):
            for x in range(len(G[0]) - 1):
                c = ((x, y), (x + 1, y), (x + 1, y + 1), (x, y + 1)); v = [G[j][i] - L for i, j in c]; q = []
                for m in range(4):
                    u, z = v[m], v[(m + 1) % 4]
                    if (u > 0) != (z > 0): t = u / (u - z); p, o = c[m], c[(m + 1) % 4]; q.append(((p[0] + (o[0] - p[0]) * t) * S, (p[1] + (o[1] - p[1]) * t) * S))
                for m in range(0, len(q) - 1, 2): d.line((*q[m], *q[m + 1]), fill=b if k % 5 == 0 else a, width=6 if k % 5 == 0 else 3)
def halftone(d, w, h, a, b, r, p):
    s = 26; cx, cy = w / 2, h / 2
    for j in range(int(h / s) + 1):
        for i in range(int(w / s) + 2):
            x, y = i * s + (j % 2) * s / 2, j * s; u, v = (x - cx) / (w * .44), (y - cy) / (h * .36); lid = abs(v) - (1 - min(1, abs(u)) ** 2) * .95; q = math.hypot((x - cx), (y - cy)) / (min(w, h) * .25)
            k = .16 if lid > 0 else (.95 if q < .42 else .62 if q < 1 else .3 if lid < -.12 else .9); k = .95 if abs(lid) < .09 else k
            z = s * .62 * k; d.ellipse((x - z, y - z, x + z, y + z), fill=b if q < .42 else a)
def network(d, w, h, a, b, r, p):
    P = []
    while len(P) < 30:
        p = (r.uniform(.06, .94) * w, r.uniform(.08, .92) * h)
        if all(math.dist(p, q) > w * .11 for q in P): P.append(p)
    for p in P:
        for q in sorted(P, key=lambda q: math.dist(p, q))[1:4]: d.line((*p, *q), fill=a, width=4)
    hub = P[:3]
    for p in hub: [d.line((*p, *q), fill=b, width=6) for q in r.sample(P, 5)]
    for p in P: z = 40 if p in hub else r.choice((14, 18, 24)); d.ellipse((p[0] - z, p[1] - z, p[0] + z, p[1] + z), fill=b if p in hub else a)
def columns(d, w, h, a, b, r, p):
    n = 15; g = w * .88 / n; T = [min(1, .2 + i * .035 + r.uniform(0, .2)) for i in range(n)]; m = r.randint(3, 12); T[m] = .9; T[m + 1] = .99
    for i in range(n): v = T[i]; x = w * .06 + i * g; d.rectangle((x, h * .95 - h * .88 * v, x + g * .66, h * .95), fill=b if i in (m, m + 1) else a)
    d.rectangle((w * .05, h * .95, w * .95, h * .95 + 6), fill=a)
def waves(d, w, h, a, b, r, p):
    A = [(r.uniform(.4, 1), r.uniform(0, 6), r.uniform(.004, .011)) for _ in range(4)]
    for k in range(40):
        y0 = (k - 2) * h / 36; q = [(x, y0 + sum(m * 26 * math.sin(x * f + p + k * .17) for m, p, f in A)) for x in range(0, int(w) + 12, 12)]; d.line(q, fill=b if k % 6 == 0 else a, width=13 if k % 6 == 0 else 6, joint='curve')
def archive(d, w, h, a, b, r, p):
    g = h * .9; d.polygon(((w * .08, h * .34), (w * .5, h * .08), (w * .92, h * .34)), fill=a); d.rectangle((w * .08, h * .355, w * .92, h * .42), fill=a)
    for i in range(6):
        x = w * (.13 + i * .137); d.rectangle((x, h * .44, x + w * .055, h * .79), fill=a); d.rectangle((x - 9, h * .44, x + w * .055 + 9, h * .46), fill=a); d.rectangle((x - 9, h * .77, x + w * .055 + 9, h * .79), fill=a)
    for i in range(3): d.rectangle((w * (.1 - i * .03), h * (.8 + i * .04), w * (.9 + i * .03), h * (.83 + i * .04)), fill=a)
    d.rectangle((w * .466, h * .53, w * .534, h * .79), fill=b); d.ellipse((w * .5 - 34, h * .235 - 34, w * .5 + 34, h * .235 + 34), fill=b)
def cabinets(d, w, h, a, b, r, p):
    n, m = 5, 4; g = w * .9 / n; u = h * .9 / m; odd = (r.randrange(n), r.randrange(1, m))
    for i in range(n):
        for j in range(m):
            x, y = w * .05 + i * g, h * .05 + j * u; c = b if (i, j) == odd else a; d.rounded_rectangle((x + 7, y + 7, x + g - 7, y + u - 7), 10, outline=c, width=7, fill=c if (i, j) == odd else None); z = (255, 255, 255) if (i, j) == odd else a
            d.rectangle((x + g * .28, y + u * .26, x + g * .72, y + u * .42), outline=z, width=5); d.rounded_rectangle((x + g * .34, y + u * .6, x + g * .66, y + u * .7), 8, fill=z)
def spiral(d, w, h, a, b, r, p):
    cx, cy, R = w / 2, h / 2, math.hypot(w, h) / 2
    for k in range(18):
        q = []; e = []
        for s in range(60): t = s / 59; z = R * t ** 1.4; an = k * math.tau / 18 + t * 2.3; q.append((cx + z * math.cos(an), cy + z * math.sin(an))); e.append((cx + z * math.cos(an + .17), cy + z * math.sin(an + .17)))
        d.polygon(q + e[::-1], fill=b if k % 9 == 0 else a)

# ---------- more pictures, by subject ----------
def C(d, x, y, z, f=None, o=None, t=6): d.ellipse((x - z, y - z, x + z, y + z), fill=f, outline=o, width=t)
def R(d, x0, y0, x1, y1, f=None, o=None, t=6): d.rectangle((min(x0, x1), min(y0, y1), max(x0, x1), max(y0, y1)), fill=f, outline=o, width=t)
def turn(x, y, z, n, o=0): return [(x + z * math.cos(o + k * math.tau / n), y + z * math.sin(o + k * math.tau / n)) for k in range(n)]
def seigaiha(d, w, h, a, b, r, p):
    s = w / (r.randint(5, 8) if h < w * 1.8 else 2.5); q = (r.randrange(5), r.randrange(4))
    for j in range(int(h / (s * .5)) + 3):
        for i in range(-1, int(w / s) + 2):
            x, y = i * s + (j % 2) * s / 2, j * s * .5; c = b if (i, j // 2) == q else a
            for k, m in enumerate((1, .82, .6, .4, .2)): C(d, x, y + s * .3, s / 2 * m, p if k % 2 else c)
def fuji(d, w, h, a, b, r, p):
    x = w * r.uniform(.3, .7); C(d, w - x, h * .3, min(w, h) * r.uniform(.14, .24), b); t = h * r.uniform(.26, .36)
    d.polygon(((0, h * .86), (x - w * .09, t), (x - w * .04, t + 12), (x, t - 8), (x + w * .05, t + 14), (x + w * .09, t), (w, h * .86)), fill=a)
    d.polygon([(x - w * .09, t), (x - w * .04, t + 12), (x, t - 8), (x + w * .05, t + 14), (x + w * .09, t)] + [(x + w * (.16 - i * .05), t + h * (.1 if i % 2 else .17)) for i in range(7)], fill=p)
    for k in range(4): y = h * (.88 + k * .035); d.line([(i, y + 7 * math.sin(i * .02 + k * 2)) for i in range(0, int(w) + 10, 10)], fill=a, width=6)
def torii(d, w, h, a, b, r, p):
    C(d, w * r.uniform(.35, .65), h * .46, min(w, h) * .3, a); u = min(w, h); x = w / 2
    for k in range(5): y = h * (.84 + k * .04); R(d, w * .04 * (5 - k), y, w - w * .04 * (5 - k), y + 7, a)
    for e in (-1, 1): d.polygon(((x + e * u * .27, h * .26), (x + e * u * .33, h * .26), (x + e * u * .38, h * .9), (x + e * u * .31, h * .9)), fill=b)
    d.polygon(((x - u * .52, h * .14), (x + u * .52, h * .14), (x + u * .47, h * .23), (x - u * .47, h * .23)), fill=b); R(d, x - u * .42, h * .33, x + u * .42, h * .38, b); R(d, x - u * .03, h * .22, x + u * .03, h * .34, b)
def rails(d, w, h, a, b, r, p):
    x, y = w * r.uniform(.25, .75), h * .3; R(d, 0, y, w, y + 6, a)
    for e in (-1, 1):
        for c in (0, 1): d.polygon(((x + e * 6, y), (x + e * 10, y), (w / 2 + e * w * .36 + 26, h), (w / 2 + e * w * .36 - 26, h)), fill=a)
    for k in range(13): t = (k / 12) ** 2.1; X = x + (w / 2 - x) * t; z = 20 + w * .46 * t; Y = y + (h - y) * t; R(d, X - z, Y, X + z, Y + 5 + 26 * t, b if k == 9 else a)
    for k in range(r.randint(5, 9)): X = k * w / 7 + r.uniform(-20, 20); H = h * r.uniform(.05, .18); R(d, X, y - H, X + w * .07, y, a)
def reel(d, w, h, a, b, r, p):
    u = min(w, h); x, y = w * .42, h * .46; z = u * .36; C(d, x, y, z, a); n = r.randint(4, 7)
    for X, Y in turn(x, y, z * .6, n, r.random()): C(d, X, Y, z * (1.1 / n + .05), p)
    C(d, x, y, z * .12, b); q = [(x + z * .2, y + z * .98)] + [(x + z * .3 + t * w * .06, y + z * 1.0 + math.sin(t * .9) * 24) for t in range(1, 12)]; d.line(q, fill=b, width=46); d.line(q, fill=p, width=12)
def strip(d, w, h, a, b, r, p):
    n = 3; g = w / n; hot = (r.randrange(3), r.randrange(3))
    for i in range(n):
        off = r.uniform(-.3, 0) * h / 3; R(d, i * g + 14, 0, i * g + g - 14, h, a)
        for j in range(5):
            y = off + j * h / 3.4; R(d, i * g + g * .2, y + 14, i * g + g * .8, y + h / 3.4 - 14, b if (i, j) == hot else p); z = g * .1
            if (i, j) != hot: C(d, i * g + g * (.38 + .06 * j), y + h / 6.8, z, a); R(d, i * g + g * (.27 + .06 * j), y + h / 6.8 + z, i * g + g * (.49 + .06 * j), y + h / 3.4 - 14, a)
        for k in range(int(h / 48) + 1):
            for X in (i * g + g * .11, i * g + g * .89): R(d, X - 9, k * 48 + 10, X + 9, k * 48 + 34, p)
def beam(d, w, h, a, b, r, p):
    y = h * r.uniform(.3, .6); d.polygon(((w * .16, y), (w, h * .02), (w, h * .8)), fill=a); R(d, w * .02, y - 50, w * .16, y + 50, b); C(d, w * .06, y - 90, 52, b); C(d, w * .14, y - 76, 38, b)
    for k in range(r.randint(6, 9)): x = w * (.1 + k * .11); z = r.uniform(28, 38); C(d, x, h * .87, z, b if k == 3 else a); R(d, x - z * 1.5, h * .91, x + z * 1.5, h, b if k == 3 else a)
def static(d, w, h, a, b, r, p):
    d.rounded_rectangle((w * .1, h * .1, w * .9, h * .86), 60, fill=a); d.rounded_rectangle((w * .15, h * .16, w * .74, h * .8), 50, fill=p); s = 18; X0, Y0 = w * .17, h * .2
    for j in range(int(h * .57 / s)):
        for i in range(int(w * .55 / s)):
            if r.random() < .46: R(d, X0 + i * s, Y0 + j * s, X0 + i * s + s, Y0 + j * s + s * .6, b if abs(j - h * .28 / s) < 2 else a)
    for k in (.3, .48): C(d, w * .82, h * k, 36, p)
    for e in (-1, 1): d.line((w * .5, h * .1, w * .5 + e * w * .14, 0), fill=a, width=12)
def blinds(d, w, h, a, b, r, p):
    n = r.randint(10, 15); g = h / n; x = w * r.uniform(.3, .7); k0 = r.randint(3, n - 5)
    C(d, x, h * .38, min(w, h) * .17, b); R(d, x - w * .17, h * .5, x + w * .17, h, b); R(d, x - w * .2, h * .27, x + w * .2, h * .295, b); R(d, x - w * .11, h * .15, x + w * .11, h * .28, b)
    for k in range(n): R(d, 0, k * g, w, k * g + g * (.2 if k0 <= k < k0 + 2 else .52), a)
def street(d, w, h, a, b, r, p):
    x = 0
    while x < w: z = w * r.uniform(.08, .16); t = h * r.uniform(.2, .6); R(d, x, t, x + z - 8, h * .84, a); [R(d, x + z * (.2 + .35 * i), t + 26 + j * 46, x + z * (.38 + .35 * i), t + 48 + j * 46, b if r.random() < .12 else p) for i in range(2) for j in range(int((h * .8 - t) / 46)) if r.random() < .55]; x += z
    X = w * r.uniform(.2, .8); R(d, 0, h * .84, w, h * .85, a); d.polygon(((X, h * .3), (X - w * .17, h * .97), (X + w * .17, h * .97)), fill=b); R(d, X - 8, h * .26, X + 8, h * .97, a); C(d, X, h * .27, 34, a)
def arcade(d, w, h, a, b, r, p):
    n = r.randint(3, 5); m = r.randint(2, 4); g, u = w / n, h * .86 / m; hot = (r.randrange(n), r.randrange(m)); R(d, 0, h * .05, w, h * .91, a)
    for i in range(n):
        for j in range(m): x, y = i * g + g * .2, h * .05 + j * u + u * .2; z = g * .6; c = b if (i, j) == hot else p; d.pieslice((x, y, x + z, y + z), 180, 360, fill=c); R(d, x, y + z / 2 - 1, x + z, max(y + z / 2, h * .05 + j * u + u * .92), c)
    d.polygon(((0, h * .91), (w, h * .91), (w * .82, h), (0, h)), fill=b)
def ranks(d, w, h, a, b, r, p):
    n = r.randint(7, 10) if h < w * 1.8 else 3; g = w / n; m = int(h / g) + 1; q = (r.randrange(1, n - 1), r.randrange(1, max(2, m - 1)))
    for j in range(m):
        for i in range(n):
            x, y = (i + .5) * g, (j + .5) * g; o = (i, j) == q; c = b if o else a; e = -1 if o else 1; d.polygon(((x - g * .3, y + e * g * .28), (x, y - e * g * .32), (x + g * .3, y + e * g * .28), (x, y + e * g * .08)), fill=c)
def megaphone(d, w, h, a, b, r, p):
    x, y, u = w * .3, h * .5, min(w, h); d.polygon(((x, y - u * .09), (x + u * .42, y - u * .3), (x + u * .42, y + u * .3), (x, y + u * .09)), fill=a); R(d, x - u * .14, y - u * .09, x, y + u * .09, b); d.polygon(((x + 10, y + u * .1), (x + u * .1, y + u * .14), (x + u * .14, y + u * .34), (x + u * .05, y + u * .34)), fill=a)
    for k in range(r.randint(3, 6)): z = u * (.5 + k * .11); d.arc((x - z + u * .05, y - z, x + z + u * .05, y + z), -30, 30, fill=b if k % 2 else a, width=18)
def broken(d, w, h, a, b, r, p):
    x, z = w * r.uniform(.36, .6), w * .14; R(d, x - z * 1.5, h * .88, x + z * 1.5, h * .95, a); q = [(x - z, h * .88)] + [(x - z + i * z / 4, h * r.uniform(.3, .46)) for i in range(9)] + [(x + z, h * .88)]; d.polygon(q, fill=a)
    for k in range(1, 6): X = x - z + k * z / 3; d.line((X, h * .5, X, h * .87), fill=p, width=9)
    for k in range(r.randint(5, 9)): X, Y, s = r.uniform(.05, .95) * w, h * r.uniform(.06, .3), r.uniform(20, 60); d.polygon(turn(X, Y, s, r.randint(3, 5), r.random() * 6), fill=b if k < 2 else a)
def keyhole(d, w, h, a, b, r, p):
    x, y, u = w / 2, h * .42, min(w, h); d.rounded_rectangle((x - u * .34, h * .05, x + u * .34, h * .95), 70, fill=a); C(d, x, y, u * .16, p); d.polygon(((x - u * .07, y), (x + u * .07, y), (x + u * .15, y + u * .38), (x - u * .15, y + u * .38)), fill=p); t = r.uniform(-.05, .05) * w; C(d, x + t, y, u * .06, b); C(d, x + t, y, u * .025, p)
    for X in (-.27, .27):
        for Y in (.1, .9): C(d, x + X * u, h * Y, 17, p)
def antenna(d, w, h, a, b, r, p):
    x = w * r.uniform(.35, .65); t = h * .2; n = 7
    for e in (-1, 1): d.line((x, t, x + e * w * .17, h * .95), fill=a, width=13)
    for k in range(n): y0, y1 = t + (h * .75) * k / n, t + (h * .75) * (k + 1) / n; z0, z1 = w * .17 * k / n, w * .17 * (k + 1) / n; d.line((x - z0, y0, x + z1, y1), fill=a, width=7); d.line((x + z0, y0, x - z1, y1), fill=a, width=7); d.line((x - z1, y1, x + z1, y1), fill=a, width=7)
    C(d, x, t, 24, b)
    for k in range(r.randint(4, 7)):
        z = 70 + k * min(w, h) * .085
        for o in (0, 180): d.arc((x - z, t - z, x + z, t + z), o - 38, o + 38, fill=b if k % 2 == 0 else a, width=12)
def numbers(d, w, h, a, b, r, p):
    n = r.randint(7, 9) if h < w * 1.8 else 3; m = max(4, round(h / (w / n) * .8)); f = ImageFont.truetype(BOLD, int(w / n * .62)); g, u = w / n, h / m; y0 = r.randrange(m); q = {((r.randrange(n)), y0 if k < 1 else r.randrange(m)) for k in range(7)}
    for i in range(n):
        for j in range(m): x, y = (i + .5) * g, (j + .5) * u; o = (i, j) in q; o and C(d, x, y, g * .43, b); d.text((x, y), str(r.randrange(10)), font=f, fill=p if o else a, anchor='mm')
def clock(d, w, h, a, b, r, p, at=None):
    x, y, z = w / 2, h / 2, min(w, h) * .45; C(d, x, y, z, a); C(d, x, y, z * .88, p); H, M = at or (r.randrange(12), r.randrange(60))
    for k in range(60): t = k * math.tau / 60; q = .7 if k % 5 == 0 else .79; d.line((x + z * q * math.sin(t), y - z * q * math.cos(t), x + z * .83 * math.sin(t), y - z * .83 * math.cos(t)), fill=a, width=17 if k % 5 == 0 else 6)
    for t, l, c, v in (((H + M / 60) * math.tau / 12, .46, a, 30), (M * math.tau / 60, .68, b, 18)): d.line((x, y, x + z * l * math.sin(t), y - z * l * math.cos(t)), fill=c, width=v)
    C(d, x, y, 28, b); q = [(x + z * .3, y - z * .85)]
    for k in range(6): q.append((q[-1][0] + r.uniform(-60, 60), q[-1][1] + z * .26))
    d.line(q, fill=a, width=7)
def bologna(d, w, h, a, b, r, p): clock(d, w, h, a, b, r, p, (10, 25))
def barrel(d, w, h, a, b, r, p):
    y = h * .32; R(d, 0, y, w, y + 9, a)
    for k in range(5):
        Y = y + h * .68 * (k + .7) / 5; d.line([(i, Y + 16 * math.sin(i * .006 + k * 1.7 + r.random())) for i in range(0, int(w) + 20, 20)], fill=a, width=5)
    for k in range(r.randint(5, 8)): X = w * (k + .4) / 7; z = h * r.uniform(.08, .2); d.polygon(((X - z * .4, y), (X, y - z), (X + z * .4, y)), fill=a)
    x = w * r.uniform(.3, .7); s = min(w, h) * .17; d.rounded_rectangle((x - s * 1.5, h * .68 - s, x + s * 1.5, h * .68 + s), 40, fill=b)
    for e in (-.8, 0, .8): R(d, x + e * s - 6, h * .68 - s, x + e * s + 6, h * .68 + s, p)
def poppy(d, w, h, a, b, r, p):
    for k in range(r.randint(3, 5)):
        x = w * (k + .6) / 4.6 + r.uniform(-30, 30); y = h * r.uniform(.18, .46); z = min(w, h) * r.uniform(.1, .16); q = [(x + math.sin(t / 9) * 26, y + (h - y) * t / 20) for t in range(21)]; d.line(q, fill=a, width=15)
        if k % 2: C(d, x, y, z * .7, a); d.polygon(turn(x, y - z * .72, z * .42, 9, r.random()), fill=a); d.line((x - z * .3, y - z * .4, x - z * .3, y + z * .4), fill=p, width=7)
        else: [C(d, X, Y, z * .78, b) for X, Y in turn(x, y, z * .55, 5, r.random())]; C(d, x, y, z * .34, a); [C(d, X, Y, 7, p) for X, Y in turn(x, y, z * .2, 8)]
        d.polygon(((x, h * .78), (x + z * 1.3, h * .66), (x + z * .4, h * .86)), fill=a)
def plane(d, w, h, a, b, r, p):
    u = min(w, h); x, y = w * r.uniform(.4, .6), h * .28; d.polygon(((x - u * .44, y + 10), (x + u * .44, y + 10), (x + u * .4, y + 46), (x - u * .4, y + 46)), fill=a); C(d, x, y + 22, u * .07, a); d.polygon(((x - 10, y - u * .2), (x + 10, y - u * .2), (x + 20, y), (x - 20, y)), fill=a); R(d, x - u * .13, y - u * .05, x + u * .13, y - u * .03, a)
    for e in (-.26, -.15, .15, .26): C(d, x + e * u, y + 40, u * .03, a)
    for k in range(r.randint(3, 6)): X, Y, z = w * r.uniform(.08, .92), h * r.uniform(.5, .82), u * r.uniform(.05, .08); d.pieslice((X - z, Y - z, X + z, Y + z), 180, 360, fill=b); d.line((X - z, Y, X, Y + z * 1.3), fill=a, width=5); d.line((X + z, Y, X, Y + z * 1.3), fill=a, width=5); R(d, X - z * .35, Y + z * 1.2, X + z * .35, Y + z * 1.8, a)
    for k in range(3): d.arc((w * (k * .34 - .1), h * .93, w * (k * .34 + .42), h * 1.2), 180, 360, fill=a, width=10)
def circuit(d, w, h, a, b, r, p):
    g = w / 14; x, y = w / 2, h / 2; z = g * 2; n = 5
    for e in range(4):
        for k in range(n):
            t = (k - 2) * g * .7; l = r.uniform(1, 2.4) * g; m = t * r.uniform(1.6, 2.7); q = [(z, t), (z + l, t), (z + l + abs(m - t), m), (max(w, h), m)]; lim = (w / 2 if e % 2 == 0 else h / 2) * r.uniform(.7, .96); q[3] = (max(lim, q[2][0]), m); P = [{0: (x + u, y + v), 1: (x - v, y + u), 2: (x - u, y - v), 3: (x + v, y - u)}[e] for u, v in q]; c = b if r.random() < .2 else a; d.line(P, fill=c, width=10, joint='curve'); C(d, *P[-1], 19, c)
    R(d, x - z, y - z, x + z, y + z, a); R(d, x - z * .62, y - z * .62, x + z * .62, y + z * .62, p); C(d, x, y, z * .3, b)
def servers(d, w, h, a, b, r, p):
    n = r.randint(3, 4); g = w / n; m = int(h / 74)
    for i in range(n):
        R(d, i * g + 12, 0, i * g + g - 12, h, a)
        for j in range(m):
            y = j * h / m; R(d, i * g + 30, y + 9, i * g + g - 30, y + h / m - 9, p)
            for k in range(5): X = i * g + 58 + k * (g - 116) / 4; C(d, X, y + h / m / 2, 12, b if r.random() < .13 else a)
def profile(d, w, h, a, b, r, p):
    s = min(w / 13, h / 13); x0, y0 = w / 2 - s * 5.5, h / 2 - s * 6.5; M = ('00111111000', '01111111100', '11111111110', '11111111110', '11111111111', '11111111110', '11111111111', '11111111111', '01111111110', '00111111100', '00111110000', '01111111000', '11111111100')
    for j, l in enumerate(M):
        for i, c in enumerate(l):
            if c == '1' and (i < 6 or r.random() > (i - 5) * .1): t = max(0, i - 7) * r.random() * s * .8; R(d, x0 + i * s + t, y0 + j * s, x0 + i * s + t + s * .88, y0 + j * s + s * .88, b if (i, j) == (8, 4) or r.random() < .05 else a)
def tentacles(d, w, h, a, b, r, p):
    for k in range(r.randint(5, 8)):
        x = w * (k + .5) / 7; A, f, o = r.uniform(.05, .13) * w, r.uniform(1.5, 3), r.random() * 6; t1 = r.uniform(.6, .97); c = b if k == 2 else a
        for s in range(90): t = s / 89 * t1; X = x + A * math.sin(t * f * 3 + o) * t * 1.6; Y = h - t * h; C(d, X, Y, 48 * (1 - t) + 9, c)
        for s in range(6): t = (s + .6) / 7 * t1; C(d, x + A * math.sin(t * f * 3 + o) * t * 1.6, h - t * h, 15 * (1 - t) + 3, p)
def moons(d, w, h, a, b, r, p):
    n = 5; z = w / 13; m = max(1, int(h / (w * .3)))
    for j in range(m):
        y = h * (j + .5) / m; s = r.randrange(n)
        for i in range(n): x = w * (i + .5) / n; C(d, x, y, z, b if (i, j) == (s, m // 2) else a); k = (i - 2) * z * .75; i != 2 and C(d, x + k, y, z * 1.02, p)
    for _ in range(40): C(d, r.random() * w, r.random() * h, r.uniform(2, 6), a)
def stairs(d, w, h, a, b, r, p):
    n = r.randint(7, 10); x, y = w * r.uniform(.5, .7), h * .1
    for k in range(n): t = k / n; u = (k + 1) / n; z0 = w * (.06 + .5 * u ** 1.5); Y = y + (h - y) * u ** 1.35; Y0 = y + (h - y) * t ** 1.35; X = x + (w / 2 - x) * u; R(d, X - z0, Y0 + (Y - Y0) * .42, X + z0, Y, a)
    R(d, x - w * .05, 0, x + w * .05, y + 24, b)
def forest(d, w, h, a, b, r, p):
    C(d, w * r.uniform(.3, .7), h * .34, min(w, h) * .2, b)
    for k in range(r.randint(11, 17)):
        x = r.random() * w; z = r.uniform(8, 32); d.polygon(((x - z, h), (x - z * .6, 0), (x + z * .6, 0), (x + z, h)), fill=a)
        for _ in range(4): y = h * r.uniform(.05, .6); e = r.choice((-1, 1)); d.line((x, y, x + e * r.uniform(50, 130), y - r.uniform(30, 120)), fill=a, width=9)
def towers(d, w, h, a, b, r, p):
    n = r.randint(6, 9); g = w / n; m = r.randrange(n)
    for i in range(n):
        t = h * r.uniform(.12, .6); c = b if i == m else a; R(d, i * g + 6, t, i * g + g - 6, h, c)
        for j in range(int((h - t) / 40)): R(d, i * g + 24, t + 20 + j * 40, i * g + g - 24, t + 32 + j * 40, p)
def coins(d, w, h, a, b, r, p):
    n = 5; g = w / n; s = h / 17; K = [r.randint(2, 7) + i * 2 for i in range(n)]; r.shuffle(K)
    for i in range(n):
        for j in range(min(14, K[i])): x = i * g + 14 + r.uniform(-7, 7); y = h - (j + 1) * s; d.rounded_rectangle((x, y + 4, x + g - 28, y + s - 4), 16, fill=b if j == min(14, K[i]) - 1 else a)
def crash(d, w, h, a, b, r, p):
    for k in range(7): R(d, 0, h * k / 6 - 2, w, h * k / 6 + 2, a)
    n = 22; c = r.randint(11, 15); y = h * .72; q = []
    for i in range(n): y += (r.uniform(-.1, .045) if i < c else r.uniform(.03, .18)) * h; y = max(h * .06, min(h * .95, y)); q.append((w * i / (n - 1), y))
    d.polygon(q + [(w, h), (0, h)], fill=a); d.line(q, fill=b, width=24, joint='curve')
def saucer(d, w, h, a, b, r, p):
    u = min(w, h); x, y = w * r.uniform(.35, .65), h * .3
    for _ in range(50): C(d, r.random() * w, r.random() * h * .8, r.uniform(2, 7), a)
    d.polygon(((x - u * .1, y), (x + u * .1, y), (x + u * .36, h * .9), (x - u * .36, h * .9)), fill=b); d.pieslice((x - u * .15, y - u * .17, x + u * .15, y + u * .13), 180, 360, fill=a); d.ellipse((x - u * .36, y - u * .07, x + u * .36, y + u * .07), fill=a); [C(d, x + k * u * .1, y, 13, p) for k in range(-3, 4)]
    q = [(0, h)] + [(w * i / 14, h * .9 - r.uniform(0, .05) * h) for i in range(15)] + [(w, h)]; d.polygon(q, fill=a)
def stars(d, w, h, a, b, r, p):
    x, y = w / 2, h / 2
    for k in range(1, 7): C(d, x, y, min(w, h) * .09 * k, None, a, 4)
    for k in range(12): t = k * math.tau / 12; d.line((x, y, x + w * math.cos(t), y + w * math.sin(t)), fill=a, width=3)
    P = [(r.uniform(.06, .94) * w, r.uniform(.06, .94) * h) for _ in range(34)]; [C(d, X, Y, r.choice((9, 13, 20)), a) for X, Y in P]; q = sorted(P[:7]); d.line(q, fill=b, width=9); [C(d, X, Y, 22, b) for X, Y in q]
def cctv(d, w, h, a, b, r, p):
    n = 3; m = max(2, round(h / (w / n) / .75)); g, u = w / n, h / m; hot = (r.randrange(n), r.randrange(m))
    for i in range(n):
        for j in range(m):
            o = (i, j) == hot; x, y = i * g, j * u; R(d, x + 10, y + 10, x + g - 10, y + u - 10, b if o else a); k = r.randrange(4); X, Y = x + g * r.uniform(.3, .7), y + u * .5; z = u * .11
            if o or k == 0: C(d, X, Y - z, z, p); R(d, X - z * 1.3, Y, X + z * 1.3, y + u - 10, p)
            elif k == 1: d.polygon(((x + 10, y + u - 10), (x + g * .45, y + u * .4), (x + g * .55, y + u * .4), (x + g - 10, y + u - 10)), fill=p)
            elif k == 2: R(d, x + g * .35, y + u * .3, x + g * .65, y + u - 10, p); C(d, x + g * .59, y + u * .62, 9, a)
            else: [R(d, x + 24, y + u * (.2 + .15 * l), x + g - 24, y + u * (.24 + .15 * l), p) for l in range(5)]
            C(d, x + 34, y + 34, 9, p)
def fingerprint(d, w, h, a, b, r, p):
    x, y, u = w / 2, h * .54, min(w, h); n = 13; k0 = r.randint(3, 9)
    for k in range(n):
        z = u * .035 * (k + 1); q = []
        for s in range(0, 101): t = math.pi * (1 + s / 100); q.append((x + z * math.cos(t) * .82 + 9 * math.sin(s * .2 + k), y + z * math.sin(t) * 1.05 + 7 * math.sin(s * .13 + k * 2)))
        L = h * r.uniform(.16, .36); q = [(q[0][0], q[0][1] + L)] + q + [(q[-1][0], q[-1][1] + L * r.uniform(.4, 1))]; d.line(q, fill=b if k == k0 else a, width=14, joint='curve')
def target(d, w, h, a, b, r, p):
    x, y, u = w * r.uniform(.4, .6), h * r.uniform(.4, .6), min(w, h)
    for k in range(6, 0, -1): C(d, x, y, u * .085 * k, a if k % 2 == 0 else p)
    R(d, 0, y - 4, w, y + 4, b); R(d, x - 4, 0, x + 4, h, b); C(d, x, y, 30, b); [C(d, x + r.gauss(0, .15) * u, y + r.gauss(0, .15) * u, 17, b) for _ in range(r.randint(3, 7))]
def lineup(d, w, h, a, b, r, p):
    n = r.randint(4, 6); g = w / n; m = r.randrange(n)
    for k in range(9): R(d, 0, h * k / 9, w, h * k / 9 + 4, a)
    for i in range(n): x = (i + .5) * g; t = h * r.uniform(.2, .36); z = g * .2; c = b if i == m else a; C(d, x, t, z, c); d.rounded_rectangle((x - g * .36, t + z * 1.25, x + g * .36, h + 50), 46, fill=c); i % 2 and R(d, x - z * 1.6, t - z * .7, x + z * 1.6, t - z * .5, c) is None and R(d, x - z * .9, t - z * 1.6, x + z * .9, t - z * .6, c)
def mics(d, w, h, a, b, r, p):
    n = r.randint(4, 7); m = r.randrange(n); O = list(range(n)); O.sort(key=lambda i: i == m)
    for i in O: x = w * (i + .6) / (n + .2); X = w / 2 + (x - w / 2) * .35; y = h * r.uniform(.14, .44); z = w * .05; c = b if i == m else a; d.line((X, h, x, y), fill=c, width=17); d.rounded_rectangle((x - z, y - z * 1.9, x + z, y + z), z, fill=c); [R(d, x - z * .7, y - z * 1.3 + k * z * .5, x + z * .7, y - z * 1.3 + k * z * .5 + 6, p) for k in range(4)]
def keys(d, w, h, a, b, r, p):
    n = 7 if h < w * 1.8 else 3; g = w / n; m = int(h / g) + 1; f = ImageFont.truetype(BOLD, int(g * .46)); q = (r.randrange(1, n - 1), r.randrange(1, max(2, m - 1))); L = 'QWERTYUIOPASDFGHJKLZXCVBNM'; k0 = r.randrange(26)
    for j in range(m):
        for i in range(-1, n): x, y = (i + .5 + (j % 2) * .5) * g, (j + .5) * g; o = (i, j) == q; C(d, x, y, g * .42, b if o else a); C(d, x, y, g * .34, None, p, 5); d.text((x, y), '?' if o else L[(k0 + j * 8 + i) % 26], font=f, fill=p, anchor='mm')
def arc(d, w, h, a, b, r, p):
    x0, x1 = w * .06, w * r.uniform(.74, .92); t = h * r.uniform(.1, .2); q = [(x0 + (x1 - x0) * s / 80, h * .86 - (h * .86 - t) * (1 - (2 * s / 80 - 1) ** 2)) for s in range(81)]
    for s in range(0, 80, 3): d.line(q[s:s + 2], fill=a, width=14)
    R(d, 0, h * .86, w, h * .87, a); s = r.randint(28, 50); (X, Y), (U, V) = q[s], q[s + 1]; t = math.atan2(V - Y, U - X); z = min(w, h) * .11; f = lambda u, v: (X + z * (u * math.cos(t) - v * math.sin(t)), Y + z * (u * math.sin(t) + v * math.cos(t))); d.polygon([f(2, 0), f(1.2, -.32), f(-1, -.3), f(-1.6, -.75), f(-1.4, 0), f(-1.6, .75), f(-1, .3), f(1.2, .32)], fill=b)
    for k in range(4): C(d, x1, h * .86, 30 + k * 36, None, b, 7)
    R(d, 0, h * .872, w, h, p); [R(d, w * k / 8 + 10, h * r.uniform(.89, .95), w * k / 8 + w * .09, h, a) for k in range(8)]
def maze(d, w, h, a, b, r, p):
    n = 15; g = w / n; m = max(5, int(h / g)); g2 = h / m; S = {(0, 0)}; T = [(0, 0)]; O = set()
    while T:
        x, y = T[-1]; N = [(u, v) for u, v in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)) if 0 <= u < n and 0 <= v < m and (u, v) not in S]
        if not N: T.pop(); continue
        q = r.choice(N); S.add(q); O.add(frozenset(((x, y), q))); T.append(q)
    for x in range(n):
        for y in range(m):
            if x + 1 < n and frozenset(((x, y), (x + 1, y))) not in O: R(d, (x + 1) * g - 6, y * g2 - 6, (x + 1) * g + 6, (y + 1) * g2 + 6, a)
            if y + 1 < m and frozenset(((x, y), (x, y + 1))) not in O: R(d, x * g - 6, (y + 1) * g2 - 6, (x + 1) * g + 6, (y + 1) * g2 + 6, a)
    R(d, 0, 0, w - 1, h - 1, None, a, 12); u, v = r.randrange(4, n - 3), r.randrange(1, m - 1); C(d, (u + .5) * g, (v + .5) * g2, g * .32, b)
def spines(d, w, h, a, b, r, p):
    m = max(2, round(h / (w * .34))); u = h / m; hot = r.randint(4, 26); k = 0
    for j in range(m):
        x = 10
        while x < w - 30:
            z = r.uniform(.035, .075) * w; t = r.uniform(.08, .3) * u; c = b if k == hot else a; R(d, x, j * u + t, x + z - 7, (j + 1) * u - 18, c); R(d, x + 8, j * u + t + u * .12, x + z - 15, j * u + t + u * .16, p); k += 1; x += z
        R(d, 0, (j + 1) * u - 16, w, (j + 1) * u - 6, a)
def globe(d, w, h, a, b, r, p):
    x, y, z = w / 2, h / 2, min(w, h) * .45; C(d, x, y, z, None, a, 14)
    for k in (.33, .68): d.ellipse((x - z * k, y - z, x + z * k, y + z), outline=a, width=8)
    d.line((x, y - z, x, y + z), fill=a, width=8)
    for k in (-.6, -.3, 0, .3, .6): l = z * math.sqrt(1 - k * k); d.line((x - l, y + k * z, x + l, y + k * z), fill=a, width=8)
    P = [(x + r.uniform(-.6, .6) * z, y + r.uniform(-.6, .6) * z) for _ in range(5)]
    for q in P[1:]: X, Y = P[0]; mx, my = (X + q[0]) / 2, (Y + q[1]) / 2 - z * .35; d.line([((1 - t) ** 2 * X + 2 * t * (1 - t) * mx + t * t * q[0], (1 - t) ** 2 * Y + 2 * t * (1 - t) * my + t * t * q[1]) for t in (k / 20 for k in range(21))], fill=b, width=12)
    for q in P: C(d, *q, 24, b)
def ship(d, w, h, a, b, r, p):
    y = h * .66; x, l = w * .12, w * .76; d.polygon(((x, y), (x + l, y), (x + l * .93, y + h * .14), (x + l * .08, y + h * .14)), fill=a); g = l * .74 / 8
    for i in range(8):
        for j in range(r.randint(2, 5)): R(d, x + l * .04 + i * g, y - (j + 1) * h * .075, x + l * .04 + i * g + g - 7, y - j * h * .075 - 7, b if r.random() < .16 else a)
    R(d, x + l * .82, y - h * .34, x + l * .93, y, a); R(d, x + l * .84, y - h * .3, x + l * .91, y - h * .26, p)
    for k in range(5): Y = y + h * (.13 + k * .045); d.line([(i, Y + 9 * math.sin(i * .018 + k * 1.3)) for i in range(0, int(w) + 10, 10)], fill=a, width=9)
def island(d, w, h, a, b, r, p):
    x = w * r.uniform(.4, .6); d.polygon([(x - w * .32, h * .62)] + [(x - w * .32 + w * .64 * i / 12, h * .62 - h * .16 * math.sin(math.pi * i / 12) * r.uniform(.7, 1.1)) for i in range(1, 12)] + [(x + w * .32, h * .62)], fill=a); R(d, x - w * .06, h * .36, x + w * .06, h * .5, b); d.pieslice((x - w * .05, h * .31, x + w * .05, h * .42), 180, 360, fill=b)
    for e in (-.2, .17, .24): X = x + e * w; d.line((X, h * .55, X + 18, h * .3), fill=a, width=12); [d.line((X + 18, h * .3, X + 18 + 78 * math.cos(t), h * .3 + 52 * math.sin(t)), fill=a, width=12) for t in (-2.8, -2.1, -1.1, -.4, .3, 2.9)]
    for k in range(9): Y = h * (.66 + k * .04); L = w * (.34 + .018 * k); o = r.uniform(-.1, .1) * w; R(d, x - L + o, Y, x + L + o, Y + 8, a)
def cards(d, w, h, a, b, r, p):
    n = r.randint(4, 5); u = min(w, h)
    for k in range(n):
        t = (k - (n - 1) / 2) * .24; X, Y = w / 2 + math.sin(t) * u * .62, h * 1.0 - math.cos(t) * u * .52; c, s = math.cos(t), math.sin(t); f = lambda x, y: (X + u * (x * c - y * s), Y + u * (x * s + y * c)); d.polygon([f(-.17, -.25), f(.17, -.25), f(.17, .25), f(-.17, .25)], fill=p); d.line([f(-.17, -.25), f(.17, -.25), f(.17, .25), f(-.17, .25), f(-.17, -.25)], fill=a, width=12, joint='curve'); o = b if k % 2 else a
        d.polygon([f(0, -.1), f(.075, 0), f(0, .1), f(-.075, 0)], fill=o); [C(d, *f(q, v), 15, o) for q, v in ((-.12, -.2), (.12, .2))]
def gears(d, w, h, a, b, r, p):
    for k, (x, y, z) in enumerate(((.32, .4, .26), (.7, .66, .2), (.74, .24, .14))):
        z *= min(w, h); n = r.randint(9, 15); q = []
        for i in range(n): [q.append((x * w + z * m * math.cos((i + o) * math.tau / n), y * h + z * m * math.sin((i + o) * math.tau / n))) for o, m in ((0, 1), (.28, 1), (.38, 1.2), (.66, 1.2), (.78, 1))]
        d.polygon(q, fill=b if k == 1 else a); C(d, x * w, y * h, z * .58, p); C(d, x * w, y * h, z * .22, b if k == 1 else a)
def factory(d, w, h, a, b, r, p):
    n = r.randint(4, 6); g = w / n; y = h * .62; R(d, 0, y, w, h, a)
    for i in range(n): d.polygon(((i * g, y), (i * g, y - h * .15), ((i + 1) * g, y)), fill=a); R(d, i * g + g * .25, h * .72, i * g + g * .75, h * .88, b if i == 1 else p)
    for k in range(2): x = w * (.58 + k * .2); R(d, x, h * .2 + k * h * .08, x + w * .07, y, a); [C(d, x + w * .03 - j * w * .09, h * (.14 - j * .012) + k * h * .08, 26 + j * 15, b if k else a) for j in range(5)]
def chess(d, w, h, a, b, r, p):
    n = 6 if h < w * 1.8 else 3; g = w / n; m = int(h / g) + 1
    for i in range(n):
        for j in range(m): (i + j) % 2 and R(d, i * g, j * g, i * g + g, j * g + g, a)
    for k in range(r.randint(3, 5)): i, j = r.randrange(n), r.randrange(max(1, m - 1)); x, y = (i + .5) * g, (j + .5) * g; c = b if k == 0 else (p if (i + j) % 2 else a); C(d, x, y - g * .17, g * .15, c); d.polygon(((x - g * .1, y - g * .1), (x + g * .1, y - g * .1), (x + g * .25, y + g * .34), (x - g * .25, y + g * .34)), fill=c)
def ballot(d, w, h, a, b, r, p):
    x, y, u = w / 2, h * .46, min(w, h); d.polygon(((x - u * .14, h * .03), (x + u * .2, h * .08), (x + u * .15, y), (x - u * .19, y)), fill=b); R(d, x - u * .4, y, x + u * .4, h * .94, a); R(d, x - u * .24, y + 22, x + u * .24, y + 40, p); d.line((x - u * .1, h * .7, x - u * .02, h * .8, x + u * .15, h * .6), fill=p, width=32); d.line((x - u * .06, h * .2, x + u * .1, h * .22), fill=p, width=14)
def envelope(d, w, h, a, b, r, p):
    for k in range(3): x, y = w * (.1 + .06 * k), h * (.1 + .11 * k); R(d, x, y, x + w * .68, y + h * .56, p); R(d, x, y, x + w * .68, y + h * .56, None, a, 12); d.line((x, y, x + w * .34, y + h * .32, x + w * .68, y), fill=a, width=12)
    C(d, x + w * .34, y + h * .32, min(w, h) * .09, b); d.polygon(turn(x + w * .34, y + h * .32, min(w, h) * .05, 5, -math.pi / 2), fill=p)
def grave(d, w, h, a, b, r, p):
    for j in range(4):
        n = 3 + j; y = h * (.34 + j * .2); s = h * (.13 + .05 * j)
        for i in range(n): x = w * (i + .5 + r.uniform(-.1, .1)) / n; z = s * .36; c = b if (i, j) == (1, 2) else a; d.pieslice((x - z, y - s, x + z, y - s + z * 2), 180, 360, fill=c); R(d, x - z, y - s + z, x + z, y, c); R(d, x - z * .5, y - s + z * 1.1, x + z * .5, y - s + z * 1.25, p)
        R(d, 0, y, w, y + 6, a)
def mask(d, w, h, a, b, r, p):
    for k, (X, Y) in enumerate(((.36, .42), (.64, .58))):
        x, y, u = X * w, Y * h, min(w, h) * .27; c = b if k else a; d.pieslice((x - u, y - u * 1.5, x + u, y + u * 1.3), 0, 180, fill=c); R(d, x - u, y - u * .8, x + u, y - u * .1, c)
        for e in (-1, 1): d.pieslice((x + e * u * .45 - u * .27, y - u * .42, x + e * u * .45 + u * .27, y + u * .08), 180 if k else 0, 360 if k else 180, fill=p)
        d.pieslice((x - u * .5, y + u * (.25 if k else .5), x + u * .5, y + u * (.95 if k else 1.1)), 0 if k else 180, 180 if k else 360, fill=p)
def wire(d, w, h, a, b, r, p):
    for j in range(r.randint(4, 6)):
        y = h * (j + .6) / 6; q = [(x, y + 20 * math.sin(x * .007 + j)) for x in range(0, int(w) + 20, 20)]; d.line(q, fill=a, width=11)
        for x in range(60 + j * 30, int(w), 170): Y = y + 20 * math.sin(x * .007 + j); c = b if r.random() < .12 else a; d.line((x - 34, Y - 34, x + 34, Y + 34), fill=c, width=10); d.line((x - 34, Y + 34, x + 34, Y - 34), fill=c, width=10)
    for x in (w * .2, w * .8): R(d, x - 17, 0, x + 17, h, a)
def phones(d, w, h, a, b, r, p):
    n = r.randint(3, 4); g = w / n; m = max(1, round(h / (g * 1.7))); u = h / m; hot = r.randrange(n)
    for i in range(n):
        for j in range(m):
            x, y = i * g + g * .12, j * u + u * .06; o = i == hot and j == m // 2; d.rounded_rectangle((x, y, x + g * .76, y + u * .88), 34, fill=b if o else a); R(d, x + 16, y + 46, x + g * .76 - 16, y + u * .8, p)
            for k in range(4): l = r.random() < .5; X = x + 30 + (0 if l else g * .2); Y = y + 64 + k * u * .17; Y + u * .1 < y + u * .8 and d.rounded_rectangle((X, Y, X + g * .44, Y + u * .1), 15, fill=b if o else a)
def atom(d, w, h, a, b, r, p):
    x, y, z = w / 2, h / 2, min(w, h) * .46; n = r.randint(3, 4)
    for k in range(n): t = k * math.pi / n + .3; q = [(x + z * (math.cos(s) * math.cos(t) - .36 * math.sin(s) * math.sin(t)), y + z * (math.cos(s) * math.sin(t) + .36 * math.sin(s) * math.cos(t))) for s in (i * math.tau / 90 for i in range(91))]; d.line(q, fill=a, width=13); C(d, *q[r.randrange(90)], 30, b)
    C(d, x, y, z * .17, b)
def brain(d, w, h, a, b, r, p):
    x, y, u = w * .46, h * .46, min(w, h) * .4; C(d, x, y, u, a); R(d, x - u * .5, y + u * .5, x + u * .25, h, a); d.polygon(((x + u * .85, y - u * .1), (x + u * 1.22, y + u * .4), (x + u * .7, y + u * .6)), fill=a); R(d, x, y + u * .45, x + u * .72, y + u * .86, a); q = []
    n = r.randint(3, 5)
    for s in range(300): t = s / 299; q.append((x + u * .7 * t * math.cos(t * n * math.tau), y - u * .08 + u * .7 * t * math.sin(t * n * math.tau)))
    d.line(q, fill=p, width=19, joint='curve'); C(d, *q[0], 28, b)
def map_pins(d, w, h, a, b, r, p):
    contours(d, w, h, a, a, r, p); P = sorted((r.uniform(.1, .9) * w, r.uniform(.2, .85) * h) for _ in range(r.randint(4, 6))); d.line(P, fill=b, width=8)
    for x, y in P: d.polygon(((x - 24, y - 42), (x + 24, y - 42), (x, y)), fill=b); C(d, x, y - 56, 32, b); C(d, x, y - 56, 12, p)
def boot(d, w, h, a, b, r, p):
    P = ((.2, .12), (.34, .06), (.5, .04), (.62, .09), (.58, .16), (.5, .2), (.55, .32), (.66, .43), (.8, .55), (.92, .64), (.87, .67), (.78, .62), (.8, .72), (.74, .83), (.7, .8), (.7, .7), (.6, .6), (.48, .5), (.38, .38), (.32, .26), (.2, .24)); o, s = (w - min(w, h)) / 2, min(w, h); e = (h - s) / 2; f = lambda x, y: (o + x * s, e + y * s); d.polygon([f(*q) for q in P], fill=a); d.polygon([f(*q) for q in ((.5, .84), (.68, .84), (.66, .94))], fill=a); d.polygon([f(*q) for q in ((.18, .52), (.27, .5), (.27, .68), (.19, .7))], fill=a)
    for q in r.sample(((.3, .14), (.47, .16), (.45, .4), (.52, .47), (.66, .57), (.6, .87), (.55, .38)), 3): C(d, *f(*q), 20, b); C(d, *f(*q), 44, None, b, 7)
def tower(d, w, h, a, b, r, p):
    x = w * r.uniform(.4, .6); u = min(w, h); d.polygon(((x - u * .1, h * .36), (x + u * .1, h * .36), (x + u * .15, h * .95), (x - u * .15, h * .95)), fill=a); R(d, x - u * .15, h * .2, x + u * .15, h * .36, a); d.polygon(((x - u * .19, h * .2), (x, h * .08), (x + u * .19, h * .2)), fill=a); R(d, x - u * .1, h * .24, x + u * .1, h * .31, b)
    e = r.choice((-1, 1)); d.polygon(((x + e * u * .1, h * .27), (w / 2 + e * w * .5, h * .5), (w / 2 + e * w * .5, h * .95)), fill=b); R(d, 0, h * .95, w, h * .97, a)

# subjects that only ever get a plain picture: no masks, targets, coins, graves or other props
SOBER = re.compile(r"holocaust|auschwitz|concentration camp|genocid|massacre|atroc|comfort wom|unit 731|war crim|human experiment|inhuman experiment|medical|child abuse|children|minors|suicid|sextort|traffick|torture|death squad|shinzo abe|jew|antisemit|schiff|israel|hiroshima|murderer|lynch(ing|ed)|slaver|racis[tm] attack|aldo moro|moro affair|victims", re.I)
PLAIN_ART = (redacted, archive, cabinets, contours, waves, forest, rosette, columns)
# ---------- which pictures suit which subject. The first patterns to match the title and tags are tried first. ----------
THEMES = [(r'gladio|stay.behind|secret arm', (barrel, redacted, map_pins, keyhole)), (r'phoenix|counterinsurgen|vietnam|laos', (plane, contours, forest, globe)), (r'bologna|piazza fontana|strategy of tension|years of lead|ordine nuovo|\bmoro\b|ital(y|ian)', (bologna, boot, rails, broken, ranks)), (r'serial kill|murder|homicide|forensic|criminolog', (fingerprint, lineup, street, forest)), (r'mishima|yakuza|samurai|shinto|nippon|kokury', (torii, fuji, seigaiha, mask)), (r'manchu|railway|south manchuria', (rails, factory, seigaiha, ship)), (r'unit 731|atroc|war crime|massacre|genocid|holocaust|camp', (wire, redacted, archive)),
  (r'mkultra|mind control|psycholog|brainwash|psyop|propaganda', (brain, spiral, megaphone, halftone)), (r'nuclear|atomic|hiroshima', (atom, globe)), (r'noir|detective|hardboiled|ellroy|crime fiction', (blinds, street, fingerprint, lineup)), (r'television|\btv\b|broadcast', (static, strip, antenna)), (r'film|cinema|screen|movie|hollywood|director', (reel, beam, strip, blinds)), (r'ufo|flying saucer|extraterrestrial|alien', (saucer, stars, antenna)), (r'pynchon|rocket', (arc, maze, spines)),
  (r'epstein|traffick|blackmail', (island, envelope, keyhole, cabinets)), (r'opium|heroin|cocaine|drug|narco|cartel', (poppy, plane, ship, coins)), (r'mafia|organi[sz]ed crime|yakuza|gang|racket', (cards, coins, lineup, street)), (r'artificial|algorithm|\bai\b|palantir|data|techno|digital|platform', (circuit, servers, profile, network, cctv)), (r'meme|online|internet|social media|telegram|alt.right|discord', (phones, network, profile, keys)), (r'surveil|undercover|informant|police|policing|entrapment|cointelpro|fbi', (cctv, fingerprint, lineup, keyhole)),
  (r'nine angles|o9a|occult|satan|esoteric|magic|witch', (moons, stars, forest, maze)), (r'lovecraft|weird|cosmic|horror|eerie|monst|zombie|gothic', (tentacles, stairs, forest, moons)), (r'mccarthy|red scare|hearing|testimon|committee', (mics, keys, lineup)), (r'election|democra|vote|populis', (ballot, ranks, columns)), (r'assassin|kennedy|sniper|coup', (clock, chess, redacted, keyhole)), (r'neoliberal|capital|financ|money|bank|econom|corporat|rentier', (towers, coins, crash, factory, gears)), (r'marx|labou?r|worker|class|industr', (gears, factory, broken)),
  (r'empire|imperial|colonial|global|international|transnational|vietnam|latin america|guatemala|congo|africa', (globe, ship, plane, contours)), (r'conspirac|paranoi|deep state|parapolitic', (maze, network, halftone, cabinets, spiral)), (r'terror|violence|militia|order of', (clock, broken, wire, redacted)), (r'novel|fiction|literar|narrat|poet|reading|author|wolfe|gibson|ballard', (spines, maze, stairs, keys, mask)), (r'archive|document|secre|classified|memor', (cabinets, redacted, archive, envelope)), (r'cia|intelligence|covert|spy|spies|espionage|agency', (keyhole, antenna, numbers, chess, envelope, redacted)),
  (r'fascis|nazi|hitler|mussolini|far.right|radical right|authoritarian', (arcade, megaphone, ranks, broken, tower, archive)), (r'japan|tokyo|showa', (fuji, seigaiha, torii, waves)), (r'military|army|war', (plane, ranks, tower, contours)), (r'', (rosette, waves, contours, columns, network, spiral, halftone, archive, stars, spines))]
#         paper,            ink,             line,            accent
COLOUR = [((240, 234, 218), (28, 30, 38), (44, 70, 122), (190, 44, 46)), ((246, 246, 243), (18, 18, 20), (40, 41, 45), (208, 34, 44)), ((28, 66, 62), (244, 240, 226), (128, 178, 164), (240, 196, 92)), ((178, 46, 42), (255, 246, 234), (252, 216, 190), (34, 18, 20)), ((226, 232, 240), (20, 34, 62), (58, 88, 142), (216, 84, 40)), ((246, 206, 92), (34, 28, 22), (62, 48, 32), (196, 44, 38)), ((66, 42, 84), (248, 238, 244), (172, 136, 198), (246, 156, 112)), ((206, 196, 176), (38, 30, 24), (88, 66, 46), (156, 34, 32)), ((58, 72, 60), (242, 240, 226), (168, 180, 150), (232, 132, 56)), ((24, 26, 32), (240, 240, 236), (104, 114, 134), (70, 186, 200)),
          ((232, 120, 66), (32, 20, 16), (74, 30, 22), (255, 240, 214)), ((36, 62, 104), (240, 242, 246), (138, 168, 212), (250, 204, 80)), ((244, 214, 206), (62, 20, 34), (138, 44, 66), (26, 92, 96)), ((168, 198, 186), (18, 42, 40), (30, 84, 80), (196, 56, 40)), ((92, 24, 34), (250, 234, 220), (206, 122, 108), (244, 196, 96)), ((214, 208, 226), (38, 28, 66), (92, 72, 148), (224, 92, 64)), ((16, 48, 58), (236, 242, 236), (78, 140, 150), (240, 104, 76)), ((236, 226, 190), (44, 46, 24), (104, 112, 52), (200, 76, 36)), ((120, 138, 150), (14, 18, 24), (34, 44, 56), (252, 226, 120)), ((250, 250, 250), (20, 30, 90), (34, 62, 190), (240, 70, 50))]
#          the picture's box,        where the title goes: x, top, width, height, and whether the picture runs to the edges
LAYOUT = [((36, 510, 644, 906), (40, 116, 600, 372)), ((36, 108, 644, 506), (40, 528, 600, 380)), ((0, 90, 680, 500), (40, 526, 600, 382)), ((0, 470, 680, 912), (40, 112, 600, 344)), ((36, 112, 226, 900), (252, 112, 394, 790)), ((454, 112, 644, 900), (36, 112, 394, 790)), ((0, 90, 680, 912), (64, 0, 552, 300)), ((150, 560, 530, 904), (40, 116, 600, 424))]
PAST = []
def pick(L, seed, used, n):
    L = list(L); random.Random(seed).shuffle(L); return next((x for x in L if x not in used[-n:]), None)
def choose(e):
    s = zlib.crc32(e['id'].encode()); text = ' '.join([e['t']] + [str(t) for t in e.get('tg') or []]).lower(); topic = ' '.join(t.replace('-', ' ') for t in e.get('tp') or []); title = e['t'].lower(); art = None; used = [q[0] for q in PAST]
    if SOBER.search(title + ' ' + text if not e.get('soft') else ''): art = pick(PLAIN_ART, s, used, 4)
    for where, n in () if art else ((title, 14), (text, 14), (title, 5), (text, 5), (topic, 5)):
        for pat, L in THEMES[:-1]:
            if re.search(pat, where): art = pick(L, s, used, n)
            if art: break
        if art: break
    art = art or pick(THEMES[-1][1], s, used, 5) or rosette; col = pick(range(len(COLOUR)), s + 1, [q[1] for q in PAST], 9); tall = (spines, cctv, servers, numbers, strip, seigaiha, forest, towers, maze, chess, phones, ranks, tentacles, keys, blinds, arcade, wire, circuit)
    lay = pick([k for k in range(8) if (k not in (4, 5) or art in tall and len(e['t']) < 90) and (k != 6 or art in tall + (contours, waves, network, spiral, stars) and len(e['t']) < 110)], s + 2, [q[2] for q in PAST], 3)
    for k in range(60):                                              # never the same picture, colours and layout twice
        if (art, col, lay) not in PAST: break
        col = pick(range(len(COLOUR)), s + 3 + k, [q[1] for q in PAST], 4)
    PAST.append((art, col, lay)); return PAST[-1]
MADE = {}
def cover(e, want=None, band='ACADEMIC PAPER'):
    if e['id'] not in MADE: MADE[e['id']] = want if want else choose(e)
    draw, c, k = MADE[e['id']]; paper, ink, line, accent = COLOUR[c]; (x0, y0, x1, y1), (tx, top, wide, tall) = LAYOUT[k]; title = html.unescape(e['t']); im = Image.new('RGB', (W, H), paper); w, h = (x1 - x0) * 2, (y1 - y0) * 2; a = Image.new('RGB', (w, h), paper)
    draw(ImageDraw.Draw(a), w, h, line, accent, random.Random(zlib.crc32(e['id'].encode())), paper); im.paste(a.resize((w // 2, h // 2), Image.LANCZOS), (x0, y0)); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, 86), fill=NAVY); d.rectangle((0, 86, W, 90), fill=(255, 255, 255)); d.text((W / 2, 43), band, font=ImageFont.truetype(BOLD, 56), fill=(255, 255, 255), anchor='mm')
    for s in range(70 if k not in (4, 5) else 58, 21, -2):
        f = face(title, BOLD, s); L = wrap(d, title, f, wide)
        if len(L) * s * 1.2 <= tall and max(d.textlength(l, font=f) for l in L) <= wide: break
    L = L[:int(tall / (s * 1.2)) or 1]
    if k == 6: z = len(L) * s * 1.2; top = 500 - z / 2; d.rectangle((40, top - 30, W - 40, top + z + 30), fill=paper); d.rectangle((40, top - 30, W - 40, top + z + 30), outline=accent, width=6)
    d.rectangle((0, 912, W, H), fill=paper); y = top
    for l in L: d.text((tx, y), l, font=f, fill=ink); y += s * 1.2
    who = ' '.join(x for x in (html.unescape(e.get('by') or '').strip(), f"({e.get('y') or 'n.d.'})") if x)
    f = face(who, BOOK, 27); L = wrap(d, who, f, W - 80); L = L[:1] + ([L[1] + ('...' if len(L) > 2 else '')] if len(L) > 1 else [])
    d.rectangle((40, 922, W - 40, 925), fill=ink); y = 936
    for l in L: d.text((40, y), l, font=f, fill=ink); y += 36
    return im
if __name__ == '__main__':                                          # python3 walk/paper_covers.py OUT.png [start]: 60 covers on one sheet, to look at
    import json, sys
    A = [e for e in json.load(open(os.path.join(HERE, '../data/catalogue.json')))['entries'] if e.get('ap')]; n = int((sys.argv + ['', '0'])[2] or 0); S = Image.new('RGB', (12 * 170, 5 * 256), (30, 30, 30))
    for i, e in enumerate(A[:n + 60]):
        if i < n: MADE[e['id']] = choose(e); continue
        S.paste(cover(e).resize((166, 250), Image.LANCZOS), ((i - n) % 12 * 170, (i - n) // 12 * 256))
    S.save((sys.argv + ['covers.png'])[1])
