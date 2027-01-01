/* Things on show in the entrance hall: a framed picture and two boards of clippings.
   CLIPS is the list to edit. `q` finds related titles on the shelves for the panel that opens on a click. The headlines are written for this room, not copied from a newspaper. */
import * as T from './three.module.min.js';

export const CLIPS = [
  { t: 'Arms cash went to Contras', d: '25 November 1986', q: /iran[- ]contra|\bcontras\b/i, note: 'Attorney General Edwin Meese says profits from secret arms sales to Iran were passed to rebels fighting the government of Nicaragua. Oliver North is fired and John Poindexter resigns.' },
  { t: 'Regulators shut the BCCI', d: '5 July 1991', q: /\bBCCI\b|bank of credit and commerce/i, note: 'The Bank of Credit and Commerce International is closed in a coordinated raid across several countries. A US Senate report later describes fraud, laundered money and accounts used by the CIA.' },
  { t: 'Eight shot dead at Aalst supermarket', d: '9 November 1985', q: /brabant|nijvel/i, note: 'The Brabant Killers strike for the last time. Their raids on shops around Belgium leave 28 dead between 1982 and 1985. Nobody has ever been convicted of the killings.' },
  { t: 'Soldiers took my golden Buddha, says locksmith', d: 'Baguio, 1971', q: /yamashita|golden lily|gold warriors/i, note: 'Rogelio Roxas says he dug up part of Yamashita\u2019s gold, the war loot said to be buried in the Philippines, and that men sent by President Marcos seized it. Most historians doubt the hoard exists.' },
  { t: 'Andreotti admits secret army', d: '24 October 1990', q: /gladio|stay[- ]behind/i, note: 'Italy\u2019s prime minister tells parliament about Gladio, a hidden stay-behind network set up with NATO allies in the Cold War. Similar networks come to light across western Europe.' },
  { t: 'Secret lodge list names 962', d: '21 May 1981', q: /\bP2\b|propaganda due|licio gelli/i, note: 'The government publishes the membership list of Propaganda Due, found at a property of Licio Gelli. Ministers, generals, spy chiefs and editors are on it. The cabinet falls within days.' },
  { t: 'Vatican-linked banker found hanged under bridge', d: '18 June 1982', q: /\bcalvi\b|banco ambrosiano|vatican bank/i, note: 'Roberto Calvi, chairman of the failing Banco Ambrosiano, is found beneath Blackfriars Bridge in London with bricks in his clothes. Five people are later tried for murder and acquitted.' },
  { t: 'CIA drugged unwitting Americans', d: '3 August 1977', q: /mk-?ultra|mind control/i, note: 'Senators hear how the MKUltra programme tested LSD and other drugs on people who never agreed to it. Most of its files had been destroyed in 1973 on the orders of Richard Helms.' }
];
const FOO = { t: 'Foo Fighter', d: 'Rhine valley, winter 1944', q: /foo[- ]fighter|\bUFOs?\b|flying saucer/i, photo: 1, note: 'Night fighter crews of the US 415th squadron reported glowing balls of light that followed their aircraft over the Rhine. They called them foo fighters. No explanation was ever settled on. This picture is an artist\u2019s impression, not a wartime photograph.' };
const BOARD = 7.98;

export function arrange({ SOUTH, box, art }) {
  const hang = (v, x, y, w, h) => art.push({ v, x, y, z: SOUTH - .08, ry: Math.PI, nx: 0, nz: -1, w, h });
  hang(FOO, 2.85, 1.8, 1.56, 1.17);
  for (const s of [-1, 1]) box(s * BOARD, 1.95, SOUTH - .02, 3.3, 2.75, .05, '#2c2c2c');
  CLIPS.forEach((v, i) => hang(v, (i < 4 ? 1 : -1) * BOARD + (i % 2 ? .79 : -.79), 1.95 + (i % 4 < 2 ? .65 : -.65), 1.45, 1.2));
}

const SERIF = 'Georgia,"Times New Roman",serif';
function clipping(g, W, H, v, wrap) {
  const P = 34, w = W - P * 2; g.fillStyle = '#d6d2c8'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(40,36,30,${Math.random() * .07})`; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
  g.fillStyle = '#17161a'; g.textBaseline = 'top'; g.font = `italic 25px ${SERIF}`; g.fillText(v.d, P, 24); g.fillRect(P, 60, w, 3);
  let s = 104, L; do { s -= 3; g.font = `bold ${s}px ${SERIF}`; L = wrap(g, v.t, w); } while (s > 40 && (L.length * s > H * .42 || L.some(l => g.measureText(l).width > w)));
  L.forEach((l, i) => g.fillText(l, P, 76 + i * s)); const y = 76 + L.length * s + 18; g.fillRect(P, y, w, 1.5);
  const col = (w - 30) / 2; let q = 31, K, n; do { q--; g.font = `${q}px ${SERIF}`; K = wrap(g, v.note, col); n = Math.ceil(K.length / 2); } while (q > 15 && n * q * 1.28 > H - y - 40);
  K.forEach((l, i) => g.fillText(l, P + (i < n ? 0 : col + 30), y + 18 + i % n * q * 1.28)); g.fillRect(W / 2, y + 18, 1.5, n * q * 1.28);
}
/* a night sky, a twin-engined fighter seen from behind, and the lights that followed it */
function foo(g, W, H) {
  const d = g.createLinearGradient(0, 0, 0, H); d.addColorStop(0, '#141414'); d.addColorStop(.62, '#4a4a49'); d.addColorStop(1, '#1b1b1b'); g.fillStyle = d; g.fillRect(0, 0, W, H);
  const puff = (x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  for (let i = 0; i < 46; i++) puff(i * 137 % W, H * .6 + i * 53 % (H * .34), 60 + i * 31 % 90, i % 3 ? '150,150,148' : '20,20,20', .2);
  g.save(); g.translate(W * .36, H * .5); g.rotate(-.1); g.fillStyle = '#070707';
  g.beginPath(); g.moveTo(-235, -8); g.lineTo(-30, -9); g.lineTo(30, -9); g.lineTo(235, -8); g.lineTo(235, -2); g.lineTo(30, 13); g.lineTo(-30, 13); g.lineTo(-235, -2); g.fill();
  const o = (x, y, a, b) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); }; o(0, 2, 25, 33); o(-82, 5, 20, 21); o(82, 5, 20, 21); g.fillRect(-78, -24, 156, 7); g.beginPath(); g.moveTo(-6, -20); g.lineTo(-3, -82); g.lineTo(6, -82); g.lineTo(7, -20); g.fill();
  g.strokeStyle = 'rgba(210,210,205,.3)'; g.lineWidth = 2; for (const x of [-82, 82]) { g.beginPath(); g.arc(x, 5, 50, 0, 7); g.stroke(); } g.restore();
  for (const [x, y, r] of [[.74, .27, 30], [.85, .41, 22], [.67, .47, 16], [.91, .2, 12]]) { puff(W * x, H * y, r * 5, '255,255,250', .5); puff(W * x, H * y, r * 1.5, '255,255,255', 1); puff(W * x, H * y, r, '255,255,255', 1); }
  for (let i = 0; i < 24000; i++) { g.fillStyle = Math.random() > .5 ? `rgba(255,255,255,${Math.random() * .13})` : `rgba(0,0,0,${Math.random() * .2})`; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
  g.strokeStyle = '#d9d7d0'; g.lineWidth = 44; g.strokeRect(0, 0, W, H); g.fillStyle = '#d9d7d0'; g.fillRect(0, H - 76, W, 76); g.fillStyle = '#17161a'; g.font = `italic 36px ${SERIF}`; g.textBaseline = 'middle'; g.fillText('Foo Fighter. Rhine valley, 1944', 30, H - 39);
}

export function curioSet({ G, real, mirror, pile, basic, keep, plane, wrap, tint }) {
  const both = o => { real.add(o); const n = o.clone(); mirror.add(n); return n; };
  const shot = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = keep(new T.CanvasTexture(c)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const list = [], red = basic('#d7263d'), ball = keep(new T.SphereGeometry(.022, 10, 8));
  G.art.forEach((a, i) => {
    const map = a.v.photo ? shot(1024, 768, foo) : shot(768, Math.round(768 * a.h / a.w), (g, w, h) => clipping(g, w, h, a.v, wrap));
    const m = new T.Mesh(plane, basic(tint, { map })); m.position.set(a.x, a.y, a.z); m.scale.set(a.w, a.h, 1); m.rotation.set(0, Math.PI, a.v.photo ? 0 : (i * 29 % 7 - 3) * .009); both(m);
    if (a.v.photo) list.push([a.x, a.y, G.SOUTH - .03, a.w + .16, a.h + .16, .06, 'wood', '#4a3629']);
    else { const p = new T.Mesh(ball, red); p.position.set(a.x, a.y + a.h / 2 - .035, a.z - .012); both(p); } });
  pile(list);
}
