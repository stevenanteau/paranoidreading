/* The walkable Paranoid Library. Data and covers come from build_walk.py; layout is worked out here. */
import * as T from './three.module.min.js';
import { Sound } from './sound.js';
import { HALL, hallPlan, level, pitOf } from './hall.js';
import { arrange } from './curios.js';
import { DESK, QUESTIONS, hello, reply, found, again, choose } from './librarian.js';
import { clubSpots } from './club.js';
import { TEXTS, PARENTI, marxSpots, marxBlocks, marxCovers } from './marx.js';
import { WHO, cast, face, hands, show } from './hud.js';
import '../assets/cite.js';
import { stringBoard } from './board.js';
import { SEMINAR, night } from './seminar.js';
import { extras, restricted } from './extras.js';
import { TURIN, turinBlock } from './turin.js';
const SIZED = { autopsy: STUDIO, boxcar: RAILS, backyard: GARDEN, screens: STATION, dig: WING, graveyard: WING, parlour: WING, backroom: WING, pharmacy: WING, rooftop: WING, study: WING, brabant: WING };      // rooms with a size and a set of their own
import { coverSheets } from './thrift.js';
import { lookFor, RACKS, shelveVideos, WING, VAULT_SIZE as HUGE, AUTOPSY_SIZE as STUDIO, YARD_SIZE as RAILS, LAWN_SIZE as GARDEN, STATION_SIZE as STATION } from './plans.js';
import { ROOMS, LOOKS, makeRooms, fetchRoom, here, MOD } from './rooms.js';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const local = /(^|\.)paranoidreading\.com$|^localhost$|^127\./.test(location.hostname);
const SITE = local ? '' : 'https://paranoidreading.com';
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const RED = '#d7263d';
if (matchMedia('(pointer:coarse)').matches) { $('how').textContent = 'Every novel, book and film on file, face out. Hold the arrows to walk, drag to look around, and tap a cover to take it off the shelf. The things on show can be tapped too. Two doors are locked, and a file is missing.'; for (const [k, t] of [['KeyQ', '\u21b6'], ['KeyW', '\u2191'], ['KeyE', '\u21b7'], ['KeyA', '\u2190'], ['KeyS', '\u2193'], ['KeyD', '\u2192']]) $('pad').querySelector(`[data-k=${k}]`).textContent = t; }
$('home').href = SITE + '/'; $('flat').href = SITE + '/novels/';

/* phones and small machines get smaller covers and a lighter picture */
const touch = matchMedia('(pointer:coarse)').matches, lite = touch || (navigator.deviceMemory || 8) <= 4 || /[?&]lite\b/.test(location.search);
/* ---------- renderer ---------- */
const canvas = $('c');
let renderer;
try { renderer = new T.WebGLRenderer({ canvas, antialias: !lite, powerPreference: 'high-performance' }); }
catch (e) { $('how').textContent = 'This browser cannot draw the 3D library. The full catalogue is still open as a list.'; $('go').hidden = true; $('load').hidden = true; throw e; }
let sharp = Math.min(devicePixelRatio, lite ? 1.5 : 2); renderer.setPixelRatio(sharp);
const FOG = new T.Color('#050505'), NEAR = 9, FAR = 34;
const scene = new T.Scene(); scene.background = FOG; scene.fog = new T.Fog(FOG, NEAR, FAR);
const cam = new T.PerspectiveCamera(62, 1, .05, 60); cam.rotation.order = 'YXZ'; scene.add(cam);

/* version marks from stamp.py, so a refresh never mixes old files with new ones */
const ver = u => globalThis.VER?.[u] ? `${u}?v=${globalThis.VER[u]}` : u; T.DefaultLoadingManager.setURLModifier(ver);
const DB = await (await fetch(ver('library.json'))).json();
await Promise.all(['900 40px "Inter Tight"', '600 40px "Inter Tight"'].map(f => document.fonts.load(f))).catch(() => {});
const B = DB.books, [CW, CH, SIZE, ACOL, AROW] = DB.cell, PER = ACOL * AROW;
let n0 = 0;
for (const s of DB.sections) for (const t of s.topics) for (let i = 0; i < t[1]; i++) { B[n0].sec = s; B[n0].topic = t[0]; n0++; }
const CATN = n0;                                  // everything after this is one of Steven's own reads
for (const s of [...DB.floors, ...DB.extra]) for (const t of s.topics) for (let i = 0; i < t[1]; i++) { B[n0].sec = s; B[n0].topic = t[0]; n0++; }
/* the cafe goes by a plain name on its door and in the menu, and by its own name on the walls inside */
for (const d of DB.rooms) if (d.kind === 'gallery') d.label = 'Paranoid Video'; else if (d.kind === 'picks') { d.sign = 'ガンカー・ガンカー・キャフェー'; d.label = 'Steve\u2019s Picks'; }
DB.rooms.push(restricted(B, CATN));
const TOP = DB.floors.length, DENS = DB.rooms, floorName = n => n ? DB.floors[n - 1].label : 'Library';

/* ---------- layout: rows of double sided shelves either side of a nave, films on the far wall ---------- */
const BASE = .22, LEN = 6.6, NAVE = 1.7, ROWGAP = 3.4, DEEP = .5, CEIL = 4.5, WX = 9.8, SOUTH = 8;
/* the staircase: a switchback south of the entrance. From any floor the right hand flight goes up and the left hand one down.
   Only one floor is ever in the scene: crossing the half landing swaps it for the next, and the height carries on unbroken. */
const ST = { z0: SOUTH + .4, run: 4, half: 2.4, end: SOUTH + 6.4, w: 1.8, mid: .2 }; ST.z1 = ST.z0 + ST.run;
const slots = [], slotOf = new Array(B.length), places = [], FLOORS = [];
const count = s => s.topics.reduce((a, t) => a + t[1], 0), [FIC, NON, SCR] = DB.sections;

function makeFloor(no) {
const huge = DENS[no - TOP - 1]?.kind === 'gladio', studio = SIZED[DENS[no - TOP - 1]?.look], { WX, CEIL, NAVE, ROWGAP } = huge ? HUGE : studio || { WX: 9.8, CEIL: 4.5, NAVE: 1.7, ROWGAP: 3.4 };   // one room is a warehouse
const core = studio?.wings ? 9.8 : WX;                     // a room with wings keeps its old middle
const den = DENS[no - TOP - 1], ground = no === 0, up = !den && no < TOP, down = !den && no > 0;
/* the library packs books tight; the year floors show fewer, larger ones */
const rowZ = i => -2.2 - i * ROWGAP - (ground && i > 1 ? HALL : 0), big = ground || den?.n > 100 && !studio?.bays, cols = den ? den.topics.reduce((a, t) => a + Math.ceil(t[1] / 3), 0) : 0;
const [COL, TIERS, PITCH, BH, RUN] = big ? [.3, 4, .46, .37, 22] : [.44, 3, .6, .52, den ? Math.max(5, Math.min(15, Math.ceil(cols / 2) + (den.topics.length > 1 ? 1 : 0))) : 15], RL = RUN * COL;
function plan(sec, start) {                        // pour topics into runs of RUN columns
  const runs = [[]]; let left = RUN, at = start;
  for (const [name, n] of sec.topics) {
    let rem = n, first = true;
    while (rem > 0) {
      const need = Math.ceil(rem / TIERS);
      if (left < Math.min(3, need)) { runs.push([]); left = RUN; }
      const c = Math.min(left, need), k = Math.min(rem, c * TIERS);
      runs.at(-1).push({ name, first, at, k, c, off: RUN - left }); first = false;
      at += k; rem -= k; left -= c;
      if (!left && rem) { runs.push([]); left = RUN; }
    }
  }
  return runs;
}
const YEAR = ground ? null : den || DB.floors[no - 1], book = k => den ? den.items[k] : k;
/* a room fills its far wall first, then double sided rows in front of it */
const all = ground || studio?.bays ? [] : plan(YEAR, den ? 0 : YEAR.start), R1 = ground ? plan(FIC, 0) : den ? all.slice(huge ? 0 : 2).filter((_, k) => k % 2 === 0) : [], R2 = ground ? plan(NON, count(FIC)) : den ? all.slice(huge ? 0 : 2).filter((_, k) => k % 2) : [], R3 = ground ? plan(SCR, count(FIC) + count(NON)) : huge ? [] : den ? all.slice(0, 2).filter(p => p.length) : all;
const ROWS = Math.ceil(Math.max(R1.length, R2.length) / 2), NORTH = studio && !studio.wings ? studio.NORTH : ROWS ? rowZ(ROWS - 1) - 4.4 : -2.6, END = ground ? SCR : YEAR, endStyle = ground ? 'film' : 'red';

const hall = ground ? hallPlan((rowZ(1) + rowZ(2)) / 2, WX) : null;
const boxes = [], annex = [], signs = [], solid = [], blocks = hall ? marxBlocks(hall) : [], mySlots = [], doors = [], order = [], art = [];
const box = (x, y, z, w, h, d, c) => boxes.push([x, y, z, w, h, d, c]);
function put(i, x, y, z, ry, s = 1, display = false) {
  const b = B[i], h = BH * s, r = b.w / b.h, H = Math.min(h, COL * .9 * s / r);
  const slot = { i, x, y: y + H / 2, z, ry, w: H * r, h: H, d: BH * .086 * s, display, floor: no };
  mySlots.push(slot); slots.push(slot); if (!display) { order.push(slot); if (!den || i >= CATN && !slotOf[i]) slotOf[i] = slot; } return slot;
}
/* one side of a shelf: origin is the left end as you face it, u the direction to the right */
function run(pieces, ox, oz, ry, style, sec, len = LEN) {
  const ux = Math.cos(ry), uz = -Math.sin(ry), nx = Math.sin(ry), nz = Math.cos(ry);
  const at = (u, out) => [ox + ux * u + nx * out, oz + uz * u + nz * out], flat = Math.abs(ux) > .5;
  const bar = (u, y, out, w, h, d, c) => { const [x, z] = at(u, out); box(x, y, z, flat ? w : d, h, flat ? d : w, c); };
  for (let t = 0; t < TIERS; t++) { bar(len / 2, BASE + t * PITCH - .012, .12, len, .024, .24, '#3b3b3b'); bar(len / 2, BASE + t * PITCH + .01, .238, len, .03, .008, '#777777'); }
  bar(len / 2, BASE / 2, .12, len, BASE - .02, .2, '#141414');
  for (const p of pieces) {
    const a = p.off * COL, w = p.c * COL;
    for (let k = 0; k < p.k; k++) {
      const [x, z] = at(a + (k % p.c + .5) * COL, .13);
      put(book(p.at + k), x, BASE + (TIERS - 1 - Math.floor(k / p.c)) * PITCH, z, ry);
    }
    bar(a, 1.13, .12, .02, 2.26, .24, '#2a2a2a'); bar(a + w, 1.13, .12, .02, 2.26, .24, '#2a2a2a');
    const [sx, sz] = at(a + w / 2, .245);
    signs.push({ w: w - .03, h: .26, x: sx, y: 2.17, z: sz, ry, style, text: p.name });
    if (p.first && !den) places.push({ floor: no, sec, name: p.name, x: at(a + Math.min(w, 2.4) / 2, 0)[0] + nx * 1.75, z: at(a + Math.min(w, 2.4) / 2, 0)[1] + nz * 1.75, yaw: ry, at: p.at });
  }
}
for (const [R, side, sec, style] of [[R1, -1, FIC, 'red'], [R2, 1, NON, 'white']]) for (let g = 0; g < ROWS; g++) {
  const z = rowZ(g), x0 = side < 0 ? -NAVE - LEN : NAVE, mid = x0 + LEN / 2;
  box(mid, 1.14, z, LEN, 2.28, .03, '#0d0d0d'); box(mid, 2.31, z, LEN + .06, .03, DEEP, '#1a1a1a');
  if (R[g * 2]) run(R[g * 2], x0, z + .01, 0, style, sec);
  if (R[g * 2 + 1]) run(R[g * 2 + 1], x0 + LEN, z - .01, Math.PI, style, sec);
  const ex = side * (NAVE - .035), names = [...new Set([...(R[g * 2] || []), ...(R[g * 2 + 1] || [])].map(p => p.name))];
  box(side * (NAVE - .0075), 1.15, z, .025, 2.3, DEEP, '#101010'); box(side * (NAVE + LEN + .0075), 1.15, z, .025, 2.3, DEEP, '#101010');
  signs.push({ w: DEEP - .02, h: 2.2, x: ex, y: 1.16, z, ry: -side * Math.PI / 2, style: 'end', bg: style, text: String(g * 2 + (side < 0 ? 1 : 2)), names });
  solid.push([x0, z - DEEP / 2, x0 + LEN, z + DEEP / 2]); blocks.push([mid, 1.15, z, LEN, 2.3, .06]);
}
/* or a shelf for each theme, along the side walls */
if (studio?.bays) { let at = 0; den.topics.forEach(([name, n], t) => { const [side, a, b] = studio.bays[den.sections[t].id], c = Math.ceil(n / TIERS), len = c * COL, mid = (a + b) / 2, X = side * (WX - .06); run([{ name, first: true, at, k: n, c, off: 0 }], X, mid - side * len / 2, -side * Math.PI / 2, 'white', YEAR, len); solid.push([side < 0 ? -WX : WX - .36, mid - len / 2, side < 0 ? -WX + .36 : WX, mid + len / 2]); at += n; }); }
R3.slice(0, 2).forEach((p, i) => run(p, i ? 1.5 : -1.5 - RL, NORTH + .06, 0, endStyle, END, RL));
if (R3[2]) { run(R3[2], -WX + .06, NORTH + 7.4, Math.PI / 2, endStyle, END); solid.push([-WX, NORTH + .8, -WX + .36, NORTH + 7.4]); }
if (R3[3]) console.warn('more books than shelves on', floorName(no));
solid.push([-WX, NORTH, WX, NORTH + .32]);

/* room shell */
const midZ = (NORTH + SOUTH) / 2, deepZ = SOUTH - NORTH;
if (!huge) box(0, CEIL / 2, NORTH - .1, WX * 2 + .4, CEIL, .2, '#1b1b1b');
/* south wall, with a doorway for each flight of stairs */
{ const S = SOUTH + .1, D = 2.6, W = WX + .2, side = W - ST.w, wide = ST.w - ST.mid;
  for (const k of [-1, 1]) { box(k * (ST.w + side / 2), CEIL / 2, S, side, CEIL, .2, '#1b1b1b'); const openHere = k > 0 ? up : down; box(k * (ST.mid + wide / 2), openHere ? (CEIL + D) / 2 : CEIL / 2, S, wide, openHere ? CEIL - D : CEIL, .2, '#1b1b1b');
    if (openHere) signs.push({ w: wide, h: .42, x: k * (ST.mid + wide / 2), y: D + .27, z: SOUTH - .012, ry: Math.PI, style: k > 0 ? 'red' : 'white', text: k > 0 ? (ground ? 'Steve\u2019s Pagebound' : 'Up to ' + floorName(no + 1)) : 'Down to ' + (no === 1 ? 'the library' : floorName(no - 1)) }); }
  box(0, CEIL / 2, S, ST.mid * 2, CEIL, .2, '#1b1b1b'); }
/* doors. On the ground floor each aisle ends in one; every room has one back. */
function door(x, z, ry, to) {
  const nx = Math.sin(ry), nz = Math.cos(ry), d = DENS[to - TOP - 1], flat = Math.abs(nz) > .5;
  box(x + nx * .04, 1.23, z + nz * .04, flat ? 1.5 : .1, 2.46, flat ? .1 : 1.5, '#2b2b2b');
  signs.push({ w: 1.3, h: 2.3, x: x + nx * .105, y: 1.15, z: z + nz * .105, ry, style: 'gate', look: d?.look, text: d ? d.label : 'Back to the library' });
  signs.push({ w: 2.3, h: .36, x: x + nx * .05, y: 2.72, z: z + nz * .05, ry, style: d ? 'red' : 'white', text: d ? d.label : 'The library' });
  doors.push({ x, z, ry, nx, nz, to });
}
/* the picks and the gallery open off the entrance hall; the last room is behind the door at the far end */
if (ground) DENS.forEach((d, k) => { const to = TOP + 1 + k; if (d.kind === 'picks') return door(-5, SOUTH, Math.PI, to); if (d.kind === 'gallery') return door(5, SOUTH, Math.PI, to); if (d.kind === 'gladio') return doors.push({ x: 0, z: NORTH + .1, ry: 0, nx: 0, nz: 1, to }); if (d.kind === 'secret') return door(WX, rowZ(ROWS - 1) - 2.2, -Math.PI / 2, to); const side = k % 2 ? 1 : -1, i = k >> 1; door(side * WX, i < ROWS ? rowZ(i) + ROWGAP / 2 : rowZ(ROWS - 1) - 2.2, -side * Math.PI / 2, TOP + 1 + k); });
if (den) { door(0, SOUTH, Math.PI, 0); R3.forEach((_, i) => box((i ? 1 : -1) * (1.5 + RL / 2), 1.14, NORTH + .045, RL, 2.28, .03, '#0d0d0d')); if (huge) { box(0, 4.3, rowZ(0) + .83, 5.8, 1.3, .07, '#0a0a0a'); for (const k of [-2.6, 2.6]) box(k, 8.5, rowZ(0) + .83, .04, 7.2, .04, '#444444'); } else { box(0, 3.42, NORTH - .0, 7.8, 1.7, .07, '#0a0a0a'); if (!den.art) for (const k of [-3.7, 3.7]) box(k, 2.1, NORTH - .02, .1, 4.2, .08, '#444444'); } if (!den.art && !huge && (!studio || studio.wings)) box(core + .01, 2, 3.9, .05, 2.6, 6.3, '#0a0a0a'); }
/* the stairwell itself. It has no reflection, since flights go down through where that would be. */
if (!den) { const put = (x, y, z, w, h, d, c) => annex.push([x, y, z, w, h, d, c]), n = 13, dz = ST.run / n, rise = ST.half / n, fx = (ST.w + ST.mid) / 2, fw = ST.w - ST.mid, zc = (SOUTH + ST.end) / 2;
  for (const k of [-1, 1]) put(k * (ST.w + .105), 2, zc + .1, .2, 15, ST.end - SOUTH, '#3c3c3c'); put(0, 2, ST.end + .1, ST.w * 2 + .4, 15, .2, '#3c3c3c');
  put(0, 2, (SOUTH + .2 + ST.z1) / 2, ST.mid * 2, 15, ST.z1 - SOUTH - .2, '#3c3c3c');
  put(0, -2.9, SOUTH + .17, ST.w * 2, 5.6, .2, '#1b1b1b'); put(0, 7, SOUTH + .13, ST.w * 2, 5, .2, '#1b1b1b'); put(0, -.1, SOUTH + .3, ST.w * 2, .2, .2, '#4d4d4d');
  for (let f = Math.max(-1, -no); f < Math.min(2, TOP - no); f++) { const y0 = f * ST.half * 2;
    for (let i = 0; i < n; i++) { const a = y0 + (i + 1) * rise, b = a + ST.half; for (const [x, top, z] of [[fx, a, ST.z0 + (i + .5) * dz], [-fx, b, ST.z1 - (i + .5) * dz]]) { put(x, top - .16, z, fw, .32, dz + .01, '#4d4d4d'); put(x, top + .004, z + (x > 0 ? -1 : 1) * (dz / 2 - .02), fw, .012, .035, '#777777'); } }
    put(0, y0 + ST.half - .1, (ST.z1 + ST.end) / 2, ST.w * 2, .2, ST.end - ST.z1, '#4d4d4d');
    for (const [x, sgn] of [[1, 1], [-1, -1]]) for (let i = 0; i < 48; i++) { const t = (i + .5) / 48, y = y0 + (sgn > 0 ? t * ST.half : ST.half * 2 - t * ST.half) + .95; put(x * (ST.w - .05), y, ST.z0 + t * ST.run, .05, .07, ST.run / 48 + .01, '#777777'); }
    /* which floor each flight leads to, on the landing wall */
    for (const [k, nm, st] of [[1, no + f + 1, 'red'], [-1, no + f, 'white']]) signs.push({ w: 1.5, h: .5, x: k * .9, y: y0 + ST.half + 1.55, z: ST.end - .012, ry: Math.PI, style: st, text: floorName(nm), big: 1, flat: 1 }); } }
box(0, CEIL / 2, NORTH - .1, 0.01, .01, .01, '#1b1b1b');
box(-WX - .1, CEIL / 2, midZ, .2, CEIL, deepZ, '#202020'); box(WX + .1, CEIL / 2, midZ, .2, CEIL, deepZ, '#202020');
if (studio?.wings) for (const s of [-1, 1]) for (const [a, b] of [[NORTH, -1.61], [.61, SOUTH]]) { box(s * (core + .1), CEIL / 2, (a + b) / 2, .2, CEIL, b - a, '#202020'); solid.push([Math.min(s * core, s * (core + .2)), a, Math.max(s * core, s * (core + .2)), b]); }
box(0, CEIL + .05, midZ, WX * 2, .1, deepZ, '#0b0b0b');
if (!(!den && !ground && lookFor(YEAR.label))) for (const s of [-1, 1]) box(s * (WX - .01), .06, midZ, .03, .12, deepZ, '#5e101c');      // the painted walls of the year floors reach the ground, and a skirting in the same plane flickers
for (let i = 0; i <= ROWS; i++) box(0, CEIL - .09, rowZ(i) + ROWGAP / 2 - 1, WX * 2, .18, .16, '#151515');
if (ground) {
/* the door at the end of the nave, between the film shelves */
box(0, 1.2, NORTH + .04, 1.5, 2.4, .08, '#2b2b2b'); signs.push({ w: 1.3, h: 2.26, x: 0, y: 1.14, z: NORTH + .09, ry: 0, style: 'door' });
}
signs.push({ w: huge ? 5.6 : 7.6, h: huge ? 1.15 : 1.55, x: 0, y: huge ? 4.3 : 3.42, z: huge ? rowZ(0) + .88 : NORTH + .05, ry: 0, style: den ? 'title' : 'screen', text: ground ? 'Film and TV' : YEAR.sign || YEAR.label, num: ground ? '3' : String(no) });
if (!ground && !den?.art && !huge) { box(0, 1.35, NORTH + .05, 2.3, 1.9, .06, '#2b2b2b'); signs.push({ w: 2.2, h: 1.8, x: 0, y: 1.35, z: NORTH + .095, ry: 0, style: 'stat', text: String(YEAR.n), sub: den ? den.unit || 'titles on this list' : `${YEAR.n === 1 ? 'book' : 'books'}${YEAR.avg == null ? ' so far' : `, scored ${YEAR.avg.toFixed(1)} out of 5 on average`}` }); }
/* hanging signs over the entrance */
if (ground) for (const [x, w, text, style] of [[-3.9, 3.4, 'Fiction', 'red'], [3.9, 3.4, 'Non-Fiction', 'white']]) {
  for (const f of [0, Math.PI]) signs.push({ w, h: .78, x, y: 3.35, z: -.4 + (f ? -.035 : .035), ry: f, style, text, big: 1 });
  box(x, 3.35, -.4, w + .06, .84, .06, '#0a0a0a'); for (const k of [-1, 1]) box(x + k * w * .42, 4.1, -.4, .02, .75, .02, '#444444');
}
if (hall) for (const [x, w, text, style] of [[-5.3, 3.6, 'Reading pit', 'red'], [5.9, 3.6, 'Evidence', 'white']]) { for (const f of [0, Math.PI]) signs.push({ w, h: .62, x, y: 3.5, z: hall.S + .3 + (f ? -.035 : .035), ry: f, style, text, big: 1 }); box(x, 3.5, hall.S + .3, w + .06, .68, .06, '#0a0a0a'); for (const k of [-1, 1]) box(x + k * w * .42, 4.15, hall.S + .3, .02, .7, .02, '#444444'); }
/* monthly picks on plinths */
(ground ? DB.picks.map(([kind, when, i]) => [kind + ' of the Month', when, i]) : YEAR.best.map((i, n) => huge ? ['On display', den.show[n], i] : den?.kind === 'picks' ? ['Top marks', `${B[i].sc} out of 5`, i] : den ? ['Start here', B[i].pl.length > 1 ? `On ${B[i].pl.length} of the lists` : 'From this list', i] : B[i].sc == null ? ['Just finished', 'No score yet', i] : ['Top marks', `${B[i].sc} out of 5`, i])).forEach(([head, when, i], n) => {
  const x = huge ? 3.5 + n * 1.35 : (n ? 1 : -1) * (studio && !studio.wings ? (studio.plinth || [2.6])[0] : 3.6), z = studio && !studio.wings ? (studio.plinth || [0, -5.4])[1] : 1.2; box(x, .5, z, .85, 1, .6, '#e4e4e4'); box(x, 1.01, z, .89, .03, .64, '#d7263d');
  put(i, x, 1.03, z + .02, 0, ground ? 2.3 : huge ? 2.1 : 1.6, true); solid.push([x - .43, z - .3, x + .43, z + .3]);
  signs.push({ w: .8, h: .6, x, y: .55, z: z + .315, ry: 0, style: 'plinth', text: head, sub: when });
});
/* the board: covers joined with red string, on the west wall of the entrance */
const pins = [];
if (ground || den?.kind === 'gladio') { const X = -WX + .06, cz = 3.9; box(X - .02, 1.95, cz, .05, 2.75, 6.6, '#2c2c2c');
  DB.pin.forEach((i, k) => {
    const u = -2.7 + (k % 5) * 1.35 + (k * 37 % 11 - 5) * .035, y = 2.55 - Math.floor(k / 5) * .82 + (k * 53 % 9 - 4) * .025;
    const s = put(i, X + .03, y, cz - u, Math.PI / 2, 1.35, true); s.rz = (k * 29 % 7 - 3) * .025; pins.push(new T.Vector3(X + .07, y + s.h * .93, cz - u)); });
  signs.push({ w: 1.7, h: .3, x: X + .03, y: 1.0 - .22, z: cz - 2.1, ry: Math.PI / 2, style: 'white', board: 1, text: '' }); }
/* east wall of the entrance: how the room works */
const themed = huge || studio && !studio.wings || !den && !ground && lookFor(YEAR.label);          // on the themed floors the quote hangs beside the stairs instead
if (!den?.art && !ground) signs.push({ ...(themed && !studio?.bays ? { w: 4.4, h: 1.77, x: 5.9, y: 2.1, z: SOUTH - .05, ry: Math.PI } : { w: 6.2, h: 2.5, x: core - .02, y: 2, z: 3.9, ry: -Math.PI / 2 }), style: 'wall', ...(den ? { text: den.blurb, sub: den.kind === 'picks' ? 'Scores and reviews from Steven\u2019s Pagebound.' : den.kind === 'secret' ? 'Steven\u2019s list rooms have the full lists.' : den.look === 'brabant' ? 'Chosen and annotated by IRC_NIC, whose reading guide this room follows. Nobody has been convicted of these killings.' : den.kind ? 'Grades and notes come from the Gladio dossier on this site.' : 'A fan\u2019s reading room. It is not run by or connected to the people it is named after.' } : ground || !YEAR.quote ? {} : { text: '\u201c' + YEAR.quote[0] + '\u201d', sub: 'Steven on ' + YEAR.quote[1] }) });

/* paintings: the five newest videos large on the far wall, older ones two deep down the sides */
if (den?.art) { const hang = (v, x, y, z, ry, w) => art.push({ v, x, y, z, ry, nx: Math.sin(ry), nz: Math.cos(ry), w, h: w * 9 / 16 });
  shelveVideos(den.art, { WX, NORTH }, hang);
  /* the racks down the middle hold the library's films */
  const first = count(FIC) + count(NON), all = [], L = RACKS.cols * COL, mid = RACKS.z0 + L / 2; FIC && SCR.topics.forEach(([name, n]) => { for (let i = 0; i < n; i++) all.push(name); });
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([side, face], f) => { const X = side * RACKS.x, ry = face * Math.PI / 2, per = RACKS.cols * RACKS.tiers, x = X + face * .15, u = c => face > 0 ? RACKS.z0 + L - (c + .5) * COL : RACKS.z0 + (c + .5) * COL;
    if (face > 0) { box(X, 1, mid, .04, 2, L, '#0d0d0d'); for (const z of [RACKS.z0, RACKS.z0 + L]) box(X, 1.02, z, .6, 2.04, .05, '#1a1a1a'); box(X, 2.06, mid, .6, .05, L + .05, '#1a1a1a'); solid.push([X - .31, RACKS.z0 - .03, X + .31, RACKS.z0 + L + .03]); blocks.push([X, 1, mid, .06, 2, L]); }
    for (let t = 0; t < RACKS.tiers; t++) { const y = .13 + t * .61; box(x, y - .012, mid, .28, .024, L, '#3b3b3b'); box(X + face * .288, y + .01, mid, .008, .03, L, '#777777'); }
    for (let k = 0; k < per; k++) { const i = f * per + k; if (i < all.length) put(first + i, x, .13 + (RACKS.tiers - 1 - Math.floor(k / RACKS.cols)) * .61, u(k % RACKS.cols), ry); }
    const names = [...new Set(all.slice(f * per, (f + 1) * per))]; if (names.length) signs.push({ w: L - .1, h: .2, x: X + face * .305, y: 1.95, z: mid, ry, style: 'red', text: names.join(', ') }); }); }
/* the exhibits in the entrance hall */
if (ground) { arrange({ SOUTH, box, signs, solid, art }); art.push(...TURIN); solid.push(turinBlock); }
if (huge) { SEMINAR.ids.forEach((id, k) => { const i = B.findIndex(b => b.id === id); if (i >= 0) put(i, 14.86, .875, 2.42 + k * .79, -Math.PI / 2, 1.5, true); }); }
return { no, up, down, den, core: studio?.wings ? core : 0, WX, CEIL, NAVE, ROWGAP, art, doors, order, title: ground ? 'the library' : den ? den.label : YEAR.label, ROWS, NORTH, midZ, deepZ, boxes, annex, signs, solid, blocks, pins, slots: mySlots, west: !!R3[2], meshes: [], rowZ, hall, show: hall ? [DESK, ...hall.exhibits, ...marxSpots(hall), ...clubSpots(hall), ...art] : [] };
}
for (let n = 0; n <= TOP + DENS.length; n++) FLOORS.push(makeFloor(n));
let F = FLOORS[0];

/* ---------- build meshes ---------- */
const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), S = new T.Vector3();
function twin(mesh, n, mirror) {                          // reflection: same buffers, drawn upside down under a glossy floor
  const m = new T.InstancedMesh(mesh.geometry, mesh.material, n); m.instanceMatrix = mesh.instanceMatrix; m.instanceColor = mesh.instanceColor; m.frustumCulled = false; mirror.add(m);
}
const unit = new T.BoxGeometry(1, 1, 1), plane = new T.PlaneGeometry(1, 1);
const coverMat = tex => new T.ShaderMaterial({
  uniforms: { map: { value: tex }, on: { value: 0 }, fogC: { value: FOG }, fogN: { value: NEAR }, fogF: { value: FAR }, tint: { value: new T.Vector3(1, 1, 1) }, hot: { value: -1 } },
  vertexShader: `attribute vec4 iuv; attribute vec3 edge; attribute float glow; attribute float id; uniform float hot;
    varying vec2 vUv; varying vec3 vE; varying float vF, vG, vD, vH;
    void main(){ vF = normal.z > .5 ? 1. : 0.; vUv = iuv.xy + uv * iuv.zw; vE = edge * (abs(normal.x) > .5 ? .55 : .8); vG = glow; vH = abs(id - hot) < .5 ? 1. : 0.;
      vec4 p = modelViewMatrix * instanceMatrix * vec4(position, 1.); vD = -p.z; gl_Position = projectionMatrix * p; }`,
  fragmentShader: `uniform sampler2D map; uniform vec3 fogC, tint; uniform float fogN, fogF, on; varying vec2 vUv; varying vec3 vE; varying float vF, vG, vD, vH;
    void main(){ vec3 c = mix(vE, mix(vE, texture2D(map, vUv).rgb, on), vF); c *= tint * vG * (1. + .28 * vH); c += vH * vF * .03;
      gl_FragColor = vec4(mix(c, fogC, smoothstep(fogN, fogF, vD)), 1.);
      #include <colorspace_fragment>
    }` });
const atlases = []; slots.forEach((s, i) => s.id = i);
for (const fl of FLOORS) { const root = fl.root = new T.Group(), real = new T.Group(), mirror = new T.Group(); mirror.scale.y = -1; root.add(real, mirror); root.visible = fl === F; scene.add(root);
for (let a = 0; a * PER < B.length; a++) {
  const mine = fl.slots.filter(s => Math.floor(s.i / PER) === a); if (!mine.length) continue;
  const geo = unit.clone(), N = mine.length;
  const iuv = new Float32Array(N * 4), edge = new Float32Array(N * 3), glow = new Float32Array(N).fill(1), id = new Float32Array(N), c = new T.Color();
  const mesh = new T.InstancedMesh(geo, coverMat(null), N);
  mine.forEach((s, k) => {
    const b = B[s.i], cell = s.i % PER; s.mesh = mesh; s.k = k; id[k] = s.id;
    iuv.set([(cell % ACOL * CW + 1) / SIZE, 1 - (Math.floor(cell / ACOL) * CH + b.h - 1) / SIZE, (b.w - 2) / SIZE, (b.h - 2) / SIZE], k * 4);
    c.set('#' + b.c); edge.set([c.r, c.g, c.b], k * 3); place(s);
  });
  geo.setAttribute('iuv', new T.InstancedBufferAttribute(iuv, 4)); geo.setAttribute('edge', new T.InstancedBufferAttribute(edge, 3));
  geo.setAttribute('glow', new T.InstancedBufferAttribute(glow, 1)); geo.setAttribute('id', new T.InstancedBufferAttribute(id, 1));
  mesh.userData.slots = mine; mesh.page = a; mesh.computeBoundingSphere(); real.add(mesh); twin(mesh, N, mirror); atlases.push(mesh); fl.meshes.push(mesh);
}
/* unseen blockers so you cannot click a book through a shelf */
const w = fl.walls = new T.InstancedMesh(unit, new T.MeshBasicMaterial(), Math.max(1, fl.blocks.length)); w.count = fl.blocks.length; fl.blocks.forEach(([x, y, z, w1, h, d], i) => w.setMatrixAt(i, M.compose(V.set(x, y, z), Q.identity(), S.set(w1, h, d)))); if (w.count) w.computeBoundingSphere(); w.updateMatrixWorld(); }
function place(s, gone) { s.mesh.setMatrixAt(s.k, M.compose(V.set(s.x, s.y, s.z), Q.setFromEuler(E.set(0, s.ry, s.rz || 0)), gone ? S.set(0, 0, 0) : S.set(s.w, s.h, s.d))); s.mesh.instanceMatrix.needsUpdate = true; }

/* ---------- rooms ---------- */
for (const f of FLOORS) { f.planSolid = f.solid.length; f.rooms = makeRooms({ scene, root: f.root, boxes: f.boxes, annex: f.annex, signs: f.signs, pins: f.pins, solid: f.solid, renderer, G: { slots: f.slots, paper: i => B[i]?.ap, WX: f.WX, NORTH: f.NORTH, SOUTH, CEIL: f.CEIL, NAVE: f.NAVE, LEN, ROWS: f.ROWS, rowZ: f.rowZ, ROWGAP: f.ROWGAP, hall: f.hall, den: !!f.den, curios: f.no === 0, ST, west: f.west, doors: f.doors, art: f.art, sections: f.den?.sections, core: f.core, lite } }); }
const lookOf = f => f.den ? f.den.look : f.no && lookFor(f.title) || roomId;
/* the things to click in each room. They come with its set. */
const NOTES = { bayou: 'BAYOU', alley: 'ALLEY', gallery: 'STORE', autopsy: 'AUTOPSY', boxcar: 'YARD', backyard: 'LAWN', brabant: 'BRABANT', dig: 'JERRY', graveyard: 'GHOST', parlour: 'CORNER', backroom: 'GUM', pharmacy: 'PILLS', rooftop: 'RIDERS' };
const notesOf = (f, id) => id === 'study' ? [...MOD.CAFE, ...MOD.BREW] : id === 'screens' ? MOD.station(f.den) : id === 'bunker' ? MOD.VAULT(f.NORTH) : MOD[NOTES[id]] || [];
function dressed(f) { if (f.no && !f.noted) { f.noted = true; f.art.push(...notesOf(f, lookOf(f))); } const id = lookOf(f), R = LOOKS[id]; if (f.look !== id) { f.look = id; f.rooms.dress(id); } else f.rooms.air(); for (const m of f.meshes) { const u = m.material.uniforms; u.fogN.value = R.near; u.fogF.value = R.far; u.tint.value.set(...R.tint); } }
let roomId = 'library'; try { const k = localStorage.getItem('pr-walk-room'); if (ROOMS[k]) roomId = k; } catch (e) {}
$('room').innerHTML = Object.entries(ROOMS).map(([k, r]) => `<option value="${k}">${r.name}</option>`).join('');
$('rooms').innerHTML = Object.entries(ROOMS).map(([k, r]) => `<button class="btn" data-r="${k}">${r.name}</button>`).join('');
let turnNo = 0;
async function setRoom(id) {
  const n = ++turnNo; roomId = id; $('room').value = id; for (const b of $('rooms').children) b.setAttribute('aria-pressed', b.dataset.r === id);
  try { localStorage.setItem('pr-walk-room', id); } catch (e) {}
  await fetchRoom(id); if (n !== turnNo) return; dressed(F);
}
await setRoom(roomId);
$('room').onchange = async e => { shut(); await setRoom(e.target.value); if (!clear(me.x, me.z)) Object.assign(me, { x: 0, z: 5.4 }); canvas.focus(); };
$('floor').innerHTML = `<optgroup label="Floors">${FLOORS.slice(0, TOP + 1).map(f => `<option value="${f.no}">${f.no ? `Floor ${f.no}, ${f.title}` : 'Ground floor, the library'}</option>`).join('')}</optgroup><optgroup label="Rooms">${FLOORS.filter(f => f.den?.kind).map(f => `<option value="${f.no}">${esc(f.title)}</option>`).join('')}</optgroup><optgroup label="List rooms">${FLOORS.filter(f => f.den && !f.den.kind).map(f => `<option value="${f.no}">${esc(f.title)}</option>`).join('')}</optgroup>`; $('floor').value = 0;
$('floor').onchange = e => { const n = +e.target.value; e.target.value = F.no; if (held) putBack(); shut(); canvas.focus(); climb(n, () => FLOORS[n].den ? 0 : walkTo(0, 5.2, 0, .03)); };
$('bHome').onclick = () => { canvas.focus(); travel(0); };
/* the last few rooms stay as you left them, older ones are cleared away and built again when you come back */
let kept = [], warm = [], looked = 0, far = new Map();
function park(f) { if (!f.no) return; kept = [f, ...kept.filter(k => k !== f)]; for (const k of kept.filter(k => k !== F).slice(f === F ? (lite ? 0 : 2) : (lite ? 1 : 3))) { k.rooms.empty(); k.look = null; kept.splice(kept.indexOf(k), 1); } }
/* getting a room ready as you walk toward its door: its files from nine meters away, the room itself from five, then its pictures one at a time.
   It is built out of sight, and the lights and fog of the room you are in are put back at once. */
const allowed = f => f.den?.kind === 'secret' ? X.solved : !f.den?.locked || hasKey;
function ahead(now) {
  if (warm.length) { const t = warm.shift(); if (t.image) renderer.initTexture(t); return; }
  if (now - looked < 200 || busy || held) return; looked = now;
  const L = F.doors.map(d => [FLOORS[d.to], Math.hypot(d.x - me.x, d.z - me.z)]); if (!F.den) for (const e of [1, -1]) if ((e > 0 ? F.up : F.down) && FLOORS[F.no + e]) L.push([FLOORS[F.no + e], Math.hypot(e - me.x, SOUTH + 1 - me.z)]);
  for (const [f, d] of L.sort((a, b) => a[1] - b[1])) { const was = far.get(f), id = lookOf(f); far.set(f, d); if (d > 9 || f.look === id || !allowed(f)) continue;
    if (!here.has(id)) { fetchRoom(id).catch(() => {}); continue; } if (d < 5 && was - d > .08) { prepare(f); return; } }
}
function prepare(f) {
  park(f); dressed(f); F.rooms.air(); scene.remove(f.root); F.root.visible = false; f.root.visible = true; const big = new Set();
  try { renderer.compileAsync(f.root, cam, scene).catch(() => {}); } catch (e) {}
  f.root.traverse(o => { for (const m of [o.material].flat()) { const t = m?.map, i = t?.image; if (i && i.width * i.height > 330000) big.add(t); } }); warm = [...big];
  f.root.visible = false; F.root.visible = true; scene.add(f.root);
}
/* swap floors. This only happens inside the stairwell, behind a fade, or from a jump. */
function setFloor(n) {
  F.root.visible = false; F = FLOORS[n]; park(F); warm = []; cam.far = F.WX > 10 ? 125 : 60; cam.updateProjectionMatrix(); dressed(F); F.root.visible = true; hover(null); $('floor').value = n; Sound.room(lookOf(F)); gate = null; $('bHome').hidden = n === 0; $('look').hidden = lookOf(F) !== roomId; where(); sizeMap();
  tell(!n ? 'The library. Rooms open off the ends of the aisles, and two more either side of the stairs.' : F.den?.kind === 'gallery' ? 'Paranoid Video. The YouTube section is the back wall and the left wall: click a tape to watch it. The films in the racks can be picked up too.' : F.den?.kind === 'picks' ? `${F.title}: Steven\u2019s ${F.den.n} top picks. Coffee is through the left arch and yoga is through the right one. The records can be clicked too. The door behind you leads back to the library.` : F.den ? F.den.kind === 'gladio' ? `${F.title}: ${F.den.ap} academic papers, then the press and the Gladio dossier. ${night() ? 'It is after eight, so the readers have gone home. Somebody is still working.' : 'A navy band marks a paper.'} The door behind you leads back to the library.` : `${F.title}: ${F.den.n} titles.${F.den.look === 'brabant' ? ' This room follows the reading guide by IRC_NIC.' : ''} The door behind you leads back to the library.` : `Floor ${n}: the books Steven read in ${F.title}. To go back, take the stairs down behind you or press G.`);
}
/* the locked door. Its key is pinned to the red string board by the entrance. */
let hasKey = false; try { hasKey = localStorage.getItem('pr-walk-key') === '1'; } catch (e) {}
const KEY = new T.Vector3(-WX + .16, .98, 5.55), keyGroup = new T.Group();
{ const brass = new T.MeshBasicMaterial({ color: '#f2c75a' }), ring = new T.Mesh(new T.TorusGeometry(.055, .013, 8, 20), brass), stem = new T.Mesh(new T.BoxGeometry(.018, .2, .018), brass); stem.position.y = -.15; keyGroup.add(ring, stem); for (const y of [-.2, -.235]) { const b = new T.Mesh(new T.BoxGeometry(.018, .02, .055), brass); b.position.set(0, y, .03); keyGroup.add(b); } ring.rotation.y = Math.PI / 2; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,220,130,.9)'); q.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), blending: T.AdditiveBlending, depthWrite: false })); s.position.set(.05, -.08, 0); s.name = 'glint'; keyGroup.add(s); keyGroup.position.copy(KEY); keyGroup.scale.setScalar(1.25); FLOORS[0].root.add(keyGroup); keyGroup.visible = !hasKey; }
const onKey = () => !hasKey && F.no === 0 && ray.ray.distanceToPoint(dv.set(KEY.x, KEY.y - .1, KEY.z)) < .2 && cam.position.distanceTo(KEY) < 7;
function takeKey() { hasKey = true; keyGroup.visible = false; try { localStorage.setItem('pr-walk-key', '1'); } catch (e) {} Sound.cue('key'); mood('grin', 2600); where(); tell('You have the key. It fits the door at the far end of the centre aisle.'); }
function barred() { Sound.cue('locked'); mood('shock'); path = null; tell('Locked. Somebody pinned the key to the red string board by the entrance.'); }
/* through a door: a short fade, then you are standing on the other side */
let busy = false;
async function travel(n, then, pass) {
  if (n === F.no || busy) { if (!busy) then?.(); return; } if (FLOORS[n].den?.kind === 'secret') { if (!X.solved) { path = null; X.barred(); return; } } else if (FLOORS[n].den?.locked && !hasKey && !pass) { barred(); return; } X.stand(); busy = true; Sound.cue('door'); path = null; keys.clear(); lamp(); if (held) { place(held.slot); dropHand(); held = null; $('book').hidden = true; } shut();
  const from = F, wait = ms => new Promise(r => setTimeout(r, still ? 0 : ms)); const t0 = performance.now(), ready = FLOORS[n].look === lookOf(FLOORS[n]); $('fade').classList.add('on');
  try { await Promise.all([fetchRoom(lookOf(FLOORS[n])), wait(230)]); } catch (e) { $('fade').classList.remove('on'); busy = false; tell('The door is stuck. Check your connection and try it again.'); return; }
  setFloor(n); const d = from.den && !n ? F.doors.find(d => d.to === from.no) : null; vel.f = vel.s = vel.t = 0;
  Object.assign(me, d ? { x: d.x + d.nx * .9, z: d.z + d.nz * .9, yaw: Math.atan2(-d.nx, -d.nz), pitch: 0 } : { x: 0, z: F.den ? 6.5 : 6.2, yaw: 0, pitch: .03 });
  await wait(60); $('fade').classList.remove('on'); busy = false; if (window.__walk) __walk.door = { ms: performance.now() - t0, ready }; then?.();
}
$('rooms').onclick = e => { const b = e.target.closest('button'); if (b) setRoom(b.dataset.r); };

/* ---------- load covers ---------- */
const COVERS = coverSheets({ count: Math.ceil(B.length / PER), meshes: atlases, floor: () => F, eye: () => me, size: SIZE, lite, renderer, said: k => { $('load').textContent = k < 1 ? `Shelving covers, ${Math.round(k * 100)}%` : `${B.length.toLocaleString()} titles in ${FLOORS.length} rooms`; } });

/* ---------- moving about ---------- */
const me = { x: 0, z: 6.6, yaw: 0, pitch: .03 }, vel = { f: 0, s: 0, t: 0 }, keys = new Set();
let lit = '', open = false, path = null, held = null;
const R = .32;
const onStairs = () => me.z > SOUTH - R;
/* if you ever end up inside something, step out to the nearest open floor */
function free() { for (let d = .1; d < 4; d += .1) for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, x = me.x + Math.sin(a) * d, z = me.z + Math.cos(a) * d; if (clear(x, z)) { me.x = x; me.z = z; return; } } }
const clear = (x, z) => {
  if (z > SOUTH - R) return Math.abs(x) < ST.w - R && z < ST.end - R && (z > ST.z1 + R || Math.abs(x) > ST.mid + R && (x > 0 ? F.up : F.down));
  return x > -F.WX + R + .1 && x < F.WX - R && z > F.NORTH + R && !F.solid.some(([a, b, c, d]) => x > a - R && x < c + R && z > b - R && z < d + R); };
/* height of the stairs under you, and the swap to the next floor as you round the landing */
const rise = () => me.z <= ST.z0 ? level(F.hall, me.x, me.z) : (me.x < 0 ? -1 : 1) * Math.min(1, (me.z - ST.z0) / ST.run) * ST.half;
const cross = was => { if (me.z > ST.z1 && (was < 0) !== (me.x < 0)) { const n = F.no + (me.x < 0 ? 1 : -1); if (n >= 0 && n <= TOP && here.has(lookOf(FLOORS[n]))) setFloor(n); else { me.x = was; if (n >= 0 && n <= TOP) fetchRoom(lookOf(FLOORS[n])).catch(() => tell('The next floor did not load. Check your connection and try again.')); } } };
const turn = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
const aisle = z => { const rowZ = F.rowZ; if (F.WX > 10 && z > -1.6) return -.4; if (z > -1.6) return Math.abs(z - 1.2) < .75 ? 3 : z; for (let i = 0; i < F.ROWS; i++) if (Math.abs(z - rowZ(i)) < DEEP / 2 + R) return rowZ(i) + (z > rowZ(i) ? .75 : -.75); return z; };
const lineOK = (a, b) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / .15); for (let i = 1; i < n; i++) if (!clear(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n)) return false; return true; };
function route(x, z) {
  const to = { x, z }, pts = []; let from = me;
  if (onStairs()) { from = { x: me.x < 0 ? -1 : 1, z: 7.1 }; pts.push(from); }
  if (!lineOK(from, to)) { const z1 = aisle(from.z), z2 = aisle(z); if (z1 !== from.z) pts.push({ x: from.x, z: z1 }); pts.push({ x: 0, z: z1 }); if (z2 !== z1) pts.push({ x: 0, z: z2 }); if (z2 !== z) pts.push({ x, z: z2 }); }
  pts.push(to); return pts;
}
/* walk the stairs to another floor, then do whatever comes next */
function climb(n, then) {
  if (n === F.no) { then?.(); return; }
  if (F.den || FLOORS[n].den) { travel(n, then); return; }
  if (still) { jump(n).then(() => then?.()); return; }
  const d = n > F.no ? 1 : -1, pts = onStairs() && (me.x < 0 ? -1 : 1) === d ? [] : route(d, 7.1);
  for (let k = F.no; k !== n; k += d) { if (k !== F.no) pts.push({ x: d, z: 7.1 }); if (!(k === F.no && onStairs() && pts.length === 0 && me.z > ST.z1)) pts.push({ x: d, z: ST.z1 + .9 }); pts.push({ x: -d, z: ST.z1 + .9 }, { x: -d, z: 7.1 }); }
  path = { pts, then, stairs: true };
}
async function jump(n) { if (n === F.no) return; await fetchRoom(lookOf(FLOORS[n])); setFloor(n); Object.assign(me, { x: 0, z: 6.2, yaw: 0, pitch: 0 }); path = null; }
function walkTo(x, z, yaw, pitch = 0, then) {
  X.stand(); const to = { x, z }, pts = route(x, z);
  if (still) { Object.assign(me, to); if (yaw != null) { me.yaw = yaw; me.pitch = pitch; } path = null; then?.(); return; }
  path = { pts, yaw, pitch, then };
}
const facing = (s, d = 1.35) => ({ x: s.x + Math.sin(s.ry) * d, z: s.z + Math.cos(s.ry) * d, yaw: s.ry, pitch: Math.atan2(s.y - 1.62, d) * .7 });
function step(dt) {
  if (busy) return; if (X.sat) { if (path || [...keys].some(k => !k.startsWith('Shift'))) X.stand(); else return; }
  if (path) {
    const p = path.pts[0];
    if (p) { const dx = p.x - me.x, dz = p.z - me.z, D = Math.hypot(dx, dz); let L = D; for (let i = 1; i < path.pts.length; i++) L += Math.hypot(path.pts[i].x - path.pts[i - 1].x, path.pts[i].z - path.pts[i - 1].z);
      const v = Math.min(D, dt * 1.26 * Math.max(1.2, Math.min(path.stairs ? 4.6 : 8, L * 2.6))); if (D < .03) path.pts.shift(); else { const was = me.x; me.x += dx / D * v; me.z += dz / D * v; cross(was); }
      const want = L > 1.6 || path.yaw == null ? (L > .4 ? Math.atan2(-dx, -dz) : me.yaw) : path.yaw; if (path.yaw != null || path.pts.length > 1 || L > 1) me.yaw += turn(me.yaw, want) * Math.min(1, dt * 6);
      me.pitch += ((L > 1.6 || path.stairs ? 0 : path.pitch) - me.pitch) * Math.min(1, dt * 5); }
    else if (path.stairs) { const t = path.then; path = null; t?.(); }
    else { const y = path.yaw, d = y == null ? 0 : turn(me.yaw, y), e = path.pitch - me.pitch; me.yaw += d * Math.min(1, dt * 9); me.pitch += e * Math.min(1, dt * 9); if (Math.abs(d) < .01 && Math.abs(e) < .02) { const t = path.then; path = null; t?.(); } }
    return;
  }
  if (open && !busy && !clear(me.x, me.z)) free();
  const k = c => keys.has(c) ? 1 : 0, live = open && !held;
  const f = live ? k('KeyW') + k('ArrowUp') - k('KeyS') - k('ArrowDown') : 0, s = live ? k('KeyD') - k('KeyA') : 0, t = live ? k('ArrowLeft') + k('KeyQ') - k('ArrowRight') - k('KeyE') : 0, sp = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 7.06 : 3.78, a = Math.min(1, dt * 10);
  vel.f += (Math.sign(f) * sp - vel.f) * a; vel.s += (Math.sign(s) * sp * .8 - vel.s) * a; vel.t += (Math.sign(t) * 1.9 - vel.t) * a;
  me.yaw += vel.t * dt;
  const sn = Math.sin(me.yaw), cs = Math.cos(me.yaw), dx = (-sn * vel.f + cs * vel.s) * dt, dz = (-cs * vel.f - sn * vel.s) * dt;
  if (f > 0) for (const d of F.doors) { const a = (me.x - d.x) * d.nx + (me.z - d.z) * d.nz, b = Math.abs((me.x - d.x) * d.nz - (me.z - d.z) * d.nx); if (a < .62 && b < .6 && sn * d.nx + cs * d.nz > .6) { travel(d.to); return; } }
  if (mode === 'edge' && live && last && !drag) { const e = Math.abs(mouse.x) < .32 ? 0 : (Math.abs(mouse.x) - .32) / .68 * Math.sign(mouse.x); me.yaw -= e * Math.abs(e) ** .4 * 2.1 * dt; me.pitch += (mouse.y * .5 - me.pitch) * Math.min(1, dt * 2.5); }
  const was = me.x; if (clear(me.x + dx, me.z)) me.x += dx; if (clear(me.x, me.z + dz)) me.z += dz; cross(was);
}

/* ---------- a book in the hand ---------- */
const veil = new T.Mesh(new T.PlaneGeometry(8, 5), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false })); veil.position.z = -1; veil.renderOrder = 90; veil.visible = false; cam.add(veil);
let handMesh = null;
const A = { p: new T.Vector3(), q: new T.Quaternion(), s: new T.Vector3() }, Zq = new T.Quaternion(), hp = new T.Vector3(), hq = new T.Quaternion(), hs = new T.Vector3(), mouse = { x: 0, y: 0 };
/* lit by one lamp over the shoulder, so the sides darken and the cover catches light as it turns */
const lit3 = (tex, colour, rect) => new T.ShaderMaterial({ transparent: true, uniforms: { map: { value: tex || null }, on: { value: tex ? 1 : 0 }, col: { value: new T.Color(colour || '#fff') }, rect: { value: new T.Vector4(...(rect || [0, 0, 1, 1])) } },
  vertexShader: `uniform vec4 rect; varying vec2 vUv; varying vec3 vN, vP; void main(){ vUv = rect.xy + uv * rect.zw; vN = normalMatrix * normal; vec4 p = modelViewMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * p; }`,
  fragmentShader: `uniform sampler2D map; uniform float on; uniform vec3 col; varying vec2 vUv; varying vec3 vN, vP; void main(){ vec3 n = normalize(vN), l = normalize(vec3(-.35, .5, .8)), c = mix(col, texture2D(map, vUv).rgb, on);
    c *= .4 + .75 * max(dot(n, l), 0.); c += .09 * pow(max(dot(n, normalize(l - normalize(vP))), 0.), 46.); gl_FragColor = vec4(c, 1.);
    #include <colorspace_fragment>
  }` });
const FACE = '"Inter Tight",Helvetica,Arial,sans-serif';
/* page edges */
const leaves = turned => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); for (let i = 0; i < 256; i++) { const v = 205 + (i * 73 % 41) - (i % 7 ? 0 : 38); g.fillStyle = `rgb(${v},${v},${v})`; turned ? g.fillRect(0, i, 256, 1) : g.fillRect(i, 0, 1, 256); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const LEAF = [leaves(false), leaves(true)];
/* the colours a title takes from its cover */
function dress(b) { const col = [0, 2, 4].map(i => parseInt(b.c.slice(i, i + 2), 16)), lum = (col[0] * .3 + col[1] * .59 + col[2] * .11) / 255, light = lum > .5, k = light ? 1 : lum > .3 ? .3 / lum : 1; return light ? ['#e8e8e8', '#0d0d0d'] : [`rgb(${col.map(v => Math.round(v * k))})`, '#f4f4f4']; }
/* how thick it is, as a share of its height: a film case, a file, or a book */
const girth = b => b.sec === SCR ? .075 : b.src ? .035 : .1 + (b.id.length * 7 + b.t.length * 13) % 50 / 1000;
function spineOf(b, k) {
  const H = 1400, W = Math.max(44, Math.round(H * k)), c = document.createElement('canvas'), g = c.getContext('2d'), [bg, fg] = dress(b); c.width = W; c.height = H; g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.textBaseline = 'middle'; g.translate(W / 2, 0); g.rotate(Math.PI / 2);
  const fit = (t, wt, z, w) => { do g.font = `${wt} ${z}px ${FACE}`; while (g.measureText(t).width > w && (z -= 2) > 15); while (g.measureText(t).width > w && t.length > 4) t = t.replace(/.\u2026?$/, '\u2026'); return t; };
  const who = b.src ? '' : b.by.replace(/^(Dir\.|Created by|Ed\.)\s*/, ''), t = fit(b.t.length > 46 ? b.t.split(':')[0] : b.t, 900, W * .56, who ? 850 : 1250); g.fillText(t, 62, W * .02); if (who) { const a = fit(who, 600, W * .36, 390); g.textAlign = 'right'; g.fillText(a, H - 62, W * .02); }
  g.fillRect(30, -W / 2, 7, W); g.fillRect(H - 37, -W / 2, 7, W);
  const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 8; return x;
}
/* built inside a unit cube, then stretched to the title's own proportions */
function hand(slot) {
  const b = B[slot.i], k = girth(b), ratio = slot.w / slot.h, g = new T.Group(), [bg] = dress(b), film = b.sec === SCR, src = slot.mesh, q = slot.k * 4; g.matrixAutoUpdate = false; g.girth = k;
  const add = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1, ry = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.y = ry; m.renderOrder = 95; m.frustumCulled = false; g.add(m); return m; };
  const shell = lit3(null, bg);
  if (film) add(unit, lit3(null, '#161616'), 0, 0, 0, 1, 1, .998);
  else { const z = .007 / k, x = .008 / ratio, e = .014, ex = e / ratio, side = lit3(LEAF[0]), top = lit3(LEAF[1]);
    add(unit, shell, 0, 0, .5 - z / 2, 1, 1, z); add(unit, shell, 0, 0, -.5 + z / 2, 1, 1, z); add(unit, shell, -.5 + x / 2, 0, 0, x, 1, .999);
    add(unit, [side, side, top, top, side, side], (x - ex) / 2, 0, 0, 1 - x - ex, 1 - e * 2, 1 - z * 2); }
  g.front = add(plane, lit3(src.tex, bg, src.geometry.getAttribute('iuv').array.slice(q, q + 4)), 0, 0, .502);
  g.own = [spineOf(b, k), backOf(slot)]; add(plane, lit3(g.own[0]), -.502, 0, 0, 1, 1, 1, -Math.PI / 2); add(plane, lit3(g.own[1]), 0, 0, -.502, 1, 1, 1, Math.PI);
  scene.add(g); return g;
}
/* the book is drawn over the room, but its own sides still hide one another */
veil.onAfterRender = r => { r.state.buffers.depth.setMask(true); r.clearDepth(); };
/* the three titles that share the most, and the rarest, tags with this one */
const TAGN = {}; for (const b of B.slice(0, CATN)) for (const t of b.tg) TAGN[t] = (TAGN[t] || 0) + 1;
const kin = i => { const b = B[i], own = new Set(b.tg); return B.slice(0, CATN).map((o, j) => [j === i || o.t === b.t ? 0 : o.tg.reduce((n, t) => n + (own.has(t) ? 1 / Math.log2(1 + TAGN[t]) : 0), 0) + (o.ph ? 0 : .15), j]).filter(x => x[0] > .4).sort((a, b) => b[0] - a[0]).slice(0, 3).map(x => x[1]); };
/* Steven's review of a title: on his own copy, or on the library's copy of a book he has read */
const his = b => b.sc != null ? b : b.his || null;
/* the opening of his review, cut at the end of a sentence. Notes about edits and rounding are skipped. */
function opening(rv, max) { const P = rv.split(/\n+/).map(x => x.trim()).filter(x => x && !/^(EDIT|July \d|I had 4\.5|I.d give it|4\.5 (stars|rounded)|Headline)/i.test(x)), S = (P.join(' ').match(/[^.!?]+[.!?]+["\u201d')]*|[^.!?]+$/g) || []); let out = ''; for (const x of S) { if (out && (out + x).length > max) break; out += x; if (out.length > max) break; } out = out.trim(); return out.length > max * 1.5 ? out.slice(0, max).replace(/\s+\S*$/, '') + '\u2026' : out; }
/* the back of a book, drawn when it is picked up: summary, his words if he has read it, and what to shelve it beside */
function backOf(slot) {
  const b = B[slot.i], mine = his(b), line = mine?.rv ? opening(mine.rv, b.s ? 230 : 420) : '', W = 760, H = Math.round(W * slot.h / slot.w), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const [bg, fg] = dress(b), P = W * .085, T0 = W - P * 2; g.fillStyle = bg; g.fillRect(0, 0, W, H); g.textBaseline = 'top';
  const wrap = (t, w) => { const L = []; let cur = ''; for (const x of t.split(' ')) { const n = cur ? cur + ' ' + x : x; if (g.measureText(n).width <= w || !cur) cur = n; else { L.push(cur); cur = x; } } L.push(cur); return L; };
  const near3 = b.tg.length ? kin(slot.i) : [], tw = (T0 - 40) / 3, th = tw * 1.5, foot = P * 1.5 + (near3.length ? th + 62 : 0), room = H - P - foot;
  const lay = (s, ink) => { let y = P; const para = (t, wt, z, gap) => { g.font = `${wt} ${z * s}px "Inter Tight",Helvetica,Arial,sans-serif`; for (const l of wrap(t, T0)) { if (ink) g.fillText(l, P, y); y += z * s * (wt > 700 ? 1.06 : 1.36); } y += gap * s; };
    g.fillStyle = fg; para(b.t, 900, 58, 10); para([by(b), yr(b)].filter(Boolean).join(', '), 600, 29, 26); if (ink) { g.fillRect(P, y - 12 * s, T0, 4); } y += 14 * s; if (b.s) para(b.s, 500, line ? 38 : 44, 22); if (line) { para('\u201c' + line + '\u201d', 720, 35, 8); } if (mine) para(`Steven, ${mine.sc} out of 5`, 500, 28, 12); else if (b.note) para(b.note, 500, 29, 14); return y; };
  let s = 1.12; while (s > .4 && lay(s) > room) s -= .03; lay(s, true);
  if (near3.length) { const y = H - foot + 8; g.fillStyle = fg; g.font = '700 28px "Inter Tight",Helvetica,Arial,sans-serif'; g.fillText('Shelve it beside', P, y);
    near3.forEach((j, n) => { const o = B[j], q = j % PER, a = Math.floor(j / PER), z = Math.min(tw / o.w, th / o.h), w = o.w * z, h = o.h * z, paint = img => { if (!img) return; const f = img.width / SIZE; g.drawImage(img, q % ACOL * CW * f, Math.floor(q / ACOL) * CH * f, o.w * f, o.h * f, P + n * (tw + 20), y + 44 + th - h, w, h); }; paint(COVERS.image(a)); COVERS.full(a).then(x => { if (x && t.live !== false) { paint(x.image); t.needsUpdate = true; } }); }); }
  g.fillStyle = fg; g.font = '900 25px "Inter Tight",Helvetica,Arial,sans-serif'; g.fillText('Paranoid Reading', P, H - P * .95); g.textAlign = 'right'; g.font = '600 23px "Inter Tight",Helvetica,Arial,sans-serif'; g.fillText(b.sec.label, W - P, H - P * .92);
  t.needsUpdate = true; return t;
}
/* turning it. 'auto' spins by itself and lingers on each face, 'rest' settles on one, 'free' follows a throw of the hand */
const HM = new T.Matrix4(), SP = new T.Quaternion();
const spinLabel = () => { const b = $('book').querySelector('[data-a=spin]'); if (b) b.textContent = held?.mode === 'auto' ? 'Stop spinning' : 'Spin it'; };
function flip() { if (!held || held.back) return; held.aim = (Math.round((held.mode === 'rest' ? held.aim : held.ry) / Math.PI) + 1) * Math.PI; held.mode = 'rest'; held.age = 9; Sound.cue('flip'); spinLabel(); }
function spin() { if (!held || held.back) return; if (held.mode === 'auto') { held.aim = Math.round(held.ry / Math.PI) * Math.PI; held.mode = 'rest'; held.age = 9; } else held.mode = 'auto'; spinLabel(); }
function turnHand(dt) {
  held.age += dt; if (held.back) { held.ry = turn(0, held.ry) * (1 - Math.min(1, dt * 7)); held.rx *= 1 - Math.min(1, dt * 7); return; }
  if (held.mode === 'auto') { if (held.age < 1.5) held.ry = Math.PI * 2 * (1 - (1 - held.age / 1.5) ** 3); else { const c = Math.cos(held.ry), edge = 1 - c * c; held.ry += ((c > 0 ? .3 : .16) + edge * 1.5) * dt; } held.rx += (0 - held.rx) * Math.min(1, dt * 3); }
  else if (held.mode === 'rest') { const a = still ? 1 : Math.min(1, dt * 7); held.ry += (held.aim - held.ry) * a; held.rx += (0 - held.rx) * a; }
  else if (!drag) { const a = Math.exp(-dt * 1.9); held.ry += held.vy * dt; held.rx = Math.max(-1.3, Math.min(1.3, held.rx + held.vx * dt)); held.vy *= a; held.vx *= a; }
}
/* swap in the large cover once it arrives */
function sharpen(slot, m) { const b = B[slot.i], a = Math.floor(slot.i / PER); COVERS.pin(a); COVERS.full(a).then(t => { if (t && handMesh === m && !m.bigTex) { m.front.material.uniforms.map.value = t; m.front.material.uniforms.on.value = 1; } }); if (!b.big) return; const [sheet, q, w, h] = b.big; new T.TextureLoader().load(`large-${sheet}.webp`, t => { if (handMesh !== m) { t.dispose(); return; } t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; m.bigTex = t; const u = m.front.material.uniforms; u.rect.value.set((q % 5 * 400 + 1) / 2000, 1 - (Math.floor(q / 5) * 600 + h - 1) / 2400, (w - 2) / 2000, (h - 2) / 2400); u.map.value = t; u.on.value = 1; }); }
function dropHand() { if (!handMesh) return; handMesh.bigTex?.dispose(); for (const t of handMesh.own) { t.live = false; t.dispose(); } COVERS.pin(-1); for (const m of handMesh.children) for (const x of [m.material].flat()) x.dispose(); scene.remove(handMesh); handMesh = null; }
let told = false;
function take(slot, quiet) {
  if (held) { place(held.slot); dropHand(); }
  path = path && quiet ? path : null; shut(); held = { slot, t: held ? .35 : 0, back: false, ry: 0, rx: 0, vy: 0, vx: 0, aim: 0, age: 0, mode: still ? 'rest' : 'auto' }; handMesh = hand(slot); sharpen(slot, handMesh); place(slot, true); card(slot.i); hover(null); unlock(); Sound.cue('page'); if (!told) { told = true; tell('Drag to spin it any way you like. Click it to turn it over and hold it still.'); }
  try { history.replaceState(null, '', '#' + B[slot.i].id); } catch (e) {}
}
function putBack() { if (!held || held.back) return; held.back = true; Sound.cue('shelve'); canvas.classList.remove('book'); $('book').hidden = true; handBack(); canvas.focus({ preventScroll: true }); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
function moveHand(dt) {
  if (!held) { veil.visible = false; return; }
  held.t = Math.max(0, Math.min(1, held.t + (held.back ? -1 : 1) * dt / (still ? .01 : .5)));
  const e = 1 - (1 - held.t) ** 3, s = held.slot, W = innerWidth, H = innerHeight, wide = W > 760, pw = wide ? Math.min(420, W) : 0, d = .85, vh = 2 * d * Math.tan(cam.fov * Math.PI / 360), vw = vh * W / H;
  veil.visible = true; veil.material.opacity = e * .72;
  A.p.set(-pw / W * vw / 2, wide ? vh * .045 : vh * .24, -d).applyMatrix4(cam.matrixWorld);
  turnHand(dt); const lean = drag ? 0 : .12; Zq.setFromEuler(E.set(-mouse.y * lean, mouse.x * lean, 0)); A.q.copy(cam.quaternion).multiply(Zq); SP.setFromEuler(E.set(held.rx, held.ry, 0, 'XYZ'));
  const h = Math.min(vh * (wide ? .6 : .36), (vw * (W - pw) / W) * .8 * s.h / s.w), r = s.w / s.h; A.s.set(h * r, h, h * handMesh.girth);
  hq.setFromEuler(E.set(0, s.ry, s.rz || 0));
  handMesh.matrix.compose(hp.set(s.x, s.y, s.z).lerp(A.p, e), hq.slerp(A.q, e).multiply(SP), hs.set(s.w, s.h, s.d).lerp(A.s, e)); handMesh.matrixWorldNeedsUpdate = true;
  if (held.back && !held.t) { place(s); dropHand(); held = null; veil.visible = false; }
}
function visit(i, grab) { const s = F.order.find(s => s.i === i) || slotOf[i], f = facing(s), go = () => walkTo(f.x, f.z, f.yaw, f.pitch, () => grab ? take(s) : 0); if (held && !held.back) { place(held.slot); dropHand(); held = null; $('book').hidden = true; } shut(); hover(null); if (!F.den && !FLOORS[s.floor].den && Math.abs(s.floor - F.no) > 1) jump(s.floor); if (FLOORS[s.floor].den) travel(s.floor, go, true); else climb(s.floor, go); }

/* ---------- panels ---------- */
let pile = []; try { pile = JSON.parse(localStorage.getItem('pr-walk-pile')) || []; } catch (e) {}
pile = pile.filter(id => B.some(b => b.id === id));
const save = () => { try { localStorage.setItem('pr-walk-pile', JSON.stringify(pile)); } catch (e) {} $('bPile').firstChild.textContent = pile.length; $('bPile').setAttribute('aria-label', `My pile, ${pile.length}`); }; save();
const by = b => b.by.replace(/^Dir\.\s*/, 'Directed by ') + (b.ap ? `${b.by ? ' ' : ''}(${b.y || 'n.d.'})` : ''), yr = b => b.y ? (b.y < 0 ? -b.y + ' BCE' : b.y) : '';
function shut() { handBack(); $('film').onclick = null; $('dir').hidden = $('pile').hidden = $('film').hidden = $('menu').hidden = $('find').hidden = true; }
function card(i) {
  const b = B[i], q = encodeURIComponent(b.t.split(':')[0] + ' ' + b.by.replace(/^(Dir\.|Created by)\s*/, '')), film = b.sec === SCR, el = $('book');
  const own = b.sc != null, mine = his(b), day = d => new Date(d + 'T12:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const subs = mine?.sub ? ['Enjoyment', 'Quality', 'Characters', 'Plot'].map((n, k) => mine.sub[k] != null ? `${n} ${mine.sub[k]}` : '').filter(Boolean).join(', ') : '';
  el.innerHTML = `<button class="btn x" data-a="back">Put it back</button><h2>${esc(b.t)}</h2><p class="by">${esc(by(b))}</p>${b.ap ? `<p class="acad"><b>Academic paper</b>${b.pub ? ` ${esc(b.pub)}` : ''}</p>` : ''}<p class="mut">${esc([b.ap ? '' : yr(b), b.grade, b.k, own || b.src ? '' : b.topic].filter(Boolean).join(', '))}${own && b.d ? `<br>Steven finished it ${day(b.d)}` : ''}</p>${b.s ? `<p>${esc(b.s)}</p>` : ''}${b.src && b.note && b.note !== b.s ? `<p class="mut">${esc(b.note)}</p>` : ''}`
    + (mine ? `<section class="rv"><h3>Steven\u2019s review<span>${mine.sc} out of 5</span></h3>${mine.rv ? mine.rv.split(/\n+/).filter(x => x.trim()).map(x => `<p>${esc(x)}</p>`).join('') : '<p>Scored, with no written review.</p>'}${subs ? `<p class="mut">${subs}</p>` : ''}</section>` : '')
    + (b.pl ? `<p class="mut" style="margin:0 0 6px">On these reading lists. Choose one to enter its room.</p><ul class="tags on">${b.pl.map(p => { const k = DENS.findIndex(d => d.label === p); return k < 0 ? `<li>${esc(p)}</li>` : `<li><button data-den="${TOP + 1 + k}">${esc(p)}</button></li>`; }).join('')}</ul>` : '')
    + (b.tg.length ? `<ul class="tags">${b.tg.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : '')
    + `<div class="acts"><button class="btn wide" data-a="flip">Turn it over</button><button class="btn wide" data-a="spin"></button><button class="btn red wide" data-a="pile"></button><button class="btn red wide" data-a="pin"></button><button class="btn wide" data-a="link">Copy a link to this</button>${own ? (b.cat ? `<a class="btn wide" target="_blank" rel="noopener" href="${SITE}/${b.cat[1]}/#id=${encodeURIComponent(b.cat[0])}">Open the full entry</a>` : '') : b.src ? (b.id.startsWith('gd-') ? `<a class="btn wide" target="_blank" rel="noopener" href="${SITE}/dossiers/gladio/">Open the Gladio dossier</a>` : `<a class="btn wide" target="_blank" rel="noopener" href="${SITE}/articles/#id=${encodeURIComponent(b.id)}">Open the full entry</a>`) : `<a class="btn wide" target="_blank" rel="noopener" href="${SITE}/${b.sec.path}/#id=${encodeURIComponent(b.id)}">Open the full entry</a>`}`
    + (b.src ? `${b.url || b.doi ? `<a class="btn wide" target="_blank" rel="noopener" href="${esc(/^https?:/.test(b.url || '') ? b.url : 'https://doi.org/' + b.doi)}">Open the source</a>` : ''}<a class="btn wide" target="_blank" rel="noopener" href="https://scholar.google.com/scholar?q=${encodeURIComponent(b.t)}">Find it on Google Scholar</a>` : film ? `<a class="btn" target="_blank" rel="noopener" href="https://www.justwatch.com/us/search?q=${encodeURIComponent(b.t)}">Where to watch</a><a class="btn" target="_blank" rel="noopener" href="https://letterboxd.com/search/${encodeURIComponent(b.t)}/">Letterboxd</a>`
      : `<a class="btn" target="_blank" rel="noopener" href="https://search.worldcat.org/search?q=${q}">Find in a library</a><a class="btn" target="_blank" rel="noopener" href="https://openlibrary.org/search?q=${q}">Open Library</a>`)
    + `<button class="btn" data-a="prev">Previous on shelf</button><button class="btn" data-a="next">Next on shelf</button></div>` + (b.ap ? cites(b) : '');
  const pb = el.querySelector('[data-a=pile]'), label = () => { pb.textContent = pile.includes(b.id) ? 'Remove from my pile' : 'Add to my pile'; el.querySelector('[data-a=pin]').textContent = SB.has(b.id) ? 'Take it off my string board' : 'Pin to my string board'; }; label(); spinLabel();
  el.onclick = e => { const a = e.target.dataset?.a; if (e.target.dataset?.den) { canvas.focus(); travel(+e.target.dataset.den); return; } if (a === 'back') putBack(); if (a === 'pin') { SB.pin(b.id); label(); } if (a === 'chicago' || a === 'apa') { const c = PRCite({ ...b, src: b.from }); PRCite.copy(c[a + 'HTML'], c[a]).then(ok => { e.target.textContent = ok ? 'Copied' : 'Select the text and copy it'; setTimeout(() => { if (e.target.isConnected) e.target.textContent = 'Copy'; }, 2200); }); } if (a === 'flip') flip(); if (a === 'spin') spin(); if (a === 'link') X.copy('https://paranoidreading.com/walk/#' + encodeURIComponent(b.id), 'this title'); if (a === 'pile') { pile = pile.includes(b.id) ? pile.filter(x => x !== b.id) : [...pile, b.id]; save(); label(); if (pile.includes(b.id)) mood('grin'); } if (a === 'prev') along(-1); if (a === 'next') along(1); };
  el.hidden = false; el.scrollTop = 0; el.querySelector('.x').focus({ preventScroll: true });
}
const cites = b => { const c = PRCite({ ...b, src: b.from }); return `<section class="rv"><h3>Cite this paper</h3>${[['Chicago', 'chicago'], ['APA', 'apa']].map(([n, k]) => `<h4>${n}<button class="btn" data-a="${k}" aria-label="Copy the ${n} reference">Copy</button></h4><p class="ref">${c[k + 'HTML']}</p>`).join('')}<p class="mut">${c.thin ? 'Some details of this paper are not on file, so check the reference against the source.' : 'Made from the catalogue. Check it against the source before you hand it in.'}</p></section>`; };
/* a painting */
/* an exhibit: what it is, and up to four titles on the shelves about it */
function exhibit(v) { shut(); const el = $('film'), on = v.ids ? v.ids.map(id => B.findIndex(b => b.id === id)).filter(i => i >= 0).map(i => [B[i], i]) : B.slice(0, CATN).map((b, i) => [b, i]).filter(([b]) => v.q.test([b.t, b.s, ...b.tg].join(' '))).slice(0, 4);
  el.innerHTML = `<button class="btn x">Close</button><h2>${esc(v.t)}</h2><p class="mut">${esc(v.d)}</p><p>${esc(v.note)}</p>${v.link ? `<div class="acts"><a class="btn red wide" target="_blank" rel="noopener" href="${v.link[1]}">${esc(v.link[0])}</a></div>` : ''}${on.length ? `<p class="by" style="margin:20px 0 4px">${v.ids ? 'The reading' : 'On the shelves'}</p><ul class="pile">${on.map(([b, i]) => `<li><button class="go" data-i="${i}">${esc(b.t)}<small>${esc(by(b))}</small></button></li>`).join('')}</ul>` : ''}`;
  el.querySelector('.x').onclick = () => { shut(); canvas.focus(); relock(); }; for (const b of el.querySelectorAll('.go')) b.onclick = () => { canvas.focus(); visit(+b.dataset.i, true); }; el.hidden = false; el.scrollTop = 0; unlock(); el.querySelector('.x').focus({ preventScroll: true }); Sound.cue('page'); }
/* things that do something when clicked get a few tools */
/* light the sources of one video and dim the rest of the room; light(null) puts it back */
const light = L => { const on = L && new Set(L), M = new Set(); for (const s of F.slots) { const g = s.mesh.geometry.getAttribute('glow'); g.array[s.k] = !on ? 1 : on.has(s.i) ? 1.55 : .2; M.add(g); } for (const g of M) g.needsUpdate = true; };
const DO = { go: t => { const n = FLOORS.findIndex(f => f.title === t); if (n >= 0) { shut(); canvas.focus(); travel(n); } }, light, book: i => B[i], esc, tell: shout, Sound, visit: i => { shut(); canvas.focus(); if (i >= 0) visit(i, true); }, find: id => B.findIndex(b => b.id === id), any: () => F.order[Math.random() * F.order.length | 0].i, panel: (h, f) => X.panel(h, f), close() { shut(); canvas.focus(); relock(); }, seen: () => ({ pile: pile.length, texts: TEXTS.filter(x => read.includes(x.t)).length, all: TEXTS.length, club: !!keep('club'), solved: !!keep('solved') }) };
addEventListener('pr-train', () => { if (F.den?.look === 'boxcar') Sound.cue('train'); });
function video(v) { if (v.act) { v.act(DO); return; } if (v.note) { exhibit(v); return; } shut(); const el = $('film'), u = 'https://www.youtube.com/watch?v=' + v.id; el.innerHTML = `<button class="btn x">Close</button><h2>${esc(v.t)}</h2><p class="mut">${esc([v.len, v.d ? new Date(v.d + 'T12:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : ''].filter(Boolean).join(', '))}</p><div class="acts"><a class="btn red wide" target="_blank" rel="noopener" href="${u}">Watch on YouTube</a><a class="btn wide" target="_blank" rel="noopener" href="https://www.youtube.com/@ParanoidReading?sub_confirmation=1">Subscribe to Paranoid Reading</a></div>`; el.querySelector('.x').onclick = () => { shut(); canvas.focus(); relock(); }; el.hidden = false; unlock(); el.querySelector('a').focus({ preventScroll: true }); Sound.cue('page'); }
/* something on show: what it is, and what to read about it */
/* the librarian: three questions, then a title */
const offered = new Set();
function ask(step = 0, a = {}, line = hello()) {
  shut(); const el = $('film'), Q = QUESTIONS[step]; el.hidden = false; el.scrollTop = 0; unlock(); mood(step ? 'idle' : 'grin', 900);
  const open = (words, rest) => { el.innerHTML = `<button class="btn x">Leave</button><h2>The librarian</h2><p class="talk">${esc(words)}</p>${rest}`; };
  if (Q) { const L = a.kind === 'Film and TV' && Q.key === 'trust' ? Q.answers.slice(1) : Q.answers; open(line, `${Q.ask ? `<p class="talk">${esc(Q.ask)}</p>` : ''}<div class="acts">${L.map((x, i) => `<button class="btn wide" data-n="${i}">${esc(x[0])}</button>`).join('')}</div>`);
    el.onclick = k => { const b = k.target.closest('button'); if (!b) return; if (b.dataset.n == null) { shut(); canvas.focus(); relock(); return; } const n = +b.dataset.n; Sound.cue('page'); ask(step + 1, { ...a, [Q.key]: L[n][1] }, step + 1 < QUESTIONS.length ? step ? reply(Q.key, n) : ['A story. Safer that way.', 'The truth. Ambitious.', 'Somebody is always watching something.', 'I like you already.'][n] : reply('trust', n)); }; el.querySelector('[data-n]').focus({ preventScroll: true }); return; }
  let i = choose(B.slice(0, CATN), his, a, offered); if (i < 0) { offered.clear(); i = choose(B.slice(0, CATN), his, a, offered); } offered.add(i); const b = B[i], m = his(b), k = (b.pl || []).length, why = [m ? `Steven gave it ${m.sc} out of 5.` : '', k ? `It is on ${k === 1 ? `the ${b.pl[0]} list` : `${k} of the podcast lists`}.` : m ? '' : 'Nobody has vouched for it. That is the point.'].filter(Boolean).join(' ');
  open(a.more ? again() : `${line} ${found()}`.trim(), `<section class="rv"><h2>${esc(b.t)}</h2><p class="by">${esc([by(b), yr(b)].filter(Boolean).join(', '))}</p><p>${esc(b.s)}</p><p class="mut">${esc(why)}</p></section><div class="acts"><button class="btn red wide" data-go="1">Take me to it</button><button class="btn" data-more="1">Not that one</button><button class="btn" data-over="1">Start over</button></div>`);
  el.onclick = k => { const d = k.target.closest('button')?.dataset; if (!d) return; if (d.more) ask(step, { ...a, more: 1 }, ''); else if (d.over) ask(); else { shut(); canvas.focus(); if (d.go) { mood('grin'); visit(i, true); } else relock(); } }; el.querySelector('[data-go]').focus({ preventScroll: true }); Sound.cue('page');
}
/* one text from the Marxist shelf, and the television beside it */
let read = []; try { read = JSON.parse(localStorage.getItem('pr-walk-texts')) || []; } catch (e) {}
function text(i) { shut(); const el = $('film'), w = TEXTS[i], host = new URL(w.url).hostname.replace('www.', ''), got = read.includes(w.t), n = TEXTS.filter(x => read.includes(x.t)).length;
  el.innerHTML = `<button class="btn x">Close</button><p class="mut" style="margin:0 60px 6px 0">The Marxist shelf</p><h2>${esc(w.t)}</h2><p class="by">${esc(w.who)}, ${esc(w.year)}</p><p>${esc(w.note)}</p><div class="acts"><a class="btn red wide" target="_blank" rel="noopener" href="${w.url}">Read it free at ${host}</a><button class="btn wide" data-done="1" aria-pressed="${got}">${got ? 'Read. Undo' : 'Mark as read'}</button></div><p class="mut">${n} of ${TEXTS.length} read. Saved in this browser only.</p><section class="rv"><h3>On the shelf</h3><ul class="pile">${TEXTS.map((x, k) => `<li><button class="go" data-text="${k}"${k === i ? ' aria-current="true"' : ''}>${esc(x.t)}<small>${esc(x.who)}, ${esc(x.year)}${read.includes(x.t) ? ', read' : ''}</small></button></li>`).join('')}</ul></section>`;
  el.onclick = k => { const b = k.target.closest('button'); if (!b) return; if (b.dataset.text) { Sound.cue('flip'); text(+b.dataset.text); } else if (b.dataset.done) { read = got ? read.filter(x => x !== w.t) : [...read, w.t]; try { localStorage.setItem('pr-walk-texts', JSON.stringify(read)); } catch (e) {} if (!got) mood('grin'); text(i); } else { shut(); canvas.focus(); relock(); } }; el.hidden = false; el.scrollTop = 0; unlock(); el.querySelector('.x').focus({ preventScroll: true }); }
function parenti() { shut(); const el = $('film'), p = PARENTI, L = B.slice(0, CATN).map((b, i) => [i, b]).filter(([, b]) => /parenti/i.test(by(b)));
  el.innerHTML = `<button class="btn x">Close</button><h2>${esc(p.t)}</h2><p class="by">${esc(p.by)}</p><p><b>${esc(p.talk)}</b></p><p>${esc(p.note)}</p><div class="acts"><a class="btn red wide" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${p.id}">Watch on YouTube</a></div>${L.length ? `<section class="rv"><h3>His books in the library</h3><ul class="pile">${L.map(([i, b]) => `<li><button class="go" data-i="${i}">${esc(b.t)}<small>${esc(by(b))}</small></button></li>`).join('')}</ul></section>` : ''}`;
  el.onclick = k => { const b = k.target.closest('button'); if (!b) return; shut(); canvas.focus(); if (b.dataset.i) visit(+b.dataset.i, true); else relock(); }; el.hidden = false; el.scrollTop = 0; unlock(); el.querySelector('.x').focus({ preventScroll: true }); Sound.cue('page'); mood('grin', 2000); }
function onShow(e) { if (e.sb) { SB.show(); return; } if (X.show(e)) return; if (e.ask) { ask(); return; } if (e.tv) { parenti(); return; } if (e.text != null && e.kind === 'text') { Sound.cue('page'); mood('read', 2000); text(e.text); return; } shut(); const el = $('film'), L = B.slice(0, CATN).map((b, i) => [(`${b.t} ${b.s} ${b.tg.join(' ')}`.toLowerCase().match(new RegExp(e.find.source, 'gi')) || []).length + (b.ph ? 0 : .5), i, b]).filter(x => x[0] >= 1).sort((a, b) => b[0] - a[0]).slice(0, 5);
  el.innerHTML = `<button class="btn x">Close</button><h2>${esc(e.head)}</h2><p class="by">${esc(e.date)}</p><p>${esc(e.text)}</p>${e.more ? `<p>${esc(e.more)}</p>` : ''}${e.link ? `<div class="acts"><a class="btn red wide" target="_blank" rel="noopener" href="${e.link[0]}">${esc(e.link[1])}</a></div>` : ''}${L.length ? `<section class="rv"><h3>Read about it</h3><ul class="pile">${L.map(([, i, b]) => `<li><button class="go" data-i="${i}">${esc(b.t)}<small>${esc(by(b))}</small></button></li>`).join('')}</ul></section>` : ''}`;
  el.onclick = k => { const b = k.target.closest('button'); if (!b) return; shut(); canvas.focus(); if (b.dataset.i) visit(+b.dataset.i, true); else relock(); }; el.hidden = false; el.scrollTop = 0; unlock(); el.querySelector('.x').focus({ preventScroll: true }); Sound.cue('page'); mood('read', 2500); }
function along(d) { if (!held || held.back) return; const O = F.order; let k = O.indexOf(held.slot); if (k < 0) k = O.findIndex(s => s.i === held.slot.i); const s = O[(k + d + O.length) % O.length], f = facing(s); walkTo(f.x, f.z, f.yaw, f.pitch); take(s, true); }
function directory() {
  const num = (s, p) => lit ? B.filter(b => b.sec === s && b.topic === p.name && isLit(b)).length + ' lit' : s.topics.find(t => t[0] === p.name)[1];
  $('dir').innerHTML = `<button class="btn x">Close</button><h2>Directory</h2><p class="mut">Pick a shelf and you will be walked there.${lit ? ` Lit counts are for ${lit === '*' ? 'books Steven has reviewed' : esc(lit)}.` : ''}</p>` + [...DB.sections, ...DB.floors].map((s, n) => `${n === 3 ? `<h3>Rooms</h3><ul>${DENS.map((d, k) => d.kind ? `<li><button data-den="${TOP + 1 + k}">${esc(d.label)}<span>${d.n}</span></button></li>` : '').join('')}</ul><h3>List rooms</h3><ul>${DENS.map((d, k) => d.kind ? '' : `<li><button data-den="${TOP + 1 + k}">${esc(d.label)}<span>${d.n}</span></button></li>`).join('')}</ul>` : ''}<h3>${n < 3 ? esc(s.label) : `Floor ${n - 2}: ${s.label}`}</h3><ul>${places.map((p, i) => p.sec === s ? `<li><button data-i="${i}">${esc(p.name)}<span>${num(s, p)}</span></button></li>` : '').join('')}</ul>`).join('');
}
$('dir').onclick = e => { const b = e.target.closest('button'); if (!b) return; shut(); if (b.dataset.den) travel(+b.dataset.den); if (b.dataset.i) { const p = places[b.dataset.i]; if (!F.den && Math.abs(p.floor - F.no) > 1) jump(p.floor); climb(p.floor, () => walkTo(p.x, p.z, p.yaw, -.12)); } canvas.focus(); };
function showPile() {
  $('pile').innerHTML = `<button class="btn x" data-c>Close</button><h2>My pile</h2>` + (pile.length ? `<p class="mut">Saved in this browser only.</p><ul class="pile">${pile.map(id => { const b = B.find(b => b.id === id); return `<li><button class="go" data-go="${esc(id)}">${esc(b.t)}<small>${esc(by(b))}</small></button><button class="btn" data-rm="${esc(id)}" aria-label="Remove ${esc(b.t)}">Remove</button></li>`; }).join('')}</ul><div class="acts"><button class="btn red wide" data-copy>Copy as a list</button></div>` : `<p>Nothing yet. Take a book off the shelf and choose Add to my pile.</p>`);
}
$('pile').onclick = async e => { const d = e.target.closest('button')?.dataset; if (!d) return; if ('c' in d) { shut(); canvas.focus(); } if (d.go) visit(B.findIndex(b => b.id === d.go), true); if (d.rm) { pile = pile.filter(x => x !== d.rm); save(); showPile(); }
  if ('copy' in d) { const t = pile.map(id => { const b = B.find(b => b.id === id); return `${b.t}, ${by(b)}${yr(b) && !b.ap ? ` (${yr(b)})` : ''}`; }).join('\n'); try { await navigator.clipboard.writeText(t); e.target.textContent = 'Copied'; } catch (x) { e.target.textContent = 'Copy was blocked by the browser'; } } };
const toggle = id => { const was = $(id).hidden; if (held) putBack(); shut(); if (id === 'pile') showPile(); if (id === 'dir') directory(); $(id).hidden = !was; if (was) $(id).querySelector('button').focus(); };
$('bDir').onclick = () => toggle('dir'); $('bPile').onclick = () => toggle('pile'); $('bMenu').onclick = () => toggle('menu'); $('bAsk').onclick = () => ask(); $('bWeek').onclick = () => text(0); $('bClub').onclick = () => { shut(); canvas.focus(); X.club(); }; $('menu').querySelector('.x').onclick = () => { shut(); canvas.focus(); };
const seek = () => { if (held) putBack(); shut(); $('find').hidden = false; $('hits').hidden = true; $('q').value = ''; $('q').focus(); }; $('bFind').onclick = seek;

/* light up a list */
const lists = {}; for (const b of B) for (const p of b.pl || []) lists[p] = (lists[p] || 0) + 1;
const isLit = b => lit === '*' ? !!his(b)?.rv : !!b.pl?.includes(lit);
lists['*'] = B.slice(0, CATN).filter(b => his(b)?.rv).length;
$('list').insertAdjacentHTML('beforeend', `<option value="*">Reviewed by Steven (${lists['*']})</option>` + Object.keys(lists).filter(l => l !== '*').sort().map(l => `<option value="${esc(l)}">${esc(l)} (${lists[l]})</option>`).join(''));
$('list').onchange = e => { shut(); lit = e.target.value; for (const s of slots) s.mesh.geometry.getAttribute('glow').array[s.k] = !lit || isLit(B[s.i]) ? 1 : .07; for (const m of atlases) m.geometry.getAttribute('glow').needsUpdate = true; tell(lit ? `${lists[lit]} titles lit ${lit === '*' ? 'that Steven has reviewed' : 'for ' + lit}. Open the Directory to see which shelves they are on.` : 'All the shelves are lit again'); canvas.focus(); };

/* search */
const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), hay = B.map(b => fold(b.t + ' ' + b.by));
let hits = [], sel = 0;
$('q').oninput = () => { const w = fold($('q').value).split(/\s+/).filter(Boolean); sel = 0; if (!w.length) { $('hits').hidden = true; return; }
  hits = hay.map((h, i) => i).filter(i => w.every(x => hay[i].includes(x))).sort((a, b) => hay[b].startsWith(w[0]) - hay[a].startsWith(w[0])).slice(0, 12); draw(); };
const draw = () => { $('hits').hidden = false; $('hits').innerHTML = hits.length ? hits.map((i, n) => `<button data-i="${i}" class="${n === sel ? 'on' : ''}">${esc(B[i].t)}<small>${esc(by(B[i]))}${i >= CATN ? i < CATN + DB.floors.reduce((a, f) => a + f.n, 0) ? `, read in ${B[i].sec.label}` : `, ${esc(B[i].sec.label)}` : ''}</small></button>`).join('') : '<p>Nothing on the shelves by that name.</p>'; };
const pick = i => { $('find').hidden = $('hits').hidden = true; $('q').value = ''; $('q').blur(); canvas.focus(); visit(i, true); };
$('q').onkeydown = e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!hits.length) return; sel = (sel + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % hits.length; draw(); } if (e.key === 'Enter' && hits[sel] != null && $('q').value) pick(hits[sel]); if (e.key === 'Escape') { shut(); canvas.focus(); } };
$('hits').onclick = e => { const b = e.target.closest('button'); if (b) pick(+b.dataset.i); };

/* ---------- pointer and keys ---------- */
const ray = new T.Raycaster(), ndc = new T.Vector2(), ground = new T.Plane(new T.Vector3(0, 1, 0), 0);
function aim(x, y) { ndc.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); ray.setFromCamera(ndc, cam); ray.far = 30; const hit = ray.intersectObjects([...F.meshes, F.walls], false)[0]; return hit && hit.object !== F.walls ? { slot: hit.object.userData.slots[hit.instanceId], d: hit.distance } : hit ? { wall: 1, d: hit.distance } : null; }
/* is the pointer on the book in the hand? */
function onBook(x, y) { if (!handMesh) return false; ndc.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); ray.setFromCamera(ndc, cam); return ray.intersectObject(handMesh, true).length > 0; }
/* the door under the pointer, if nothing is in front of it */
const dp = new T.Plane(), dn = new T.Vector3(), dv = new T.Vector3();
function doorAt(x, y, limit = 1e9) { ndc.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); ray.setFromCamera(ndc, cam); for (const d of F.doors) { dp.setFromNormalAndCoplanarPoint(dn.set(d.nx, 0, d.nz), dv.set(d.x + d.nx * .1, 0, d.z + d.nz * .1)); const p = ray.ray.intersectPlane(dp, dv); if (p && p.y > 0 && p.y < 2.9 && Math.hypot(p.x - d.x, p.z - d.z) < .85 && p.distanceTo(cam.position) < limit) return d; } return null; }
/* the painting under the pointer */
function artAt(x, y, limit = 1e9) { const A = F.show.length ? F.show : F.art; if (!A.length) return null; ndc.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); ray.setFromCamera(ndc, cam); let best = null, bd = Math.min(limit + .4, F.show.length ? 9 : 22); for (const p of A) { if (ray.ray.direction.x * p.nx + ray.ray.direction.z * p.nz > 0) continue; dp.setFromNormalAndCoplanarPoint(dn.set(p.nx, 0, p.nz), dv.set(p.x, 0, p.z)); const q = ray.ray.intersectPlane(dp, dv); if (!q) continue; const d = q.distanceTo(cam.position); if (d < bd && Math.abs(q.y - p.y) < p.h / 2 + (p.kind === 'text' ? .01 : .12) && Math.hypot(q.x - p.x, q.z - p.z) < p.w / 2 + (p.kind === 'text' ? .01 : .12)) { best = p; bd = d; } } return best; }
/* a near miss still counts */
function reach(x, y) { const a = aim(x, y); if (a?.slot || a && a.d < 1) return a; for (const [i, j] of [[18, 0], [-18, 0], [0, 18], [0, -18]]) { const b = aim(x + i, y + j); if (b?.slot && b.d < 4 && (!a || b.d < a.d + .3)) return b; } aim(x, y); return a; }
let hot = null;
function hover(s) { if (s === hot) return; hot = s; for (const m of atlases) m.material.uniforms.hot.value = s ? s.id : -1; canvas.classList.toggle('book', !!s); say(); }
function tell(t) { near = t; say(); clearTimeout(note); note = setTimeout(() => { near = ''; say(); }, 7000); }
let loud = '', hushAt = 0; function shout(t) { loud = t; say(); clearTimeout(hushAt); hushAt = setTimeout(() => { loud = ''; say(); }, 3600); }      // an answer to a click, shown over the name of the thing
function say() { if (loud) { $('say').textContent = loud; return; } const b = hot && B[hot.i]; $('say').textContent = b ? `${b.t}, ${by(b)}` : gate ? gate === 'key' ? 'A key' : gate.v ? gate.v.t : gate.head ? gate.head : gate.to ? FLOORS[gate.to].den.kind === 'secret' ? X.solved ? 'Enter the Restricted Section' : 'Restricted. Nobody gets in.' : FLOORS[gate.to].den.locked ? hasKey ? 'Unlock the door' : 'No such department. It is locked.' : /room|gallery|picks|video|キャフェー/i.test(FLOORS[gate.to].title) ? `Enter ${FLOORS[gate.to].title}` : `Enter the ${FLOORS[gate.to].title} room` : 'Back to the library' : near; }
let gate = null, note = 0, near = '', drag = null, last = null, lastAim = 0;
/* browsers refuse to capture a pointer that is already locked to the page, which is fine: every event comes here anyway */
const grab = (el, e) => { try { el.setPointerCapture(e.pointerId); } catch (x) {} };
canvas.onpointerdown = e => { grab(canvas, e); drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, far: false }; canvas.focus({ preventScroll: true }); $('find').hidden = true; };
canvas.onpointermove = e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = 1 - e.clientY / innerHeight * 2; last = e.pointerType === 'mouse' ? [e.clientX, e.clientY] : null;
  if (held) { canvas.classList.toggle('book', onBook(e.clientX, e.clientY)); if (!drag || held.back) return; if (!drag.far && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 5) { drag.far = true; held.mode = 'free'; held.age = 9; canvas.classList.add('drag'); spinLabel(); }
    if (drag.far) { const now = performance.now(), gap = Math.max(8, now - (drag.at || now - 16)) / 1000, dx = (e.clientX - drag.x) * .011, dy = (e.clientY - drag.y) * .011; held.ry += dx; held.rx = Math.max(-1.3, Math.min(1.3, held.rx + dy)); held.vy += (Math.max(-14, Math.min(14, dx / gap)) - held.vy) * .5; held.vx += (Math.max(-6, Math.min(6, dy / gap)) - held.vx) * .5; drag.at = now; } drag.x = e.clientX; drag.y = e.clientY; return; }
  if (!drag || held || !open || mode === 'lock') return; if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > (mode === 'edge' ? 30 : 5) && !drag.far) { drag.far = true; drag.x = e.clientX; drag.y = e.clientY; canvas.classList.add('drag'); path = null; hover(null); }
  if (drag.far) { me.yaw += (e.clientX - drag.x) * .0034; me.pitch = Math.max(-1.1, Math.min(1, me.pitch + (e.clientY - drag.y) * .0034)); drag.x = e.clientX; drag.y = e.clientY; } };
canvas.onpointerup = e => { const d = drag; drag = null; canvas.classList.remove('drag'); if (held && d?.far && performance.now() - d.at > 90) held.vy = held.vx = 0; if (!d || d.far || !open) return; if (held) { if (held.age < .35) return; if (onBook(e.clientX, e.clientY)) flip(); else putBack(); return; } shut();
  const [x0, y0] = mode === 'lock' ? [innerWidth / 2, innerHeight / 2] : [e.clientX, e.clientY], a = reach(x0, y0), dr = doorAt(x0, y0, a?.d); if (onKey()) { if (cam.position.distanceTo(KEY) < 3) takeKey(); else walkTo(KEY.x + 1.5, KEY.z, Math.PI / 2, -.2); return; } const pic = artAt(x0, y0, a?.d); if (pic) { const d = pic.v && !pic.v.note ? 2.1 : 1.45, x = pic.x + pic.nx * d, z = pic.z + pic.nz * d, go = () => pic.v ? video(pic.v) : onShow(pic); if (Math.hypot(me.x - x, me.z - z) < 2.6) go(); else walkTo(x, z, pic.ry, (pic.y - 1.6 - level(F.hall, x, z)) * .3, go); return; } if (dr) { const go = () => travel(dr.to), x = dr.x + dr.nx * .85, z = dr.z + dr.nz * .85; if (Math.hypot(me.x - x, me.z - z) < 2.2) go(); else walkTo(x, z, Math.atan2(dr.nx, dr.nz), 0, go); return; }
  ray.setFromCamera(ndc, cam); if (a?.slot) { if (a.d < 7) take(a.slot); else { const f = facing(a.slot, 1.6); walkTo(f.x, f.z, f.yaw, f.pitch); } return; }
  let p = ray.ray.intersectPlane(ground, V); const up = p && !a?.slot ? level(F.hall, p.x, p.z) : 0; if (up) { ground.constant = -up; p = ray.ray.intersectPlane(ground, V); ground.constant = 0; } if (p && !a && p.z > SOUTH - .2 && Math.abs(p.x) < ST.w && !onStairs()) { if (p.x > 0 ? F.up : F.down) climb(F.no + (p.x > 0 ? 1 : -1)); return; } if (p && (!a || a.d > p.distanceTo(cam.position)) && clear(p.x, p.z)) walkTo(p.x, p.z); };
/* mouse steering. The pointer is captured where the browser allows it; where it does not, moving toward an edge turns you. */
let mode = '', resume = false;
function steer(m) { mode = m; sync(); $('aim').hidden = m !== 'lock'; if (m === 'edge') tell('Move the mouse toward an edge to turn. Press V to stop.'); if (m === 'lock') tell('Look with the mouse, walk with W A S D, click to take a book. Press Esc or V to stop.'); }
/* The mouse is let go while you read, and taken back as soon as nothing is open any more, however it was closed: Close, Esc, walking off or a click on the room.
   If the browser says no, that is not the end of it: the next click or key tries again. */
const PANELS = ['dir', 'pile', 'film', 'menu', 'find'], reading = () => PANELS.some(p => !$(p).hidden) || held && !held.back;
let quiet = false, handing = 0;
function relock() { if (!resume || !open || reading() || document.pointerLockElement) return; capture(true); }
function handBack() { if (!resume || handing) return; handing = setTimeout(() => { handing = 0; relock(); }, 0); }
async function capture(again = false) { quiet = again; try { const p = canvas.requestPointerLock?.(); if (!canvas.requestPointerLock) throw 0; if (p) await p; } catch (e) { if (!again) steer('edge'); } }
for (const k of ['pointerup', 'keydown']) addEventListener(k, () => handBack());
function unlock() { if (mode === 'lock') { resume = true; document.exitPointerLock(); } }
document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement === canvas) { if (reading()) { mode = ''; resume = true; document.exitPointerLock(); return; } const back = resume; resume = false; if (back) { mode = 'lock'; sync(); $('aim').hidden = false; } else steer('lock'); } else if (mode === 'lock') { mode = ''; $('aim').hidden = true; if (!resume) steer(''); } });
document.addEventListener('pointerlockerror', () => { if (mode !== 'edge' && !quiet) steer('edge'); });
const toggleMouse = () => { canvas.focus(); keep('mouse', mode || resume ? '0' : '1'); if (mode) { resume = false; if (mode === 'lock') document.exitPointerLock(); steer(''); } else if (resume) { resume = false; steer(''); } else capture(); };
document.addEventListener('mousemove', e => { if (mode !== 'lock' || held || !open) return; if (path && Math.abs(e.movementX) > 12) path = null; me.yaw -= Math.max(-90, Math.min(90, e.movementX)) * .0023; me.pitch = Math.max(-1.1, Math.min(1, me.pitch - Math.max(-90, Math.min(90, e.movementY)) * .0021)); });
const toggleSound = () => { Sound.room(lookOf(F)); Sound.set(!Sound.on); sync(); canvas.focus(); };
/* ---------- who you are: the face in the status bar, the hands in the view ---------- */
const keep = (k, v) => { try { if (v === undefined) return localStorage.getItem('pr-walk-' + k); localStorage.setItem('pr-walk-' + k, v); } catch (e) {} return null; };
let who = WHO.includes(keep('who')) ? keep('who') : WHO[0], mapOn = keep('map') === '1', handsOn = keep('hands') !== '0', feel = '', feelTo = 0, glance = 0, glanceAt = 0, lastYaw = 0, swing = 0, lift0 = 1;
const mood = (m, ms = 1600) => { feel = m; feelTo = performance.now() + ms; };
const sync = () => { for (const b of document.querySelectorAll('[data-t]')) b.setAttribute('aria-pressed', { map: mapOn, mouse: !!mode || resume, sound: !!Sound.on, hands: handsOn }[b.dataset.t]); $('map').hidden = !open || !mapOn; $('hands').hidden = !open || !handsOn; };
const SWITCH = { map() { mapOn = !mapOn; keep('map', +mapOn); sync(); }, hands() { handsOn = !handsOn; keep('hands', +handsOn); sync(); }, mouse: () => { shut(); toggleMouse(); }, sound: () => toggleSound() };
for (const b of document.querySelectorAll('[data-t]')) b.onclick = () => { SWITCH[b.dataset.t](); if (!b.closest('.panel')) canvas.focus(); };
function be(w, quiet) { who = w; keep('who', w); show($('hands'), hands(w)); for (const b of document.querySelectorAll('.who button')) b.setAttribute('aria-pressed', b.dataset.w === w); $('bFace').setAttribute('aria-label', `You are ${cast[w].name}. Change character`); lift0 = 1; if (!quiet) { mood('grin', 1300); tell(`You are ${cast[w].name}. ${cast[w].line}`); } }
const nextWho = () => be(WHO[(WHO.indexOf(who) + 1) % WHO.length]);
for (const el of document.querySelectorAll('.who')) { el.innerHTML = WHO.map(w => `<button data-w="${w}"><canvas class="px"></canvas>${cast[w].name}</button>`).join(''); for (const b of el.children) { show(b.firstChild, face(b.dataset.w)); b.onclick = () => be(b.dataset.w, !open); b.onpointerenter = () => show(b.firstChild, face(b.dataset.w, 0, 'grin')); b.onpointerleave = () => show(b.firstChild, face(b.dataset.w)); } }
$('hKey').onclick = () => { tell(hasKey ? 'This opens the door at the far end of the centre aisle on the ground floor.' : 'One door is locked. Its key is pinned to the red string board, on the wall to your left as you first walk in.'); canvas.focus(); };
$('bFace').onclick = () => { nextWho(); canvas.focus(); };
function where() { $('hKey').classList.toggle('on', !!hasKey); $('hKey').lastElementChild.textContent = hasKey ? 'got the key' : 'no key'; }
function person(now, dt, v) {
  const d = turn(lastYaw, me.yaw) / Math.max(dt, .004); lastYaw = me.yaw; swing += (Math.max(-1, Math.min(1, d / 2.4)) - swing) * Math.min(1, dt * 7);
  if (now > glanceAt) { glance = [0, 0, -1, 1][Math.floor(Math.random() * 4)]; glanceAt = now + 900 + Math.random() * 2200; }
  const m = now < feelTo ? feel : held && !held.back ? 'read' : 'idle', t = m !== 'idle' ? 0 : Math.abs(swing) > .3 ? -Math.sign(swing) : still ? 0 : glance; show($('bFace').firstChild, face(who, t, m));
  if (!handsOn) return; const away = held && !held.back || !$('film').hidden ? 1 : 0; lift0 += (away - lift0) * Math.min(1, dt * 9); const a = still ? 0 : Math.min(1, v / 2.5), p = bob / 3.1 * Math.PI;
  $('hands').style.transform = `translate(${(Math.cos(p) * 3.2 * a + swing * 7).toFixed(2)}%,${(5 + Math.abs(Math.sin(p)) * 5 * a + (still ? 0 : Math.sin(now / 900) * .8) + lift0 * 112).toFixed(2)}%)`;
}
be(who, true); where(); sync();
canvas.onpointercancel = () => { drag = null; canvas.classList.remove('drag'); };
canvas.onpointerleave = () => { last = null; if (!drag) hover(null); };
canvas.addEventListener('wheel', e => { e.preventDefault(); if (open && !held && !path) vel.f = Math.max(-8.8, Math.min(8.8, vel.f - e.deltaY * .0252)); }, { passive: false });
/* physical key first, then the letter, so other layouts and odd keyboards still walk */
const code = e => e.code || (/^[a-z]$/i.test(e.key) ? 'Key' + e.key.toUpperCase() : e.key);
const MOVE = /^(Key[WASDQE]|Arrow|Shift)/, lamp = () => { for (const b of $('pad').children) b.classList.toggle('on', keys.has(b.dataset.k)); };
const press = k => { if (held) putBack(); shut(); keys.add(k); if (!k.startsWith('Shift')) path = null; lamp(); };
const lift = k => { keys.delete(k); lamp(); };
for (const b of $('pad').children) { b.onpointerdown = e => { e.preventDefault(); grab(b, e); canvas.focus({ preventScroll: true }); press(b.dataset.k); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => lift(b.dataset.k); }
/* moving the mouse over the room hands the keyboard back to it, unless you are typing or in a panel */
canvas.addEventListener('pointerenter', () => { if (open && !drag && !/INPUT|SELECT/.test(document.activeElement?.tagName) && !document.activeElement?.closest('.panel:not([hidden])')) { window.focus(); canvas.focus({ preventScroll: true }); } });
addEventListener('keydown', e => { if (!open) { if (/^Key[WASD]$/.test(code(e)) && !e.metaKey && !e.ctrlKey) enter(); else return; } const typing = /INPUT|SELECT|TEXTAREA/.test(e.target.tagName);
  if (e.key === 'Escape') { if (held) putBack(); shut(); return; } if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === '/') { e.preventDefault(); seek(); return; }
  const c = code(e); if (held && c.startsWith('Arrow')) { if (c === 'ArrowRight') along(1); if (c === 'ArrowLeft') along(-1); return; } if (held && c === 'KeyF') { flip(); return; } if (held && c === 'KeyR') { spin(); return; } if (c === 'KeyG') { travel(0); return; } if (c === 'KeyV') { toggleMouse(); return; } if (c === 'KeyM') { toggleSound(); return; } if (c === 'KeyN') { SWITCH.map(); return; } if (c === 'KeyH') { SWITCH.hands(); return; } if (c === 'KeyC') { nextWho(); return; } if (c === 'KeyX') { if (held) putBack(); X.sit(); return; } if (c === 'KeyB') { if (held) putBack(); X.radio(); return; } if (c === 'KeyT') { SB.show(); return; } if (c === 'KeyJ') { if (held) putBack(); X.dossier(); return; }
  if (MOVE.test(c)) { if (e.target.closest?.('.panel') && c.startsWith('Arrow')) return; if (c.startsWith('Shift')) keys.add(c); else { press(c); if (document.activeElement !== canvas) canvas.focus({ preventScroll: true }); } if (c.startsWith('Arrow')) e.preventDefault(); return; }
  if ((e.code === 'Enter' || e.code === 'Space') && e.target === canvas) { e.preventDefault(); const a = reach(innerWidth / 2, innerHeight / 2); if (a?.slot && a.d < 7) take(a.slot); } });
addEventListener('keyup', e => lift(code(e))); addEventListener('blur', () => { keys.clear(); lamp(); });

/* ---------- sitting, the radio, links, the case and the surprises ---------- */
const X = extras({ $, esc, me, FLOORS, B, Sound, tell, keep, canvas, by, shut, unlock, relock, walkTo, clear, free, travel, mood, level, lookFor, DESK, TEXTS, readCount: () => TEXTS.filter(x => read.includes(x.t)).length, pile: () => pile, get F() { return F; },
  hold: i => take(F.order.find(s => s.i === i) || slotOf[i]), still() { path = null; vel.f = vel.s = vel.t = 0; keys.clear(); lamp(); }, blink() { if (still) return; $('fade').classList.add('on'); setTimeout(() => $('fade').classList.remove('on'), 90); } });
const SB = stringBoard({ $, esc, B, by, tell, Sound, canvas, cell: DB.cell, fold, hay, pages: a => COVERS.full(a).then(t => t?.image || COVERS.image(a)), pile: () => pile, root: FLOORS[0].root, solid: FLOORS[0].solid, spot: e => FLOORS[0].show.push(e), sign: [-2.2, 1.9, .32], wall: [9.72, 1.95, 3.9],
  before() { if (held) putBack(); shut(); unlock(); path = null; vel.f = vel.s = vel.t = 0; keys.clear(); lamp(); }, after() { relock(); }, visit: i => visit(i, true) });
COVERS.ready.then(() => { SB.refresh(); marxCovers(); }); $('bBoard').onclick = () => SB.show();
$('bSit').onclick = () => X.sit(); $('bRadio').onclick = () => X.radio(); $('bCase').onclick = () => X.dossier(); $('bLink').onclick = () => { const u = X.link(); shut(); canvas.focus(); X.copy(u); };

/* ---------- floor plan ---------- */
const mc = $('map'), mg = mc.getContext('2d'); let mk = 1; const mx = x => 150 + x * mk, mz = z => (z - F.NORTH) * mk + 5;
function sizeMap() { const d = ST.end - F.NORTH; mk = Math.min(290 / (F.WX * 2), 430 / d); mc.height = Math.ceil(d * mk + 10); mc.style.width = '150px'; } sizeMap();
function drawMap() { mg.clearRect(0, 0, 300, mc.height); mg.strokeStyle = '#555'; mg.lineWidth = 2; mg.strokeRect(mx(-F.WX), mz(F.NORTH), F.WX * 2 * mk, F.deepZ * mk); if (!F.den) mg.strokeRect(mx(-ST.w), mz(SOUTH), ST.w * 2 * mk, (ST.end - SOUTH) * mk); if (F.hall) { mg.fillStyle = '#4b0e19'; const p = pitOf(F.hall); mg.fillRect(mx(p[0]), mz(p[1]), (p[2] - p[0]) * mk, (p[3] - p[1]) * mk); mg.fillStyle = '#4a4c50'; mg.fillRect(mx(-p[2]), mz(p[1]), (WX + p[2]) * mk, (p[3] - p[1]) * mk); } mg.fillStyle = '#f2b632'; for (const d of F.doors) mg.fillRect(mx(d.x - Math.abs(d.nz) * .7) - (d.nx < 0 ? 5 : 0), mz(d.z - Math.abs(d.nx) * .7) - (d.nz < 0 ? 5 : 0), d.nx ? 5 : 1.4 * mk, d.nz && !d.nx ? 5 : 1.4 * mk);
  for (const [k, on, c] of [[1, F.up, RED], [-1, F.down, '#e4e4e4']]) if (on) { mg.fillStyle = c; for (let i = 0; i < 5; i++) mg.fillRect(mx(k > 0 ? ST.mid : -ST.w), mz(ST.z0 + i * .8), (ST.w - ST.mid) * mk, 3); }
  for (const [a, b, c, d] of F.solid.slice(0, F.planSolid)) { mg.fillStyle = b < F.NORTH + .1 ? F.no ? RED : '#777' : c - a < 2 ? '#fff' : a < 0 ? RED : '#e4e4e4'; mg.fillRect(mx(a), mz(b), (c - a) * mk, Math.max(5, (d - b) * mk)); }
  mg.save(); mg.translate(mx(me.x), mz(me.z)); mg.rotate(-me.yaw); mg.fillStyle = '#fff'; mg.strokeStyle = '#000'; mg.beginPath(); mg.moveTo(0, -15); mg.lineTo(10, 10); mg.lineTo(0, 5); mg.lineTo(-10, 10); mg.closePath(); mg.fill(); mg.stroke(); mg.restore(); }
mc.onclick = e => { if (held) return; const r = mc.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width * 300 - 150) / mk; let z = ((e.clientY - r.top) / r.height * mc.height - 5) / mk + F.NORTH; if (z > SOUTH) { if (x > 0 ? F.up : F.down) climb(F.no + (x > 0 ? 1 : -1)); return; } const dr = F.doors.find(d => Math.hypot(d.x - x, d.z - z) < 1); if (dr) { travel(dr.to); return; } z = aisle(z); if (clear(x, z)) walkTo(x, z); };

/* ---------- doors ---------- */
function enter() { if (open) return; open = true; $('in').hidden = true; for (const i of ['top', 'hud', 'say', 'pad']) $(i).hidden = false; sync(); canvas.focus({ preventScroll: true }); tell(touch ? 'Hold the arrows to walk, drag to look, tap a cover to take it. The stairs and two more doors are behind you.' : 'W A S D to walk, Q and E to turn, Shift to hurry. Press V to look with the mouse. Click a cover to take it. The stairs, two more doors and the clippings are behind you.'); if (!fromHash()) walkTo(0, 5.4, 0, .05); }
function fromHash() { if (SB.is(location.hash.slice(1))) { SB.load(location.hash.slice(1)); return false; } if (X.spot(location.hash.slice(1))) return X.go(location.hash.slice(1)); const id = decodeURIComponent(location.hash.slice(1)).replace(/^id=/, ''), i = id ? B.findIndex(b => b.id === id) : -1; if (i < 0) return false; visit(i, true); return true; }
addEventListener('hashchange', () => { if (!open) enter(); else if (!held || B[held.slot.i].id !== location.hash.slice(1)) fromHash(); });
$('go').disabled = false; const walkIn = () => { enter(); if (keep('mouse') === '1' && !mode && !matchMedia('(pointer:coarse)').matches) capture(); }; $('go').onclick = walkIn; $('goSound').disabled = false; $('goSound').onclick = () => { walkIn(); if (!Sound.on) toggleSound(); };
function size() { renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < .8 ? 76 : 62; cam.updateProjectionMatrix(); } addEventListener('resize', size); size();

/* if the picture stutters, draw it a little smaller until it does not */
let slow = 0, quick = 0; function pace(now, dt) { if (!open || document.hidden) return; if (dt > .034) { slow++; quick = 0; } else if (++quick > 20) slow = Math.max(0, slow - 1); if (slow > 45 && sharp > .7) { sharp = Math.max(.7, sharp * .8); renderer.setPixelRatio(sharp); size(); slow = 0; } }
let prev = performance.now(), bob = 0;
function frame(now) {
  const dt = Math.min(.2, (now - prev) / 1000); prev = now; for (let i = 0, n = Math.ceil(dt / .03); i < n; i++) step(dt / n);
  const v = path ? 3 : Math.hypot(vel.f, vel.s); const stride = Math.floor(bob / 3.1); bob += v * dt * 2.1; if (open && v > .6 && Math.floor(bob / 3.1) !== stride) Sound.step(); { const g = keyGroup.getObjectByName('glint'); g.scale.setScalar(.5 + .2 * Math.sin(now * .004)); }
  X.tick(now, open); pace(now, dt); cam.position.set(me.x, (X.sat ? (X.sat.floor ? .95 : 1.2) + (X.sat.y ?? rise()) : 1.62 + rise()) + (still ? 0 : Math.sin(bob * 2) * .008 * Math.min(1, v)), me.z); cam.rotation.set(me.pitch, me.yaw + (open || still ? 0 : Math.sin(now / 5200) * .09), F.den?.look === 'boxcar' && me.x < -10.3 && Math.abs(me.z + 23.1) < 2.2 && !still ? Math.sin(now * .0021) * .006 + Math.sin(now * .011) * .0015 : 0); cam.updateMatrixWorld();
  moveHand(dt); if (open) person(now, dt, v);
  F.rooms.tick(now, cam.position, still); COVERS.tick(now); if (open) ahead(now);
  if (now - lastAim > 80 && open) { lastAim = now; if (mode === 'lock') last = [innerWidth / 2, innerHeight / 2]; if (!drag?.far && !held && !path && last) { const a = reach(...last); hover(a?.slot && a.d < 7 ? a.slot : null); if (!hot) { const key = onKey(), d = key ? 'key' : artAt(...last, a?.d) || doorAt(...last, a?.d); canvas.classList.toggle('book', !!d); if (d !== gate) { gate = d; say(); } } else gate = null; } drawMap(); }
  renderer.render(scene, cam); requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
if (location.hash && fromHashExists()) enter();
function fromHashExists() { if (SB.is(location.hash.slice(1))) return true; if (X.spot(location.hash.slice(1))) return true; const id = decodeURIComponent(location.hash.slice(1)).replace(/^id=/, ''); return B.some(b => b.id === id); }
window.__walk = { X, COVERS, lite, door: null,  get F() { return F; }, get mode() { return mode; }, Sound, takeKey, toggleSound, toggleMouse, video, FLOORS, CATN, climb, jump, travel, flip, setRoom, me, slots, B, take, visit, renderer, walkTo, clear, level, exhibit: onShow, ask, text, parenti, get hand() { return held; }, spin, state: () => ({ held: held && B[held.slot.i].t, path: !!path, floor: F.no, y: rise() }) };
if (/[?&]stats\b/.test(location.search)) import('./stats.js').then(m => m.readout(window.__walk));
