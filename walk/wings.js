/* Two side wings for a list room. The middle of the room keeps its old set; a gate in each side wall leads to new scenes.
   A wing runs from x = 10 to 24 (or -10 to -24) and z = -2.6 to 8. The gates are at z = -.5, where the walking path runs. */
import * as T from './three.module.min.js';
import { kit, note, wrap, H, inter } from './talk.js';
export { T, note, wrap, H, inter };
export const CORE = 9.8, WING = { WX: 24, CEIL: 4.5, NAVE: 1.7, ROWGAP: 3.4, wings: 1 };
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/* a panel with buttons: [label, key, class] */
export const ask = (w, t, by, body, btns, on) => w.panel(`<h2>${t}</h2>${by ? `<p class="by">${by}</p>` : ''}${body}<div class="acts">${btns.map(([l, k, c]) => `<button class="btn ${c || ''} wide" data-k="${k}">${l}</button>`).join('')}</div>`, b => on(b.dataset.k));
/* the same panel again with the next line each time */
export const deck = (t, by, lines, btn, foot = '') => { let i = 0; const go = w => { const l = lines[i++ % lines.length]; w.Sound.cue('page'); ask(w, t, by, `${l.map ? l.map((p, n) => `<p>${n ? p : `<b>${p}</b>`}</p>`).join('') : `<p>${l}</p>`}${foot}`, [[btn, 1, 'red']], () => go(w)); }; return go; };
export function wing(k) {
  const K = kit(k), L = [], { solid, real, unit, ticks, G, lamp, pile } = k, { mesh, cyl, card, flat, say, block, lam, shot } = K;
  const box = (x, y, z, w, h, d, c, m = 'plain') => L.push([x, y, z, w, h, d, m, c]), X = (s, u) => s * (10 + u);
  /* a wall you cannot walk through, standing on the floor */
  const wall = (x, z, w, d, h, c, m = 'plain', y = 0) => { box(x, y + h / 2, z, w, h, d, c, m); if (!y) solid.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]); };
  const gate = (s, text, bg, fg, font = inter, wt = 900, post = bg) => { for (const z of [-1.714, .714]) wall(s * 9.9, z, .34, .22, 2.6, post); box(s * 9.9, 2.9, -.5, .34, .6, 2.66, post); if (!k.R?.open && G.CEIL > 3.2) box(s * 9.9, (3.2 + G.CEIL) / 2, -.5, .19, G.CEIL - 3.2, 2.66, post); for (const f of [-1, 1]) card(say(text, 900, 200, bg, fg, 96, font, wt), 2.5, .555, s * 9.9 + f * .176, 2.9, -.5, f * H); };
  const table = (x, z, w, d, h, c, m = 'wood') => { box(x, h - .03, z, w, .06, d, c, m); for (const a of [-1, 1]) for (const b of [-1, 1]) box(x + a * (w / 2 - .06), (h - .06) / 2, z + b * (d / 2 - .06), .06, h - .06, .06, c, m); block(x, z, w, d); };
  const round = (x, z, r, h, c, top = c) => { mesh(cyl(r, r, .04, 28), top, x, h, z); mesh(cyl(.03, .03, h, 8), c, x, h / 2, z); mesh(cyl(r * .5, r * .55, .03, 20), c, x, .015, z); block(x, z, r * 1.5, r * 1.5); };
  const chair = (x, z, a, c, c2 = c) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = a; real.add(g); mesh(unit, c, 0, .45, 0, [.44, .06, .44], g); mesh(unit, c, 0, .78, -.2, [.44, .56, .05], g); for (const e of [-.18, .18]) for (const f of [-.18, .18]) mesh(unit, c2, e, .22, f, [.04, .44, .04], g); block(x, z, .4, .4); return g; };
  const person = (x, z, a, o) => K.folk(x, z, a, o), done = () => pile(L), grp = (x, y, z, a = 0) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = a; real.add(g); return g; };
  return { ...K, L, box, X, wall, gate, table, round, chair, person, done, grp, unit, ticks, lamp, real };
}
