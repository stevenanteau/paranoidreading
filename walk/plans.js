/* What the building has to know about every room before you open its door: its size, its colours and lettering, and the sign on the door.
   The sets and the notes are in the rooms' own files, which are fetched when you walk toward them (FILES in rooms.js). */
import * as T from './three.module.min.js';

/* shelf, wall, ceiling and plinth materials, spread over the plain colours used in walk.js */
const paint = ([st, sc], [wt, wc], [ct, cc], [pt, pc], trim = '#111111') => { const c = new T.Color(), k = f => '#' + c.set(sc).multiplyScalar(f).getHexString(); return {
  '#3b3b3b': [st, sc], '#777777': [st, k(1.5)], '#141414': [st, k(.45)], '#2a2a2a': [st, k(.8)], '#0d0d0d': [st, k(.32)], '#1a1a1a': [st, k(.9)], '#101010': [st, k(.6)], '#1b1b1b': [wt, wc], '#202020': [wt, wc], '#0b0b0b': [ct, cc], '#151515': [ct, cc],
  '#5e101c': ['plain', trim], '#2b2b2b': [st, k(.7)], '#0a0a0a': [st, k(.4)], '#444444': ['metal', '#3a3d40'], '#e4e4e4': [pt, pc], '#d7263d': [pt, pc], '#2c2c2c': [st, k(.6)], '#4d4d4d': [st, sc], '#3c3c3c': [wt, wc] }; };
const inter = '"Inter Tight",Helvetica,Arial,sans-serif';
const pal = (head, sub, ground, accent, door) => ({ red: head, white: sub, film: sub, title: ground, screen: [...ground, accent], plinth: [sub[0], sub[1], head[0]], wall: [...ground, accent], door: [door || head[0], '#000000', head[1]] });

export const DEN_LOOKS = {
  backroom: { font: '"IM Fell English",Georgia,serif', file: ['IM Fell English', 'im-fell-english.woff2'], weight: 400, big: 1.1, fog: '#0b0a0c', near: 10, far: 33, sky: ['#fff0d6', '#3a3028', 1.2], sun: .25, tint: [1, .98, .93],
    paint: paint(['wood', '#6f4429'], ['wood', '#94683f'], ['plaster', '#8b8271'], ['wood', '#80502f'], '#2b180d'), pal: pal(['#14283f', '#f4ead2'], ['#efe7d3', '#171b22'], ['#14283f', '#f4ead2'], '#dcb455') },
  parlour: { font: '"Special Elite","Courier New",monospace', file: ['Special Elite', 'special-elite.woff2'], weight: 400, big: .84, fog: '#0b0f1a', near: 10, far: 34, sky: ['#a9b8e0', '#2b2420', .95], sun: .25, tint: [1, .97, .91], open: 1, wallH: 2.9,
    paint: paint(['wood', '#6d5240'], ['block', '#84594a'], ['plain', '#000000'], ['wood', '#7a5d47'], '#2a1d18'), pal: pal(['#8c1f1a', '#f8ecd2'], ['#e8dfc8', '#1b1916'], ['#131a2a', '#f5ebd2'], '#f0b23c') },
  boxcar: { font: '"Stardos Stencil",' + inter, file: ['Stardos Stencil', 'stardos-stencil.woff2'], weight: 400, big: .95, fog: '#06070b', near: 7, far: 27, sky: ['#9fb0cf', '#1d1712', .7], sun: .25, tint: [1, .94, .86],
    paint: paint(['wood', '#6b4a33'], ['wood', '#5d3b2a'], ['wood', '#2a1c15'], ['wood', '#77563c'], '#1a120d'), pal: pal(['#7a2f1c', '#f3ece2'], ['#d9d6cf', '#1a1613'], ['#2b1b14', '#f0e9df'], '#f0a04b') },
  rooftop: { font: inter, weight: 900, fog: '#060912', near: 9, far: 34, sky: ['#8ea4d6', '#151722', .9], sun: .25, tint: [.95, .97, 1], open: 1, wallH: 1.05,
    paint: paint(['metal', '#4c5563'], ['block', '#4a4f5a'], ['plain', '#000000'], ['metal', '#5e6775'], '#20242c'), pal: pal(['#1f4fd8', '#ffffff'], ['#e8ecf4', '#0b1020'], ['#0c1222', '#ffffff'], '#ffb02e') },
  pharmacy: { font: inter, weight: 900, fog: '#f3eef5', near: 16, far: 46, sky: ['#ffffff', '#d8cfdd', 2.5], sun: .5, tint: [1, 1, 1],
    paint: paint(['plain', '#e2dde8'], ['plain', '#ffffff'], ['plain', '#fbf9fc'], ['plain', '#ffffff'], '#ff5fa8'), pal: pal(['#d01c6c', '#ffffff'], ['#ffffff', '#14121a'], ['#ffffff', '#14121a'], '#1b5fd6') },
  dig: { font: '"Stardos Stencil",' + inter, file: ['Stardos Stencil', 'stardos-stencil.woff2'], weight: 400, big: .95, fog: '#0c0d10', near: 8, far: 28, sky: ['#c5ccd9', '#2a211b', .8], sun: .3, tint: [1, .97, .92], open: 1,
    paint: paint(['wood', '#85705c'], ['strata', '#8b6b54'], ['plain', '#000000'], ['wood', '#8b755f'], '#3a2c22'), pal: pal(['#e0a526', '#14110c'], ['#eceae4', '#1a1712'], ['#1d1a16', '#f2efe8'], '#e0a526') },
  graveyard: { font: inter, weight: 900, fog: '#0b0c11', near: 10, far: 34, sky: ['#aab4d0', '#211d1c', .85], sun: .2, tint: [1, .97, .93], open: 1, wallH: .45,
    paint: paint(['metal', '#6a7078'], ['block', '#7d7f80'], ['plain', '#000000'], ['metal', '#8c9196'], '#b8901f'), pal: pal(['#b3121f', '#ffffff'], ['#f5d019', '#14120a'], ['#b3121f', '#ffffff'], '#ffd83a') },
  backyard: { font: '"Permanent Marker",' + inter, file: ['Permanent Marker', 'permanent-marker.woff2'], weight: 400, big: .9, fog: '#2a2140', near: 11, far: 38, sky: ['#ffc59a', '#2c3a2a', 1.25], sun: .5, tint: [1, .95, .9], open: 1, wallH: 2.1,
    paint: paint(['wood', '#a77f5b'], ['fence', '#b08a66'], ['plain', '#000000'], ['wood', '#c0946a'], '#4a3626'), pal: pal(['#2f6b3a', '#ffffff'], ['#f4efe6', '#1c1a17'], ['#1e2a20', '#ffffff'], '#ff9838') },
  study: { font: '"Limelight","Hiragino Maru Gothic ProN","Hiragino Sans","Yu Gothic","Noto Sans JP",' + inter, file: ['Limelight', 'limelight.woff2'], weight: 400, big: .9, fog: '#170b05', near: 9, far: 32, sky: ['#ffcf9a', '#3a1c0e', .95], sun: .15, tint: [1, .94, .85],
    paint: paint(['wood', '#7a4a2c'], ['plaster', '#8a5230'], ['wood', '#3a2013'], ['wood', '#80502f'], '#2a150b'), pal: pal(['#b8481a', '#fff1da'], ['#f6e6c8', '#2a150b'], ['#2a150b', '#ffd9a0'], '#ff9a3c') },
  brabant: { font: inter, weight: 900, fog: '#101416', near: 11, far: 36, sky: ['#dfe8e4', '#2c302c', 1.05], sun: .15, tint: [1, 1, .97],
    paint: paint(['metal', '#6f7a76'], ['plaster', '#8e958b'], ['plaster', '#555a53'], ['metal', '#7d8984'], '#242824'), pal: pal(['#7a1f24', '#ffffff'], ['#ece6d2', '#1a1c1a'], ['#1d211e', '#f0ead8'], '#e8b65a') },
  gallery: { font: inter, weight: 900, fog: '#bfe3ff', near: 18, far: 50, sky: ['#ffffff', '#c9b08a', 1.9], sun: .7, tint: [1, 1, 1],
    paint: paint(['wood', '#a8632f'], ['plaster', '#f3dfa6'], ['plaster', '#f6ead0'], ['stone', '#efe3c4'], '#c8202c'), pal: pal(['#d8232f', '#ffffff'], ['#fff3cf', '#1c2a6b'], ['#1f49c4', '#ffffff'], '#ffd52e') },
  bunker: { font: '"IM Fell English",Georgia,serif', file: ['IM Fell English', 'im-fell-english.woff2'], weight: 400, big: 1.1, fog: '#0d0906', near: 9, far: 32, sky: ['#ffe8c8', '#3a281c', 1.2], sun: .2, tint: [1, .97, .91],
    paint: paint(['wood', '#6b452c'], ['plaster', '#a08e70'], ['plaster', '#4a3c2c'], ['wood', '#7a5236'], '#2a190f'), pal: pal(['#5a1420', '#f6ecd8'], ['#efe6d0', '#1e1710'], ['#2a1a12', '#f4ead4'], '#d9a94e') },
  screens: { font: '"Special Elite","Courier New",monospace', file: ['Special Elite', 'special-elite.woff2'], weight: 400, big: .84, fog: '#231d13', near: 11, far: 42, sky: ['#ffe0aa', '#3a2f20', 1.05], sun: .12, tint: [1, .95, .84],
    paint: paint(['metal', '#666a55'], ['plaster', '#84724d'], ['plaster', '#4a402c'], ['metal', '#74775f'], '#2a2115'), pal: pal(['#1f3a30', '#f3e7c4'], ['#e9dcb8', '#211c12'], ['#231e14', '#f3e4bd'], '#e8a93a') }
};
export const DOOR = { backroom: ['#14283f', '#e6c46a'], parlour: ['#131a2a', '#f0b23c'], boxcar: ['#7a3a22', '#f3ece2'], rooftop: ['#12245e', '#ffb02e'], pharmacy: ['#ffffff', '#d01c6c'], dig: ['#3a2d22', '#e0a526'], graveyard: ['#1b1c20', '#f5d019'], backyard: ['#2f6b3a', '#ffd9a6'], screens: ['#1f3a30', '#f0d9a0'], brabant: ['#3c4642', '#efe7cf'], study: ['#3a1a0c', '#ffad55'], gallery: ['#7a3d1a', '#ffd52e'], bunker: ['#0b0b0b', '#ececec'] };
/* the cafe's logo: a tanned woman with long hair, a big toothy smile and a big thumbs up. Drawn in a box from -1 to 1 */
export function cafeLogo(g) {
  const ink = '#2b120a', skin = '#c27a45', deep = '#9c5a2e', hair = '#4a2112', P = (fill, w, draw) => { g.beginPath(); draw(); if (fill) { g.fillStyle = fill; g.fill(); } if (w) { g.strokeStyle = ink; g.lineWidth = w; g.stroke(); } };
  g.save(); g.lineCap = g.lineJoin = 'round'; g.save(); g.beginPath(); g.arc(0, 0, .96, 0, Math.PI * 2); g.clip();
  g.fillStyle = '#f5822a'; g.fillRect(-1, -1, 2, 2); g.fillStyle = '#ffb54d'; for (let i = 0; i < 14; i++) { const a = i / 7 * Math.PI; g.beginPath(); g.moveTo(-.12, -.1); g.arc(-.12, -.1, 2, a, a + Math.PI / 14); g.fill(); }
  /* hair behind, neck and shirt */
  P(hair, .045, () => { g.moveTo(-.14, -.84); g.bezierCurveTo(-.62, -.86, -.74, -.45, -.72, -.1); g.bezierCurveTo(-.7, .3, -.92, .6, -.84, 1.05); g.lineTo(.5, 1.05); g.bezierCurveTo(.62, .6, .42, .3, .44, -.1); g.bezierCurveTo(.46, -.45, .34, -.86, -.14, -.84); });
  P(deep, .04, () => { g.moveTo(-.28, .2); g.lineTo(-.3, .66); g.lineTo(.02, .66); g.lineTo(0, .2); g.closePath(); });
  P('#fff1d6', .045, () => { g.moveTo(-.74, 1.1); g.bezierCurveTo(-.72, .7, -.55, .62, -.32, .56); g.quadraticCurveTo(-.14, .76, .04, .56); g.bezierCurveTo(.28, .62, .44, .7, .46, 1.1); g.closePath(); });
  /* face */
  P(skin, .045, () => { g.moveTo(-.55, -.34); g.bezierCurveTo(-.57, .08, -.42, .4, -.14, .42); g.bezierCurveTo(.14, .4, .29, .08, .27, -.34); g.bezierCurveTo(.2, -.74, -.48, -.74, -.55, -.34); });
  g.fillStyle = 'rgba(226,92,58,.45)'; for (const x of [-.44, .16]) { g.beginPath(); g.ellipse(x, .02, .075, .05, 0, 0, 7); g.fill(); }
  for (const s of [-1, 1]) { const x = -.14 + s * .19; P('#ffffff', 0, () => g.ellipse(x, -.13, .085, .1, 0, 0, 7)); P('#3b1a0c', 0, () => g.ellipse(x + .01, -.12, .062, .084, 0, 0, 7)); P('#ffffff', 0, () => g.arc(x + .032, -.155, .024, 0, 7)); P(null, .04, () => { g.moveTo(x - .1, -.16); g.quadraticCurveTo(x, -.28, x + .1, -.16); g.moveTo(x + s * .095, -.17); g.lineTo(x + s * .135, -.21); }); P(null, .028, () => { g.moveTo(x - .08, -.315); g.quadraticCurveTo(x, -.37, x + .08, -.315); }); }
  P(null, .024, () => { g.moveTo(-.15, -.03); g.quadraticCurveTo(-.11, 0, -.155, .015); });
  /* the smile */
  const grin = () => { g.moveTo(-.4, .08); g.quadraticCurveTo(-.14, .15, .12, .08); g.bezierCurveTo(.09, .28, -.02, .345, -.14, .345); g.bezierCurveTo(-.26, .345, -.37, .28, -.4, .08); };
  g.save(); g.beginPath(); grin(); g.fillStyle = '#ffffff'; g.fill(); g.clip(); g.strokeStyle = 'rgba(70,40,30,.5)'; g.lineWidth = .012; g.beginPath(); for (let i = -3; i < 4; i++) { g.moveTo(-.14 + i * .068, .05); g.lineTo(-.14 + i * .062, .36); } g.moveTo(-.42, .2); g.quadraticCurveTo(-.14, .265, .14, .2); g.stroke(); g.restore(); P(null, .036, grin);
  /* fringe, and a lock down each side of the face */
  P(hair, .035, () => { g.moveTo(-.2, -.8); g.bezierCurveTo(-.56, -.78, -.68, -.4, -.63, .3); g.bezierCurveTo(-.56, .12, -.53, -.1, -.5, -.3); g.quadraticCurveTo(-.28, -.38, -.2, -.58); g.quadraticCurveTo(-.02, -.36, .22, -.32); g.bezierCurveTo(.25, -.1, .28, .12, .35, .3); g.bezierCurveTo(.42, -.4, .28, -.8, -.2, -.8); });
  g.strokeStyle = '#a65a2c'; g.lineWidth = .035; g.beginPath(); g.moveTo(-.5, -.52); g.quadraticCurveTo(-.4, -.68, -.26, -.71); g.moveTo(-.68, .42); g.quadraticCurveTo(-.76, .6, -.74, .8); g.stroke();
  /* the thumb, up */
  P(skin, .045, () => { g.moveTo(.4, .6); g.lineTo(.36, 1.1); g.lineTo(.76, 1.1); g.lineTo(.72, .6); g.closePath(); });
  P(skin, .05, () => { g.moveTo(.33, .7); g.bezierCurveTo(.25, .45, .3, .24, .4, .1); g.bezierCurveTo(.44, 0, .4, -.16, .43, -.26); g.bezierCurveTo(.47, -.38, .63, -.36, .64, -.22); g.bezierCurveTo(.65, -.08, .62, .06, .62, .2); g.lineTo(.62, .7); g.closePath(); });
  for (let i = 0; i < 4; i++) P(skin, .036, () => g.roundRect(.47 + i * .008, .16 + i * .138, .36 - i * .022, .145, .07));
  P('#e8a878', 0, () => g.ellipse(.54, -.235, .05, .065, 0, 0, 7));
  g.restore(); g.strokeStyle = '#fff1d6'; g.lineWidth = .07; g.beginPath(); g.arc(0, 0, .955, 0, Math.PI * 2); g.stroke(); g.restore();
}
export const starPath = (g, x, y, R) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, q = i % 2 ? R * .5 : R; g.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q); } g.closePath(); };
/* line emblems for the doors, drawn in a box from -1 to 1 */
const L = (g, ...p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }, C = (g, x, y, r, f, a = 0, b = 7) => { g.beginPath(); g.arc(x, y, r, a, b); f ? g.fill() : g.stroke(); };
export const ICON = {
  backroom(g) { L(g, [0, -.9], [0, .85]); L(g, [-.4, .85], [.4, .85]); L(g, [-.72, -.78], [.72, -.42]); for (const [x, y] of [[-.66, -.76], [.66, -.44]]) { L(g, [x - .3, y + .7], [x, y], [x + .3, y + .7]); C(g, x, y + .7, .3, 1, 0, Math.PI); } },
  parlour(g) { g.beginPath(); g.moveTo(-.95, .9); g.quadraticCurveTo(0, -1.9, .95, .9); g.stroke(); g.beginPath(); g.moveTo(0, -.3); g.quadraticCurveTo(.24, .05, .15, .6); g.lineTo(.34, .9); g.lineTo(-.34, .9); g.lineTo(-.15, .6); g.quadraticCurveTo(-.24, .05, 0, -.3); g.fill(); },
  boxcar(g) { g.strokeRect(-.95, -.5, 1.9, .95); g.strokeRect(-.28, -.5, .56, .95); for (const x of [-.7, -.49, .49, .7]) L(g, [x, -.4], [x, .35]); for (const x of [-.65, -.32, .32, .65]) C(g, x, .63, .14); L(g, [-1, .82], [1, .82]); },
  rooftop(g) { L(g, [-.95, .85], [-.95, -.05], [-.5, -.05], [-.5, .85]); L(g, [-.35, .85], [-.35, -.35], [.1, -.35], [.1, .85]); L(g, [.3, .85], [.3, .1], [.95, .1], [.95, .85]); g.globalAlpha = .45; g.beginPath(); g.moveTo(.75, -.95); g.lineTo(-.25, .85); g.lineTo(.65, .85); g.fill(); g.globalAlpha = 1; C(g, .75, -.9, .1, 1); },
  pharmacy(g) { g.beginPath(); g.ellipse(0, -.35, .42, .55, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-.85, .92); g.quadraticCurveTo(-.8, .36, -.2, .3); g.moveTo(.2, .3); g.quadraticCurveTo(.8, .36, .85, .92); g.stroke(); g.fillRect(-.72, -.56, 1.44, .34); },
  dig(g) { L(g, [-.85, -.85], [0, 0]); g.beginPath(); g.moveTo(-.1, .2); g.lineTo(.2, -.1); g.lineTo(.9, .9); g.closePath(); g.fill(); L(g, [-.98, -.7], [-.7, -.98]); },
  graveyard(g) { L(g, [-.95, -.75], [-.65, -.75], [-.35, .4], [.65, .4]); L(g, [-.56, -.42], [.9, -.42], [.65, .12], [-.42, .12]); for (const x of [-.1, .3]) L(g, [x, -.42], [x, .12]); for (const x of [-.25, .55]) C(g, x, .7, .13); },
  backyard(g) { C(g, 0, -.15, .68, 0, 0, Math.PI); L(g, [-.8, -.15], [.8, -.15]); L(g, [-.35, .42], [-.6, .95]); L(g, [.35, .42], [.6, .95]); for (const x of [-.35, 0, .35]) { g.beginPath(); g.moveTo(x, -.35); g.bezierCurveTo(x + .2, -.5, x - .2, -.7, x, -.92); g.stroke(); } },
  study: cafeLogo,
  gallery(g) { starPath(g, 0, .05, 1); g.stroke(); g.beginPath(); g.moveTo(-.18, -.24); g.lineTo(.3, .05); g.lineTo(-.18, .34); g.closePath(); g.fill(); },
  bunker(g) { C(g, 0, 0, .5); },
  brabant(g) { g.strokeRect(-.8, -.35, 1.6, 1.15); g.strokeRect(-.9, -.62, 1.8, .27); g.strokeRect(-.34, -.02, .68, .4); },
  screens(g) { g.beginPath(); g.moveTo(-.95, 0); g.quadraticCurveTo(0, -.95, .95, 0); g.quadraticCurveTo(0, .95, -.95, 0); g.stroke(); C(g, 0, 0, .34); C(g, 0, 0, .15, 1); }
};


export const FLOOR_LOOKS = (() => {
const inter = '"Inter Tight",Helvetica,Arial,sans-serif', han = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans CJK SC",' + inter, H = Math.PI / 2;
const paint = ([st, sc], [wt, wc], [pt, pc], trim) => { const c = new T.Color(), k = f => '#' + c.set(sc).multiplyScalar(f).getHexString(); return {
  '#3b3b3b': [st, sc], '#777777': [st, k(1.4)], '#141414': [st, k(.45)], '#2a2a2a': [st, k(.8)], '#0d0d0d': [st, k(.32)], '#1a1a1a': [st, k(.9)], '#101010': [st, k(.6)], '#1b1b1b': [wt, wc], '#202020': [wt, wc], '#0b0b0b': ['plain', '#000000'], '#151515': ['plain', '#000000'],
  '#5e101c': ['plain', trim], '#2b2b2b': [st, k(.7)], '#0a0a0a': [st, k(.4)], '#444444': ['metal', '#3a3d40'], '#e4e4e4': [pt, pc], '#d7263d': [pt, pc], '#2c2c2c': [st, k(.6)], '#4d4d4d': [st, sc], '#3c3c3c': [wt, wc] }; };
const pal = (head, sub, ground, accent) => ({ red: head, white: sub, film: sub, title: ground, screen: [...ground, accent], plinth: [sub[0], sub[1], head[0]], wall: [...ground, accent], door: [head[0], '#000000', head[1]] });
return {
  bayou: { font: '"Special Elite","Courier New",monospace', file: ['Special Elite', 'special-elite.woff2'], weight: 400, big: .84, fog: '#6b6f57', near: 8, far: 40, sky: ['#e6dcb2', '#3c3a24', 1.25], sun: .7, tint: [1, .97, .88], open: 1,
    paint: paint(['wood', '#7a6a54'], ['wood', '#5d5646'], ['wood', '#8a7a62'], '#3a3626'), pal: pal(['#2e3324', '#e9dfae'], ['#ded8c2', '#1f2118'], ['#1e2118', '#ece5c6'], '#d8b13c') },
  alley: { font: inter, weight: 900, fog: '#12131c', near: 9, far: 34, sky: ['#b9b6dd', '#3a2a26', 1.05], sun: .2, tint: [1, .96, .92], open: 1,
    paint: paint(['wood', '#7a4a34'], ['block', '#6f7077'], ['wood', '#a4673f'], '#2a2024'), pal: pal(['#b3201f', '#ffe9b8'], ['#f3ead8', '#1d1512'], ['#1b1318', '#ffe2a6'], '#ff5a3c') }
};
})();

export const lookFor = label => ({ 2026: 'bayou', 2025: 'alley' })[label];

export const STORE_LOOK = (() => {
const inter = '"Inter Tight",Helvetica,Arial,sans-serif', H = Math.PI / 2, BLUE = '#14307a', GOLD = '#ffc629';
DOOR.gallery = [BLUE, GOLD];
ICON.gallery = g => { g.beginPath(); g.roundRect(-1, -.62, 2, 1.24, .1); g.stroke(); for (const x of [-.45, .45]) { g.beginPath(); g.arc(x, -.02, .26, 0, 7); g.stroke(); g.beginPath(); g.arc(x, -.02, .07, 0, 7); g.fill(); } g.fillRect(-.45, .33, .9, .1); };
const k = (c, f) => '#' + new T.Color(c).multiplyScalar(f).getHexString(), rack = '#3c56a8';
return { font: inter, weight: 900, fog: '#d3dcd2', near: 18, far: 50, sky: ['#f3fbf1', '#9fb3ad', 1.8], sun: .45, tint: [1, 1, 1],
  paint: { '#3b3b3b': ['plain', rack], '#777777': ['plain', GOLD], '#141414': ['plain', k(rack, .4)], '#2a2a2a': ['plain', k(rack, .8)], '#0d0d0d': ['plain', k(rack, .45)], '#1a1a1a': ['plain', rack], '#101010': ['plain', k(rack, .6)], '#1b1b1b': ['plain', '#ece6d6'], '#202020': ['plain', '#ece6d6'], '#0b0b0b': ['tiles', '#dcdad2'], '#151515': ['plain', '#cfccc2'], '#5e101c': ['plain', BLUE], '#2b2b2b': ['plain', '#20242f'], '#0a0a0a': ['plain', GOLD], '#444444': ['metal', '#8a8d92'], '#e4e4e4': ['plain', '#ffffff'], '#d7263d': ['plain', GOLD], '#2c2c2c': ['plain', rack], '#4d4d4d': ['plain', rack], '#3c3c3c': ['plain', '#ece6d6'] },
  pal: { red: [BLUE, GOLD], white: [GOLD, BLUE], film: [GOLD, BLUE], title: [BLUE, GOLD], screen: [BLUE, GOLD, '#ffffff'], plinth: ['#ffffff', BLUE, '#c8202c'], wall: [BLUE, '#ffffff', GOLD], door: [BLUE, '#000', GOLD] } };
})();
/* where the videos hang: five new releases on the far wall, the rest together down the left wall: the channel's own section */
export function shelveVideos(list, { WX, NORTH }, hang) { const H = Math.PI / 2; list.slice(0, 5).forEach((v, i) => hang(v, -7.2 + i * 3.6, 1.55, NORTH + .1, 0, 2.7)); list.slice(5, 23).forEach((v, i) => hang(v, -WX + .2, 2.227 - (i / 6 | 0) * .7635, 5.72 - (i % 6) * 1.37, H, .96)); }
/* the racks: the library's films, face out, four faces of thirty-three */
export const RACKS = { x: 3.9, z0: -.35, cols: 11, tiers: 3 };


export const VAULT_SIZE = { WX: 24, CEIL: 13, NAVE: 2.4, ROWGAP: 4.6 };

export const VAULT_LOOK = (() => {
const H = Math.PI / 2, font = '"Stardos Stencil","Inter Tight",Helvetica,sans-serif', steel = '#4f5a52', ORANGE = '#c65a24', no = /(?!)/;
return { font, file: ['Stardos Stencil', 'stardos-stencil.woff2'], weight: 400, big: .95, fog: '#0b0907', near: 20, far: 104, sky: ['#ffe9cc', '#3b2f25', .8], sun: .22, tint: [1, .97, .92],
  paint: { '#3b3b3b': ['metal', steel], '#777777': ['metal', ORANGE], '#141414': ['metal', '#2b302c'], '#2a2a2a': ['metal', '#3d463f'], '#0d0d0d': ['metal', '#262b27'], '#1a1a1a': ['metal', steel], '#101010': ['metal', '#3d463f'], '#1b1b1b': ['block', '#6d685e'], '#202020': ['block', '#6d685e'], '#0b0b0b': ['metal', '#2c2a27'], '#151515': ['metal', '#3a3733'], '#2b2b2b': ['metal', '#39413b'], '#0a0a0a': ['metal', '#22201d'], '#444444': ['metal', '#5d5a52'], '#e4e4e4': ['wood', '#a07a4c'], '#d7263d': ['metal', ORANGE], '#2c2c2c': ['cork', '#a0764e'], '#5e101c': ['metal', '#2b2824'], '#4d4d4d': ['metal', steel], '#3c3c3c': ['block', '#6d685e'] },
  pal: { red: ['#e8dcc0', '#1d1a15'], white: ['#e8dcc0', '#1d1a15'], film: ['#1d1a15', '#e8dcc0'], title: ['#1d1a15', '#e8b45a'], screen: ['#1d1a15', '#e8dcc0', ORANGE], plinth: ['#e8dcc0', '#1d1a15', '#a23c12'], wall: ['#1d1a15', '#e8dcc0', '#e8b45a'], door: ['#1d1a15', '#000', '#e8dcc0'] } };
})();

export const AUTOPSY_SIZE = { WX: 14, CEIL: 5.4, NAVE: 1.7, ROWGAP: 3.4, NORTH: -8.6 };

export const AUTOPSY_LOOK = (() => {
const H = Math.PI / 2, font = '"Special Elite","Courier New",monospace', black = '"Inter Tight",Helvetica,Arial,sans-serif', UFO = /\bufos?\b|saucer|alien|roswell|disinformation/, CIA = /\bcia\b|covert|secrecy/, FILM = /hollywood|propaganda|conspiracy film|spectacle/;
return { font, file: ['Special Elite', 'special-elite.woff2'], weight: 400, big: .84, fog: '#07090b', near: 12, far: 46, sky: ['#b9c6d4', '#343941', 1.15], sun: .2, tint: [.96, 1, 1],
  paint: { '#3b3b3b': ['metal', '#59616a'], '#777777': ['metal', '#8f9aa5'], '#141414': ['metal', '#22262b'], '#2a2a2a': ['metal', '#3a4047'], '#0d0d0d': ['metal', '#1b1e22'], '#1a1a1a': ['metal', '#4a525b'], '#101010': ['metal', '#262a2f'], '#1b1b1b': ['block', '#3a4046'], '#202020': ['block', '#3a4046'], '#0b0b0b': ['metal', '#15181b'], '#151515': ['metal', '#25292e'], '#2b2b2b': ['metal', '#2b3036'], '#0a0a0a': ['metal', '#14171a'], '#444444': ['metal', '#4c545c'], '#e4e4e4': ['wood', '#9c8260'], '#d7263d': ['metal', '#b3202e'], '#2c2c2c': ['cork', '#a0764e'], '#5e101c': ['metal', '#1b1e22'], '#4d4d4d': ['metal', '#59616a'], '#3c3c3c': ['block', '#3a4046'] },
  pal: { red: ['#b3202e', '#ffffff'], white: ['#e9e6dc', '#16181a'], film: ['#16181a', '#e9e6dc'], title: ['#101315', '#9ff0c0'], screen: ['#101315', '#e9e6dc', '#b3202e'], plinth: ['#e9e6dc', '#16181a', '#b3202e'], wall: ['#101315', '#e9e6dc', '#9ff0c0'], door: ['#3a1016', '#000', '#d9c08a'] } };
})();

export const YARD_SIZE = { WX: 14, CEIL: 4.5, NAVE: 1.7, ROWGAP: 3.4, NORTH: -27, plinth: [3, -23.4] };

export const YARD_LOOK = (() => {
return { font: '"Stardos Stencil",' + inter, file: ['Stardos Stencil', 'stardos-stencil.woff2'], weight: 400, big: .95, fog: '#0b101c', near: 18, far: 62, sky: ['#a9bbdf', '#2b251f', 1.15], sun: .35, tint: [1, .95, .88], open: 1, wallH: 2.3,
  paint: { '#1b1b1b': ['wood', '#6b4a33'], '#202020': ['wood', '#5d4534'], '#0b0b0b': ['plain', '#000000'] } };
})();

export const LAWN_SIZE = { WX: 12.5, CEIL: 4.5, NAVE: 1.7, ROWGAP: 3.4, NORTH: -10, plinth: [3, -6.6] };

export const LAWN_LOOK = (() => {
return { font: '"Permanent Marker",' + inter, file: ['Permanent Marker', 'permanent-marker.woff2'], weight: 400, big: .9, fog: '#2a2140', near: 14, far: 50, sky: ['#ffc59a', '#2c3a2a', 1.25], sun: .5, tint: [1, .95, .9], open: 1, wallH: 2.1 };
})();

export const STATION_SIZE = { WX: 11, CEIL: 4.5, NAVE: 1.7, ROWGAP: 3.4, NORTH: -23.6, plinth: [3.1, -21.9], bays: {          // side, near end, far end
  ww2: [-1, -1.2, -7.9], vietnam: [-1, -7.9, -14.7], cuba: [-1, -14.7, -22.2], japan: [1, -1.2, -11.6], coldwar: [1, -11.6, -17.5], bush: [1, -17.5, -22.2] } };

export const CORE = 9.8, WING = { WX: 24, CEIL: 4.5, NAVE: 1.7, ROWGAP: 3.4, wings: 1 };
