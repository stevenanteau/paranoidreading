/* The three rooms. walk.js decides where every shelf, sign and book goes; this file decides what they are made of.
   To add a room, add an entry to ROOMS. `paint` maps the plain colours used in walk.js to [texture, colour]. */
import * as T from './three.module.min.js';
import { lampPool, still as settle } from './thrift.js';
import { DEN_LOOKS, DOOR, ICON, FLOOR_LOOKS, STORE_LOOK, VAULT_LOOK, AUTOPSY_LOOK, YARD_LOOK, LAWN_LOOK } from './plans.js';
import { furnish, pitOf } from './hall.js';
import { curioSet } from './curios.js';
import { librarian } from './librarian.js';
import { marxShelf } from './marx.js';
import { bookClub } from './club.js';
import { turinSet } from './turin.js';

const lib = '"Inter Tight",Helvetica,Arial,sans-serif';
export const ROOMS = {
  library: {
    name: 'Modern library', font: lib, weight: 900, fog: '#050505', near: 9, far: 34, sky: ['#ffffff', '#3a3a3a', 2.2], sun: .9, tint: [1, 1, 1], paint: {},
    pal: { red: ['#d7263d', '#ffffff'], white: ['#ececec', '#0a0a0a'], film: ['#1a1a1a', '#ffffff'], door: ['#0b0b0b', '#333333', '#ececec'], screen: ['#dcdcdc', '#0a0a0a', '#d7263d'], plinth: ['#e4e4e4', '#0a0a0a', '#b81c31'], wall: ['#202020', '#ececec', '#ff5a70'] },
    board: 'It is all connected', door: 'No such department', wall: 'Fiction is how it was imagined. Non-fiction is how it was done.', string: '#d7263d'
  },
  dungeon: {
    name: 'Medieval dungeon', font: '"Grenze Gotisch","Inter Tight",serif', file: ['Grenze Gotisch', 'grenze-gotisch.woff2'], weight: 700, big: 1.22, fog: '#050608', near: 5, far: 27, sky: ['#8794ad', '#14151a', .85], sun: .12, tint: [1, .9, .77],
    paint: { '#3b3b3b': ['wood', '#6a5a50'], '#777777': ['wood', '#8a7466'], '#141414': ['wood', '#3a312c'], '#2a2a2a': ['wood', '#54463e'], '#0d0d0d': ['wood', '#241e1b'], '#1a1a1a': ['wood', '#4a3e37'], '#101010': ['stone', '#77797f'],
      '#1b1b1b': ['stone', '#80838b'], '#202020': ['stone', '#80838b'], '#0b0b0b': ['stone', '#3c3e44'], '#5e101c': ['stone', '#4a4c52'], '#151515': ['wood', '#3a302a'], '#2b2b2b': ['stone', '#95989f'], '#0a0a0a': ['wood', '#30272299'.slice(0, 7)], '#444444': ['metal', '#33353a'], '#e4e4e4': ['stone', '#a3a6ad'], '#d7263d': ['stone', '#c3c6cc'], '#2c2c2c': ['wood', '#4a3d35'], '#4d4d4d': ['stone', '#8b8e96'], '#3c3c3c': ['stone', '#80838b'] },
    pal: { red: ['#6e1220', '#f1ece9'], white: ['#c4c7cc', '#15161a'], film: ['#23262e', '#d9dce2'], door: ['#241b17', '#0b0807', '#d9c9bd'], screen: ['#5c0f1b', '#efe9e6', '#d8b56a'], plinth: ['#8f9299', '#111216', '#5a0d18'], wall: ['#430b15', '#efe9e6', '#dfbf7a'], title: ['#3a1016', '#d9c08a'] },
    board: 'All threads lead down', door: 'Do not knock', wall: 'Abandon certainty, all who enter here.', string: '#a3142a'
  },
  archive: {
    name: 'The basement archive', font: '"Special Elite","Courier New",monospace', file: ['Special Elite', 'special-elite.woff2'], weight: 400, big: .84, fog: '#0a1012', near: 8, far: 31, sky: ['#d5ebe6', '#2e3a3a', 1.25], sun: .3, tint: [.93, 1, .97],
    paint: { '#3b3b3b': ['metal', '#7f8b8a'], '#777777': ['metal', '#a7b2b0'], '#141414': ['metal', '#465150'], '#2a2a2a': ['metal', '#6d7877'], '#0d0d0d': ['metal', '#36403f'], '#1a1a1a': ['metal', '#77827f'], '#101010': ['metal', '#5d6a69'],
      '#1b1b1b': ['block', '#7d8b8a'], '#202020': ['block', '#7d8b8a'], '#0b0b0b': ['plaster', '#39403f'], '#5e101c': ['plaster', '#1d2727'], '#151515': ['metal', '#49504f'], '#2b2b2b': ['metal', '#4b5655'], '#0a0a0a': ['metal', '#3e4847'], '#444444': ['metal', '#5a6362'], '#e4e4e4': ['metal', '#6f7c7a'], '#d7263d': ['metal', '#8d9997'], '#2c2c2c': ['cork', '#a0816a'], '#4d4d4d': ['metal', '#6d7977'], '#3c3c3c': ['block', '#7d8b8a'] },
    pal: { red: ['#e6ebe8', '#a3192b'], white: ['#e6ebe8', '#16211f'], film: ['#22302f', '#e6ebe8'], door: ['#5b6766', '#3a4443', '#0d1413'], screen: ['#dfeeea', '#13201e', '#a3192b'], plinth: ['#e6ebe8', '#16211f', '#a3192b'], wall: ['#e2e9e6', '#16211f', '#a3192b'] },
    board: 'Who benefits?', door: 'Room does not exist', wall: 'Every file in this room was reported missing.', string: '#c21f35'
  }
};

export const LOOKS = { ...ROOMS, ...DEN_LOOKS, ...FLOOR_LOOKS, gallery: STORE_LOOK, bunker: VAULT_LOOK, autopsy: AUTOPSY_LOOK, boxcar: { ...DEN_LOOKS.boxcar, ...YARD_LOOK, paint: { ...DEN_LOOKS.boxcar.paint, ...YARD_LOOK.paint } }, backyard: { ...DEN_LOOKS.backyard, ...LAWN_LOOK } };
const cache = {};                                  // textures are shared by every floor
/* a room's own files, fetched the first time you head for it. What they export is gathered in MOD. */
const FILES = { backroom: ['dens', 'gumshoe'], parlour: ['dens', 'corner'], rooftop: ['dens', 'riders'], pharmacy: ['dens', 'pills'], dig: ['dens', 'jerry'], graveyard: ['dens', 'ghost'], study: ['dens', 'brew'], screens: ['dens', 'station'], boxcar: ['yard'], backyard: ['lawn'], brabant: ['brabant'], gallery: ['store'], bunker: ['vault'], autopsy: ['autopsy'], bayou: ['floors'], alley: ['floors'] };
export const MOD = {}, here = new Set(Object.keys(ROOMS)), got = {};
const lettering = async N => { if (N.file && !N.loaded) { try { const f = new FontFace(N.file[0], `url(${N.file[1]})`, { weight: '100 900' }); document.fonts.add(await f.load()); } catch (e) {} N.loaded = true; } };
export const fetchRoom = id => got[id] ||= Promise.all([lettering(LOOKS[id]), ...(FILES[id] || []).map(f => import(`./${f}.js`).then(m => { for (const k in m) MOD[k] = m[k]; }))]).then(() => { here.add(id); }).catch(e => { got[id] = null; throw e; });

export function makeRooms({ scene, root, boxes, annex, signs, pins, solid, renderer, G }) {
  const { WX, NORTH, SOUTH, CEIL, NAVE, LEN, ROWS, rowZ, ROWGAP, ST } = G, midZ = (NORTH + SOUTH) / 2, deep = SOUTH - NORTH, baseSolid = solid.length;
  const real = new T.Group(), mirror = new T.Group(); mirror.scale.y = -1; root.add(real, mirror);
  const sky = new T.HemisphereLight(0xffffff, 0x333333, 1), sun = new T.DirectionalLight(0xffffff, 1); sun.position.set(.4, 1, .7); root.add(sky, sun);
  const unit = new T.BoxGeometry(1, 1, 1), plane = new T.PlaneGeometry(1, 1), M = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), S = new T.Vector3();
  let R, ticks = [], trash = [], now = 0;
  const keep = x => (trash.push(x), x), lights = lampPool(root, G.lite ? 6 : 10), calm = settle([real, mirror], keep);
  const empty = () => { calm.clear(); lights.clear(); for (const g of [real, mirror]) { g.traverse(o => o.isInstancedMesh && o.dispose()); g.clear(); } for (const x of trash) x.dispose?.(); trash = []; ticks = []; solid.length = baseSolid; };
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647);

  /* ---------- tiling textures, all grey so the colour comes from `paint` ---------- */
  function tex(kind) {
    if (cache[kind]) return cache[kind];
    const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), r = rnd(77 + kind.length * 991);
    const fill = v => `rgb(${v},${v},${v})`, speck = (n, a, s) => { for (let i = 0; i < n; i++) { g.fillStyle = r() > .5 ? `rgba(255,255,255,${r() * a})` : `rgba(0,0,0,${r() * a})`; const z = 1 + r() * s; g.fillRect(r() * N, r() * N, z, z); } };
    g.fillStyle = fill(225); g.fillRect(0, 0, N, N);
    if (kind === 'stone' || kind === 'flag' || kind === 'block') {
      const rows = kind === 'flag' ? 4 : kind === 'block' ? 5 : 5, h = N / rows, gap = kind === 'block' ? 3 : 7; g.fillStyle = fill(kind === 'block' ? 170 : 45); g.fillRect(0, 0, N, N);
      for (let i = 0; i < rows; i++) { const n = kind === 'flag' ? 4 : kind === 'block' ? 2 : 3, w = N / n, off = i % 2 * w / 2;
        for (let j = 0; j < n; j++) { const v = kind === 'block' ? 214 + r() * 14 : 145 + r() * 95, x = off + j * w + (kind === 'block' ? 0 : r() * 8), ww = w - gap - (kind === 'block' ? 0 : r() * 8);
          for (const dx of [0, -N]) { g.fillStyle = fill(v); g.beginPath(); g.roundRect(x + dx + gap / 2, i * h + gap / 2, ww, h - gap, kind === 'block' ? 2 : 11); g.fill(); if (kind !== 'block') { g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + dx + 12, i * h + 7); g.lineTo(x + dx + ww - 10, i * h + 7); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.moveTo(x + dx + 12, (i + 1) * h - 7); g.lineTo(x + dx + ww - 10, (i + 1) * h - 7); g.stroke(); } } } }
      speck(kind === 'block' ? 2500 : 9000, .16, 4);
    } else if (kind === 'wood') { for (let i = 0; i < 4; i++) { g.fillStyle = fill(165 + r() * 70); g.fillRect(0, i * 128, N, 126); g.fillStyle = fill(40); g.fillRect(0, i * 128 + 125, N, 3); } for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(0,0,0,${r() * .2})`; g.fillRect(0, r() * N, N, 1 + r() * 2); } speck(900, .15, 3); }
    else if (kind === 'metal') { speck(2600, .07, 3); for (let i = 0; i < 14; i++) { g.strokeStyle = `rgba(0,0,0,${.05 + r() * .12})`; g.beginPath(); const x = r() * N, y = r() * N; g.moveTo(x, y); g.lineTo(x + r() * 60 - 30, y + r() * 60 - 30); g.stroke(); } }
    else if (kind === 'cork') speck(16000, .4, 5);
    else if (kind === 'tiles') { g.fillStyle = fill(188); g.fillRect(0, 0, N, N); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = fill(246 + r() * 9); g.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); } }
    else if (kind === 'fence') { for (let i = 0; i < 6; i++) { const w = N / 6; g.fillStyle = fill(165 + r() * 70); g.fillRect(i * w, 0, w - 4, N); g.fillStyle = fill(30); g.fillRect(i * w + w - 4, 0, 4, N); for (let j = 0; j < 40; j++) { g.fillStyle = `rgba(0,0,0,${r() * .16})`; g.fillRect(i * w + r() * (w - 6), 0, 1 + r(), N); } } speck(700, .15, 3); }
    else if (kind === 'strata') { let y = 0; while (y < N) { const h = 18 + r() * 60; g.fillStyle = fill(120 + r() * 120); g.fillRect(0, y, N, h); y += h; } speck(14000, .3, 6); for (let i = 0; i < 70; i++) { g.fillStyle = fill(90 + r() * 150); g.beginPath(); g.ellipse(r() * N, r() * N, 3 + r() * 11, 2 + r() * 6, r() * 3, 0, 7); g.fill(); } }
    else if (kind === 'dirt') { speck(22000, .32, 6); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${r() > .5 ? '255,255,255' : '0,0,0'},${r() * .25})`; g.beginPath(); g.ellipse(r() * N, r() * N, 2 + r() * 9, 2 + r() * 5, r() * 3, 0, 7); g.fill(); } }
    else if (kind === 'gravel') speck(30000, .5, 5);
    else if (kind === 'grass') { g.fillStyle = fill(150); g.fillRect(0, 0, N, N); for (let i = 0; i < 15000; i++) { g.strokeStyle = fill(90 + r() * 165); g.beginPath(); const x = r() * N, y = r() * N; g.moveTo(x, y); g.lineTo(x + r() * 6 - 3, y - 5 - r() * 9); g.stroke(); } }
    else if (kind === 'lino') { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = fill((i + j) % 2 ? 205 : 120); g.fillRect(i * 128, j * 128, 127, 127); } speck(9000, .14, 3); }
    else speck(6000, .1, 4);
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return cache[kind] = t;
  }
  const SCALE = { stone: .5, block: .5, wood: 1.1, metal: .7, cork: 1, plaster: .4, tiles: .8, fence: .85, strata: .28, dirt: .5, gravel: .6, grass: .6 };
  /* texture laid on by position in the room, so blocks line up across any box */
  function skin(kind) {
    const m = keep(new T.MeshLambertMaterial()); if (kind === 'plain') return m;
    m.onBeforeCompile = s => { s.uniforms.wm = { value: tex(kind) };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wP, wN;').replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          wP = (instanceMatrix * vec4(position, 1.)).xyz;
        #else
          wP = (modelMatrix * vec4(position, 1.)).xyz;
        #endif
        wN = normal;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 wP, wN; uniform sampler2D wm;').replace('#include <map_fragment>', `vec3 aN = abs(wN); vec2 wU = aN.y > .6 ? wP.xz : aN.x > .6 ? wP.zy : wP.xy; diffuseColor.rgb *= texture2D(wm, wU * ${SCALE[kind].toFixed(2)}).rgb;`); };
    m.customProgramCacheKey = () => 'skin' + kind; return m;
  }
  function pile(list, twin = true) {                 // [x,y,z,w,h,d,texture,colour]
    const by = {}, c = new T.Color(); for (const b of list) (by[b[6]] ||= []).push(b);
    for (const k in by) { const L = by[k], m = keep(new T.InstancedMesh(unit, skin(k), L.length)); L.forEach((b, i) => { m.setMatrixAt(i, M.compose(V.set(b[0], b[1], b[2]), Q.identity(), S.set(b[3], b[4], b[5]))); m.setColorAt(i, c.set(b[7])); }); m.frustumCulled = false; real.add(m);
      if (twin) { const n = keep(new T.InstancedMesh(unit, m.material, L.length)); n.instanceMatrix = m.instanceMatrix; n.instanceColor = m.instanceColor; n.frustumCulled = false; mirror.add(n); } }
  }
  const basic = (color, o = {}) => keep(new T.MeshBasicMaterial({ color, ...o }));
  const glow = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
  const halo = (x, y, z, w, h, color, opacity = 1) => { const s = new T.Sprite(keep(new T.SpriteMaterial({ map: glow, color, opacity, blending: T.AdditiveBlending, depthWrite: false, fog: true }))); s.position.set(x, y, z); s.scale.set(w, h, 1); real.add(s); return s; };
  const lamp = (x, y, z, color, power, reach) => { const l = new T.PointLight(color, power, reach, 1.6); l.position.set(x, y, z); real.add(l); return lights.hang(l); };
  const add = (geo, mat, x, y, z, both) => { const m = new T.Mesh(keep(geo), mat); m.position.set(x, y, z); real.add(m); if (both) { const n = m.clone(); mirror.add(n); m.twin = n; } return m; };

  /* ---------- lettering ---------- */
  const F = (px, w) => `${w || R.weight} ${px}px ${R.font}`;
  const wrap = (g, text, w) => { const L = []; let cur = ''; for (const k of text.split(/ |(?<=・)/)) { const t = cur ? cur + (cur.endsWith('・') ? '' : ' ') + k : k; if (g.measureText(t).width <= w || !cur) cur = t; else { L.push(cur); cur = k; } } L.push(cur); return L; };
  function fit(g, text, w, h, max, wt) { let s = max * (R.big || 1), L; do { g.font = F(s, wt); L = wrap(g, text, w); s -= 2; } while (s > 10 && (L.length * s * 1.04 > h || L.some(l => g.measureText(l).width > w))); return [L, s + 2]; }
  const thin = () => R.weight > 700 ? 700 : R.weight;
  const PAINT = {
    label(g, W, H, s) { const [bg, fg] = R.pal[s.style]; g.fillStyle = bg; g.fillRect(0, 0, W, H); if (R === ROOMS.archive && s.style === 'red') { g.fillStyle = fg; g.fillRect(0, 0, W, H * .07); } g.fillStyle = fg; const pad = Math.min(H * .16, W * .05), [L, z] = fit(g, s.text, W - pad * 2, H * .84, H * (s.big ? .8 : .5)); g.textBaseline = 'middle'; const y = H / 2 - (L.length - 1) * z * .52; L.forEach((l, i) => g.fillText(l, pad, y + i * z * 1.04 + z * .04)); },
    end(g, W, H, s) { const [bg, fg] = R.pal[s.bg]; g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.textBaseline = 'top'; g.font = F(W * .95); g.fillText(s.text, W * .06, W * .06);
      const list = (k, ink) => { let y = W * 1.12; for (const n of s.names) { const [L, z] = fit(g, n, W * .86, W * .5, W * .115 * k, thin()); if (ink) g.fillRect(W * .07, y, W * .86, 2); y += W * .04 * k; for (const l of L) { if (ink) g.fillText(l, W * .07, y); y += z * 1.08; } y += W * .05 * k; } return y; };
      let k = 1; while (k > .5 && list(k) > H - W * .06) k -= .04; list(k, true); },
    door(g, W, H) { const [bg, ln, fg] = R.pal.door; g.fillStyle = bg; g.fillRect(0, 0, W, H);
      if (R === ROOMS.dungeon) { for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(0,0,0,${.1 + i % 3 * .12})`; g.fillRect(i * W / 6, 0, W / 6 - 3, H); } g.fillStyle = '#0c0c0e'; for (const y of [.1, .5, .86]) { g.fillRect(0, H * y, W, H * .04); g.fillStyle = '#55585f'; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(W * (.06 + i * .125), H * (y + .02), W * .013, 0, 7); g.fill(); } g.fillStyle = '#0c0c0e'; }
        g.fillStyle = '#050506'; g.fillRect(W * .3, H * .3, W * .4, H * .12); g.fillStyle = '#55585f'; for (let i = 0; i < 5; i++) g.fillRect(W * (.34 + i * .08), H * .3, W * .015, H * .12); }
      else { g.strokeStyle = ln; g.lineWidth = 5; for (const [y, h] of [[.36, .25], [.66, .28]]) g.strokeRect(W * .13, H * y, W * .74, H * h); }
      const r = g.createLinearGradient(0, H * .94, 0, H); r.addColorStop(0, 'rgba(215,38,61,0)'); r.addColorStop(1, R === ROOMS.dungeon ? '#ff7a2a' : R === ROOMS.archive ? '#c8fff2' : '#ff2f4c'); g.fillStyle = r; g.fillRect(0, H * .94, W, H * .06);
      g.fillStyle = fg; g.textBaseline = 'alphabetic'; const [L, z] = fit(g, R.door, W * .72, H * .13, W * .15); L.forEach((l, i) => g.fillText(l, W * .13, H * .21 + i * z * 1.05)); g.beginPath(); g.arc(W * .88, H * .635, W * .035, 0, 7); g.fillStyle = '#888'; g.fill(); },
    title(g, W, H, s) { const [bg, fg] = R.pal.title, [L, z] = fit(g, s.text, W * .92, H * .84, H * .6); g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((l, i) => g.fillText(l, W / 2, H / 2 + (i - (L.length - 1) / 2) * z * 1.02 + z * .04)); g.textAlign = 'left'; },
    gate(g, W, H, s) { const [bg, fg] = s.look ? DOOR[s.look] : ['#101010', '#ececec']; g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = fg; g.globalAlpha = .55; g.lineWidth = W * .012; g.strokeRect(W * .07, W * .07, W * .86, H - W * .14); g.globalAlpha = 1;
      if (s.look) { g.save(); g.translate(W / 2, H * .3); g.scale(W * .27, W * .27); g.lineWidth = .1; g.lineCap = g.lineJoin = 'round'; g.fillStyle = fg; ICON[s.look](g); g.restore(); }
      g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const [L, z] = fit(g, s.text, W * .74, H * .26, W * .15), y = H * (s.look ? .63 : .4); L.forEach((l, i) => g.fillText(l, W / 2, y + (i - (L.length - 1) / 2) * z * 1.06)); g.textAlign = 'left'; g.beginPath(); g.arc(W * .86, H * .54, W * .034, 0, 7); g.fill();
      const q = g.createLinearGradient(0, H * .93, 0, H); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(1, fg); g.fillStyle = q; g.fillRect(0, H * .93, W, H * .07); },
    screen(g, W, H, s) { const [bg, fg, ac] = R.pal.screen; g.fillStyle = bg; g.fillRect(0, 0, W, H); const x = W * .84, y = H / 2;
      if (R === ROOMS.dungeon) { g.strokeStyle = ac; g.lineWidth = 5; g.strokeRect(14, 14, W - 28, H - 28); g.beginPath(); g.moveTo(x - H * .38, y); g.quadraticCurveTo(x, y - H * .42, x + H * .38, y); g.quadraticCurveTo(x, y + H * .42, x - H * .38, y); g.stroke(); g.fillStyle = ac; g.beginPath(); g.arc(x, y, H * .13, 0, 7); g.fill(); g.fillStyle = bg; g.beginPath(); g.arc(x, y, H * .055, 0, 7); g.fill(); for (let i = -4; i < 5; i++) { g.beginPath(); g.moveTo(x + i * H * .08, y - H * .27 + Math.abs(i) * 5); g.lineTo(x + i * H * .11, y - H * .37 + Math.abs(i) * 8); g.stroke(); } }
      else { g.strokeStyle = fg; g.lineWidth = 3; for (const r of [.3, .4]) { g.beginPath(); g.arc(x, y, H * r, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(W * .69, y); g.lineTo(W, y); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
      g.fillStyle = fg; g.textBaseline = 'middle'; const [, z] = fit(g, s.text, W * .64, H * .8, H * .58); g.font = F(z); g.fillText(s.text, W * .035, H * .53); if (R !== ROOMS.dungeon) { g.font = F(H * .5); g.textAlign = 'center'; g.fillStyle = ac; g.fillText(s.num, x, H * .53); g.textAlign = 'left'; } },
    plinth(g, W, H, s) { const [bg, fg, ac] = R.pal.plinth; g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.textBaseline = 'top'; const [L, z] = fit(g, s.text, W * .9, H * .6, H * .28); L.forEach((l, i) => g.fillText(l, W * .05, H * .08 + i * z)); g.fillStyle = ac; g.font = F(H * .13 * (R.big > 1 ? 1.3 : 1), thin()); g.fillText(s.sub, W * .05, H * .76); },
    stat(g, W, H, s) { const [bg, fg, ac] = R.pal.plinth; g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.textBaseline = 'alphabetic'; g.font = F(H * .62); g.fillText(s.text, W * .05, H * .56); g.fillStyle = ac; g.textBaseline = 'top'; const [L, z] = fit(g, s.sub, W * .88, H * .32, H * .12, thin()); L.forEach((l, i) => g.fillText(l, W * .06, H * .65 + i * z * 1.1)); },
    wall(g, W, H, s) { const [bg, fg, ac] = R.pal.wall; g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.textBaseline = 'top'; if (R === ROOMS.dungeon) { g.strokeStyle = ac; g.lineWidth = 5; g.strokeRect(16, 16, W - 32, H - 32); g.fillStyle = fg; } const [L, z] = fit(g, s.text || R.wall, W * .9, H * .46, H * .19); L.forEach((l, i) => g.fillText(l, W * .05, H * .09 + i * z * 1.02));
      g.fillStyle = ac; const [K] = fit(g, s.sub || 'Fiction on your left as you walk in, non-fiction on your right, films at the far end. Steven\u2019s own reading is up the stairs, a floor for each year.', W * .8, H * .2, H * .062, thin()), q = parseFloat(g.font.match(/([\d.]+)px/)[1]); K.forEach((l, i) => g.fillText(l, W * .05, H * .1 + L.length * z * 1.02 + q * .5 + i * q * 1.15)); }
  };
  function drawSigns() {
    for (const s of signs) {
      const c = document.createElement('canvas'), k = s.style === 'wall' || s.style === 'screen' ? 210 : s.big ? 200 : 330; c.width = Math.min(2048, Math.round(s.w * k)); c.height = Math.round(c.width * s.h / s.w);
      const g = c.getContext('2d'), t = s.board ? { ...s, text: R.board || 'Nothing here is a coincidence' } : s; (PAINT[s.style] || PAINT.label)(g, c.width, c.height, t);
      const map = keep(new T.CanvasTexture(c)); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8; const mat = keep(new T.MeshBasicMaterial({ map })); if (R === ROOMS.dungeon) mat.color.set(s.style === 'screen' ? '#e8d2bd' : '#e6d6c8'); if (s.style === 'screen') screen = mat;
      for (const grp of s.flat ? [real] : [real, mirror]) { const m = new T.Mesh(plane, mat); m.position.set(s.x, s.y, s.z); m.rotation.y = s.ry; m.scale.set(s.w, s.h, 1); grp.add(m); }
    }
  }
  let screen;
  function floor(kind, opacity, color, per) {
    let map; if (kind === 'check') { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#0a0a0a'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#2b2b2b'; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64); map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.wrapS = map.wrapT = T.RepeatWrapping; } else map = tex(kind).clone();
    keep(map); map.repeat.set(WX * 2 / per, deep / per); map.anisotropy = 16; const Mat = kind === 'check' ? T.MeshBasicMaterial : T.MeshLambertMaterial;
    const mat = keep(new Mat({ map, color, transparent: true, opacity })), p = pitOf(G.hall);                     // laid around the sunken lounge, if there is one
    for (const [a, b, c, d] of p ? [[-WX, NORTH, WX, p[1]], [-WX, p[3], WX, SOUTH], [-WX, p[1], p[0], p[3]], [p[2], p[1], WX, p[3]]] : [[-WX, NORTH, WX, SOUTH]]) { const g = keep(new T.PlaneGeometry(1, 1)), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, (a + u.getX(i) * (c - a) + WX) / (WX * 2), 1 - (d - u.getY(i) * (d - b) - NORTH) / deep); const f = new T.Mesh(g, mat); f.rotation.x = -Math.PI / 2; f.scale.set(c - a, d - b, 1); f.position.set((a + c) / 2, 0, (b + d) / 2); real.add(f); }
  }
  const carpet = (color, w) => { const r = new T.Mesh(plane, basic(color, { transparent: true, opacity: .93 })); r.rotation.x = -Math.PI / 2; r.scale.set(w, deep - 2.4, 1); r.position.set(0, .006, midZ + .2); r.renderOrder = 1; real.add(r); };
  function strings() {
    const mat = basic(R.string || '#d7263d'), g = keep(new T.CylinderGeometry(.006, .006, 1, 5)), up = new T.Vector3(0, 1, 0), p = keep(new T.SphereGeometry(.022, 10, 8));
    [[0, 6], [6, 2], [2, 8], [8, 4], [1, 7], [7, 11], [11, 5], [5, 1], [3, 9], [9, 12], [12, 6], [7, 13], [13, 4], [10, 6], [0, 11]].forEach(([a, b]) => { if (!pins[a] || !pins[b]) return; const m = new T.Mesh(g, mat), d = pins[b].clone().sub(pins[a]); m.position.copy(pins[a]).addScaledVector(d, .5); m.scale.y = d.length(); m.quaternion.setFromUnitVectors(up, d.normalize()); real.add(m); });
    for (const v of pins) { const m = new T.Mesh(p, mat); m.position.copy(v); real.add(m); }
  }
  /* something always watches: security cameras, or eyes in the dark */
  function watchers(kind) {
    for (const s of [-1, 1]) { const g = new T.Group();
      if (kind === 'eyes') { g.position.set(s * 3.9, 4.12, -2.2); for (const e of [-1, 1]) { const m = new T.Mesh(keep(new T.SphereGeometry(.03, 10, 8)), basic('#ff3b1f', { fog: false })); m.scale.y = .6; m.position.set(e * .07, 0, .1); g.add(m); } const b = new T.Mesh(keep(new T.SphereGeometry(.17, 14, 10)), basic('#020202')); b.position.z = -.08; g.add(b); real.add(g); ticks.push(t => { g.lookAt(ticks.eye); g.children[0].visible = g.children[1].visible = (t + s * 900) % 5200 > 190; }); continue; }
      const body = keep(new T.MeshLambertMaterial({ color: kind === 'old' ? '#8d9997' : '#d0d0d0' })), b = new T.Mesh(unit, body); b.scale.set(.13, .13, .32); const l = new T.Mesh(keep(new T.CylinderGeometry(.045, .05, .06, 18)), basic('#000')); l.rotation.x = Math.PI / 2; l.position.z = .18; const d = new T.Mesh(keep(new T.SphereGeometry(.014, 8, 8)), basic('#ff2038')); d.position.set(.045, .05, .165); g.add(b, l, d); g.position.set(s * (ROWS ? 1.75 : 4.7), 2.95, .3);
      const p = new T.Mesh(unit, body); p.scale.set(.03, 1.45, .03); p.position.set(s * (ROWS ? 1.75 : 4.7), 3.75, .3); real.add(g, p); ticks.push(t => { g.lookAt(ticks.eye); d.visible = t % 1400 < 900; }); }
  }
  function motes(n, color, size, rise) {
    const a = new Float32Array(n * 3), r = rnd(4242); for (let i = 0; i < n; i++) a.set([(r() * 2 - 1) * WX, r() * CEIL, NORTH + r() * deep], i * 3);
    const g = keep(new T.BufferGeometry()); g.setAttribute('position', new T.BufferAttribute(a, 3)); const p = new T.Points(g, keep(new T.PointsMaterial({ map: glow, color, size, transparent: true, opacity: .75, blending: T.AdditiveBlending, depthWrite: false }))); p.frustumCulled = false; real.add(p);
    ticks.push((t, dt) => { for (let i = 0; i < n; i++) { a[i * 3 + 1] = (a[i * 3 + 1] + dt * rise * (.5 + i % 7 / 7) + CEIL) % CEIL; a[i * 3] += Math.sin(t * .0006 + i) * dt * .06; } g.attributes.position.needsUpdate = true; });
  }

  /* ---------- what each room adds ---------- */
  /* fire, for torches and candles */
  const flame = (x, y, z, big, lit) => { const a = halo(x, y + .13 * big, z, .3 * big, .52 * big, '#ff7a1f'), b = halo(x, y + .07 * big, z, .17 * big, .3 * big, '#ffe3a0'), c = halo(x, y + .1, z, 1.9 * big, 1.9 * big, '#ff5a14', .3), l = lit ? lamp(x, y + .15, z, '#ffb584', lit, 8.5) : null, k = x * 7 + z * 3;
    ticks.push(t => { const f = .86 + .1 * Math.sin(t * .011 + k) + .08 * Math.sin(t * .023 + k * 2) + .05 * Math.sin(t * .047 + k); a.scale.y = .52 * big * f; a.position.x = x + Math.sin(t * .008 + k) * .012; c.material.opacity = .3 * f; if (l) l.intensity = lit * f; }); return b; };
  /* one light on the half landing above and below */
  const landings = f => { for (const y of [ST.half, -ST.half]) f(y, ST.end - .1); };
  const nearDoor = (x, z, d) => (G.doors || []).some(o => Math.abs(o.x - x) < 2 && Math.abs(o.z - z) < d);
  const DECOR = {
    library() {
      const T0 = []; const tube = (x, z, w, d) => { const mat = basic('#ffffff'); for (const g of [real, mirror]) { const m = new T.Mesh(unit, mat); m.position.set(x, CEIL - .2, z); m.scale.set(w, .05, d); g.add(m); } T0.push(mat); };
      for (let i = 0; i <= ROWS; i++) for (const s of [-1, 1]) tube(s * 5, rowZ(i) + ROWGAP / 2, 5.2, .09);
      tube(-5, 5, 5.2, .09); tube(5, 5, 5.2, .09); tube(-.9, midZ, .06, deep - 2); tube(.9, midZ, .06, deep - 2);
      landings((y, z) => { const m = new T.Mesh(unit, basic('#ffffff')); m.position.set(0, y + 2.3, z); m.scale.set(2.4, .06, .06); real.add(m); });
      floor('check', .83, '#ffffff', 2); carpet('#6d1220', 1.5); watchers('new');
      ticks.push(t => { T0[3].color.setScalar(Math.sin(t * .031) * Math.sin(t * .0071) > .82 ? .25 : 1); screen.color.setScalar(.93 + .07 * Math.sin(t * .05) * Math.sin(t * .013)); });
    },
    dungeon() {
      floor('flag', .95, '#767a84', 3); carpet('#3d0a13', 1.3); watchers('eyes'); motes(130, '#ff8a3c', .035, .22);
      const iron = keep(new T.MeshLambertMaterial({ color: '#2c2e33' })), arch = keep(new T.TorusGeometry(NAVE + .12, .17, 8, 22, Math.PI)), stone = skin('stone'); stone.color.set('#9a9da5'); const list = [];
      /* an arch over the nave at every shelf end, and buttresses on the outer walls */
      for (let i = 0; i < ROWS; i++) { const z = rowZ(i); for (const g of [real, mirror]) { const a = new T.Mesh(arch, stone); a.position.set(0, 2.32, z); a.scale.z = 1.5; g.add(a); }
        for (const s of [-1, 1]) { list.push([s * (WX - .16), CEIL / 2, z, .32, CEIL, .55, 'stone', '#8b8e96'], [s * (NAVE + .02), 2.42, z, .5, .16, .62, 'stone', '#9a9da5']); } }
      pile(list);
      const torch = (x, y, z, s, lit) => { const m = add(new T.CylinderGeometry(.045, .022, .42, 8), iron, x, y - .2, z, true); m.rotation.z = m.twin.rotation.z = s * .28; add(new T.CylinderGeometry(.075, .05, .09, 10), iron, x - s * .05, y, z, true); flame(x - s * .05, y, z, 1, lit); };
      for (let i = 0; i < ROWS; i++) for (const s of [-1, 1]) torch(s * 1.52, 2.72, rowZ(i) + .34, s, 15);
      for (const s of [-1, 1]) { for (let i = 0; i < ROWS; i++) torch(s * (WX - .42), 2.5, rowZ(i) + ROWGAP / 2 - (nearDoor(s * WX, rowZ(i) + ROWGAP / 2, .3) ? 1.05 : 0), s, 0); torch(s * (WX - .25), 3.5, .1, s, 14); }
      if (!ROWS) for (const s of [-1, 1]) { torch(s * 1.28, 2.55, NORTH + .3, s, 15); torch(s * (WX - .42), 2.9, NORTH + .9, s, 12); }
      landings((y, z) => { add(new T.CylinderGeometry(.07, .03, .3, 10), iron, 0, y + 1.95, z - .1); flame(0, y + 2.15, z - .12, .8, 9); });
      /* iron chandelier over the entrance */
      const ring = add(new T.TorusGeometry(.95, .035, 6, 28), iron, 0, 3.35, 4); ring.rotation.x = Math.PI / 2; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, x = Math.cos(a) * .95, z = 4 + Math.sin(a) * .95; add(new T.CylinderGeometry(.03, .03, .15, 8), basic('#d9d3cc'), x, 3.45, z); flame(x, 3.52, z, .36, 0); if (i % 2) { const c = add(new T.CylinderGeometry(.01, .01, 1.45, 4), iron, x / 2, 3.93, 4 + (z - 4) / 2); c.lookAt(0, 4.55, 4); c.rotateX(Math.PI / 2); } }
      const cl = lamp(0, 3.3, 4, '#ffbd8f', 22, 11); ticks.push(t => cl.intensity = 22 + Math.sin(t * .013) * 1.6);
      /* scribe's table with candles, a skull and a book nobody should read */
      const x = WX - 1, z = 4; pile([[x, .74, z, .9, .07, 2, 'wood', '#6a5a50'], ...[-.9, .9].flatMap(k => [-.36, .36].map(j => [x + j, .36, z + k, .09, .72, .09, 'wood', '#54463e'])), [x - .05, .8, z + .15, .42, .05, .6, 'wood', '#7a1626'], [x - .05, .835, z + .15, .38, .03, .55, 'plain', '#cfcac4']]); solid.push([x - .5, z - 1, x + .5, z + 1]);
      const bone = keep(new T.MeshLambertMaterial({ color: '#cfcbc6' })), hole = basic('#0a0605'), sk = add(new T.SphereGeometry(.12, 18, 14), bone, x - .1, .92, z - .55); sk.scale.set(1.12, .95, .88); add(new T.BoxGeometry(.11, .08, .12), bone, x - .17, .82, z - .55); for (const e of [-1, 1]) add(new T.SphereGeometry(.031, 8, 8), hole, x - .215, .92, z - .55 + e * .043);
      for (const [dx, dz, h] of [[.2, -.8, .26], [.12, .78, .2], [.28, .66, .3]]) { add(new T.CylinderGeometry(.028, .034, h, 10), basic('#d9d3cc'), x + dx, .78 + h / 2, z + dz); flame(x + dx, .8 + h, z + dz, .4, 0); }
      lamp(x - .3, 1.3, z, '#ffb584', 5, 5); const nl = lamp(0, 3.3, NORTH + 2.2, '#ffb584', 16, 9); ticks.push(t => nl.intensity = 16 + 1.5 * Math.sin(t * .017));
      /* hanging chains */
      const link = keep(new T.TorusGeometry(.045, .012, 5, 10)); for (const [cx, cz, n] of [[-7.4, .6, 15], [-7, .9, 9], [7.2, .7, 13], [6.8, 7.2, 18], [-2.6, NORTH + 1, 8], [2.7, NORTH + 1.1, 11]]) { const g = new T.Group(); for (let i = 0; i < n; i++) { const m = new T.Mesh(link, iron); m.position.y = -i * .075; m.rotation.y = i % 2 * Math.PI / 2; m.scale.y = 1.25; g.add(m); } g.position.set(cx, CEIL - .1, cz); real.add(g); ticks.push(t => g.rotation.z = Math.sin(t * .0009 + cx) * .035); }
    },
    archive() {
      floor('lino', .9, '#6d7a78', 2.4); watchers('old'); motes(150, '#cfeee6', .016, -.035);
      /* hung fluorescent fittings, two of them failing */
      const lit = []; const strip = (x, z, along) => { const mat = basic('#e9fff8'), w = along ? .34 : 2.6, d = along ? 2.6 : .34; pile([[x, 3.98, z, w + .1, .07, d + .1, 'metal', '#7d8986'], [x - (along ? 0 : 1), 4.25, z - (along ? 1 : 0), .02, .5, .02, 'metal', '#5a6362'], [x + (along ? 0 : 1), 4.25, z + (along ? 1 : 0), .02, .5, .02, 'metal', '#5a6362']]); for (const g of [real, mirror]) { const m = new T.Mesh(unit, mat); m.position.set(x, 3.935, z); m.scale.set(w, .03, d); g.add(m); } lit.push(mat); return mat; };
      for (let i = 0; i <= ROWS; i++) for (const s of [-1, 1]) strip(s * 5, rowZ(i) + ROWGAP / 2, false);
      for (let i = 0; i < ROWS; i += 2) strip(0, rowZ(i) - ROWGAP / 2, true); strip(0, 4.6, true); strip(-5.4, 5, false); strip(5.4, 5, false);
      lamp(0, 3.6, 4.4, '#dffaf2', 20, 12); for (let i = 0; i < ROWS; i++) lamp(0, 3.6, rowZ(i) - .4, '#d6f7ee', 11, 9); for (const s of [-1, 1]) { lamp(s * 5.6, 3.6, 4.8, '#d6f7ee', 13, 9); for (const i of [1, 3]) if (i < ROWS) lamp(s * 7.6, 3.4, rowZ(i) + ROWGAP / 2, '#d6f7ee', 9, 8); }
      ticks.push(t => { const n = Math.sin(t * .029) * Math.sin(t * .0067) + Math.sin(t * .0013) * .4; lit[3].color.setScalar(n > .75 ? .18 : 1); lit[6]?.color.setScalar(Math.sin(t * .0021) > .2 ? (Math.sin(t * .09) > 0 ? .5 : .12) : .12); screen.color.setScalar(.95 + .05 * Math.sin(t * .06) * Math.sin(t * .017)); });
      if (!ROWS) { lamp(0, 3.4, -.2, '#d6f7ee', 14, 9); for (const s of [-1, 1]) lamp(s * 5.2, 3.2, .4, '#d6f7ee', 12, 8); }
      landings((y, z) => { const m = new T.Mesh(unit, basic('#e9fff8')); m.position.set(0, y + 2.3, z); m.scale.set(1.5, .12, .06); real.add(m); lamp(0, y + 2, z - .5, '#d6f7ee', 9, 8); });
      /* pipes and duct */
      const pipe = keep(new T.MeshLambertMaterial({ color: '#66716f' })), rust = keep(new T.MeshLambertMaterial({ color: '#7b2b2f' })); for (const [px, py, r, m] of [[-2.7, 4.28, .09, pipe], [-3, 4.32, .055, rust], [2.8, 4.3, .07, pipe], [8.9, 4.2, .11, pipe], [-8.8, 4.15, .13, pipe]]) { const p = add(new T.CylinderGeometry(r, r, deep, 12), m, px, py, midZ); p.rotation.x = Math.PI / 2; }
      /* filing cabinets down both side walls, boxes on top */
      const c = document.createElement('canvas'); c.width = 128; c.height = 352; const g = c.getContext('2d'); g.fillStyle = '#74817f'; g.fillRect(0, 0, 128, 352); for (let i = 0; i < 4; i++) { const y = 6 + i * 86; g.fillStyle = '#83918e'; g.fillRect(6, y, 116, 82); g.strokeStyle = '#46504f'; g.lineWidth = 3; g.strokeRect(6, y, 116, 82); g.fillStyle = '#e6ebe8'; g.fillRect(40, y + 14, 48, 18); g.fillStyle = '#16211f'; g.fillRect(45, y + 20, 30 + i * 4 % 9, 2); g.fillRect(45, y + 25, 22, 2); g.fillStyle = '#29312f'; g.fillRect(42, y + 46, 44, 8); g.fillStyle = '#aab6b3'; g.fillRect(42, y + 44, 44, 4); }
      const face = keep(new T.CanvasTexture(c)); face.colorSpace = T.SRGBColorSpace; face.anisotropy = 8; const fm = keep(new T.MeshLambertMaterial({ map: face })), r = rnd(9), list = [], spots = []; const from = NORTH + .8, n = Math.floor((-.5 - from) / .5);
      for (const s of G.west ? [1] : [-1, 1]) for (let i = 0; i < n; i++) { const z = from + i * .5 + .25; if (r() < .1 || nearDoor(s * WX, z, 1.25) || G.hall && z > G.hall.N - .4 && z < G.hall.S + .4) continue; const open = r() < .13; list.push([s * (WX - .23), .68, z, .46, 1.36, .47, 'metal', '#7f8b89']); spots.push([s * (WX - .465), .68, z, -s * Math.PI / 2, .46, 1.34]); if (open) list.push([s * (WX - .52), 1.14, z, .16, .29, .43, 'metal', '#939f9c'], [s * (WX - .52), 1.27, z, .12, .08, .38, 'plain', '#d8ddda']);
        if (r() < .55) { const h = .24 + r() * .08; list.push([s * (WX - .24), 1.36 + h / 2, z, .36, h, .4, 'plain', '#b9c0bd'], [s * (WX - .24), 1.36 + h, z, .385, .055, .425, 'plain', '#a3aba8']); if (r() < .4) list.push([s * (WX - .24), 1.36 + h * 1.5 + .03, z, .36, h, .4, 'plain', '#c4cac7'], [s * (WX - .24), 1.39 + h * 2, z, .385, .055, .425, 'plain', '#a9b1ae']); } }
      const fr = keep(new T.InstancedMesh(plane, fm, spots.length)); spots.forEach(([x, y, z, ry, w, h], i) => fr.setMatrixAt(i, M.compose(V.set(x, y, z), Q.setFromAxisAngle(S.set(0, 1, 0), ry), S.set(w, h, 1)))); fr.frustumCulled = false; real.add(fr);
      for (const [x, , z] of spots) solid.push([x < 0 ? -WX : WX - .5, z - .25, x < 0 ? -WX + .5 : WX, z + .25]);
      /* the agent's desk: lamp, dead terminal, folders, an empty chair */
      const x = WX - 1.05, z = 4; list.push([x, .74, z, .95, .06, 2.1, 'metal', '#9aa6a3'], [x, .36, z - .75, .85, .7, .5, 'metal', '#6d7977'], [x, .36, z + .75, .85, .7, .5, 'metal', '#6d7977'], [x + .12, 1.02, z - .1, .42, .4, .5, 'plain', '#b4bcb8'], [x + .1, .8, z - .1, .36, .06, .4, 'plain', '#959e9a'], [x - .28, .79, z - .1, .18, .035, .46, 'plain', '#b4bcb8']);
      for (let i = 0; i < 9; i++) list.push([x - .08 + r() * .05, .785 + i * .024, z + .68 + r() * .05, .32, .02, .24, 'plain', i % 3 ? '#c9d0cc' : i % 2 ? '#a3192b' : '#7d918e']); list.push([x - .22, .78, z - .7, .3, .012, .22, 'plain', '#eef2ef'], [x - 1, .46, z, .46, .06, .46, 'plain', '#232b2a'], [x - 1.22, .82, z, .05, .5, .42, 'plain', '#232b2a'], [x - 1, .23, z, .05, .42, .05, 'metal', '#8b9694']); pile(list); solid.push([x - .5, z - 1.05, x + .5, z + 1.05]);
      const crt = new T.Mesh(plane, basic('#8fffd0')); crt.position.set(x - .095, 1.03, z - .1); crt.rotation.y = -Math.PI / 2; crt.scale.set(.36, .28, 1); real.add(crt); { const c = document.createElement('canvas'); c.width = 180; c.height = 140; const g = c.getContext('2d'); g.fillStyle = '#04130e'; g.fillRect(0, 0, 180, 140); g.fillStyle = '#7dffc8'; g.font = '17px "Special Elite",monospace'; ['FILE NOT FOUND', 'FILE NOT FOUND', 'FILE FOUND', 'DO NOT OPEN _'].forEach((l, i) => g.fillText(l, 12, 32 + i * 27)); const t = keep(new T.CanvasTexture(c)); t.colorSpace = T.SRGBColorSpace; crt.material.map = t; crt.material.color.set('#ffffff'); }
      const shade = keep(new T.MeshLambertMaterial({ color: '#7b1a28', side: T.DoubleSide, emissive: '#3a0a12' })); add(new T.CylinderGeometry(.012, .012, .42, 6), pipe, x + .2, .98, z + .42); add(new T.CylinderGeometry(.06, .15, .15, 18, 1, true), shade, x + .1, 1.22, z + .42); halo(x + .1, 1.15, z + .42, .5, .4, '#ffd9a8', .7); lamp(x - .05, 1.12, z + .42, '#ffcf96', 4, 4.5);
      /* projector beam onto the film screen */
      const b = keep(new T.BufferGeometry()), P = [0, 3.95, NORTH + 7.2], K = [[-3.8, 4.19], [3.8, 4.19], [3.8, 2.65], [-3.8, 2.65]].map(([a, b]) => [a, b, NORTH + .1]), v = []; for (let i = 0; i < 4; i++) v.push(...P, ...K[i], ...K[(i + 1) % 4]); b.setAttribute('position', new T.Float32BufferAttribute(v, 3)); const beam = new T.Mesh(b, basic('#cfeee6', { transparent: true, opacity: .035, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false })); real.add(beam); pile([[0, 4.02, NORTH + 7.4, .34, .24, .5, 'metal', '#8d9997']]); halo(0, 3.95, NORTH + 7.1, .5, .5, '#e9fff8', .8);
    }
  };

  const sets = () => MOD.denSets({ sets: MOD, R, full: G, G: G.core ? { ...G, WX: G.core } : G, real, mirror, pile, basic, keep, halo, lamp, add, floor, carpet, motes, flame, ticks, solid, unit, plane, rnd, skin });

  /* ---------- change rooms ---------- */
  /* the air belongs to the whole scene, so it is reset each time a floor comes into view */
  const air = () => { scene.background.set(R.fog); scene.fog.color.set(R.fog); scene.fog.near = R.near; scene.fog.far = R.far; };
  function dress(id) {
    const N = LOOKS[id];
    empty();
    R = N; ticks = []; ticks.eye = new T.Vector3();
    air(); sky.color.set(R.sky[0]); sky.groundColor.set(R.sky[1]); sky.intensity = R.sky[2]; sun.intensity = R.sun;
    pile(boxes.filter(b => !((id === 'dungeon' || R.open) && b[6] === '#151515') && !(R.open && b[6] === '#0b0b0b')).map(b => { if (R.wallH && (b[6] === '#1b1b1b' || b[6] === '#202020')) b = [b[0], R.wallH / 2, b[2], b[3], R.wallH, b[5], b[6]]; const p = R.paint[b[6]] || ['plain', b[6]]; return [...b.slice(0, 6), ...p]; }));
    pile(annex.map(b => [...b.slice(0, 6), ...(R.paint[b[6]] || ['plain', b[6]])]), false);
    drawSigns(); if (pins.length) strings(); const set = { renderer, scene, sky, sun, G, real, mirror, pile, basic, keep, halo, lamp, add, floor, motes, flame, ticks, solid, unit, plane, rnd }; (DECOR[id] || (id === 'bunker' ? { bunker: () => MOD.vaultSet(set) } : id === 'autopsy' ? { autopsy: () => MOD.autopsySet(set) } : id === 'boxcar' ? { boxcar: () => MOD.yardSet(set) } : id === 'backyard' ? { backyard: () => MOD.lawnSet(set) } : id === 'brabant' ? { brabant: () => MOD.brabantSet(set) } : id === 'gallery' ? { gallery: () => MOD.storeSet(set) } : id in FLOOR_LOOKS ? MOD.floorSets({ G, real, mirror, pile, basic, keep, halo, lamp, add, floor, motes, ticks, solid, unit, plane, rnd }) : sets())[id])(); if (G.curios) curioSet({ G, real, mirror, pile, basic, keep, ticks, unit, plane, wrap, tint: R === ROOMS.dungeon ? '#d8c6b4' : '#ffffff' }); if (id in ROOMS) furnish({ G, real, mirror, pile, basic, keep, halo, lamp, add, flame, ticks, solid }, id, G.hall, true); if (G.hall) { turinSet(set); librarian(set, id); marxShelf(set, id, G.hall); bookClub(set, id, G.hall); } lights.ready(); calm.start(); return R;
  }
  return { dress, air, tick(t, eye, still) { const dt = Math.min(.1, (t - now) / 1000); now = t; ticks.eye?.copy(eye); for (const f of ticks) f(still ? 1000 : t, still ? 0 : dt); lights.tick(eye, still ? 1 : dt); calm.tick(); }, empty, saved: () => calm.saved, get room() { return R; } };
}
