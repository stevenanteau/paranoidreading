/* Who you are in the library: three invented characters, each with a face for the status bar and hands for the view.
   Everything is drawn here as smooth shapes, then shrunk to a few dozen pixels and dithered down to a small set of tones. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function pixels(w, h, draw, steps = 9) {
  const K = 8, big = document.createElement('canvas'); big.width = w * K; big.height = h * K; const g = big.getContext('2d'); g.scale(K, K); g.lineCap = g.lineJoin = 'round'; draw(g);
  let src = big; for (let k = K / 2; k >= 1; k /= 2) { const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(src, 0, 0, c.width, c.height); src = c; }
  const q = src.getContext('2d'), im = q.getImageData(0, 0, w, h), d = im.data, s = 255 / steps;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, t = (BAYER[y % 4 * 4 + x % 4] / 16 - .47) * s * .8; if (d[i + 3] < 120) { d[i + 3] = 0; continue; } d[i + 3] = 255; for (let k = 0; k < 3; k++) d[i + k] = Math.round((d[i + k] + t) / s) * s; }
  q.putImageData(im, 0, 0); return src;
}
/* drawing helpers: a path of points, each [x, y] or a curve [cx, cy, x, y] */
const path = (g, P) => { g.beginPath(); P.forEach((p, i) => i ? p.length === 4 ? g.quadraticCurveTo(...p) : p.length === 6 ? g.bezierCurveTo(...p) : g.lineTo(...p) : g.moveTo(...p)); };
const fill = (g, c, P) => { path(g, P); g.closePath(); g.fillStyle = c; g.fill(); };
const line = (g, c, w, P) => { path(g, P); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
const oval = (g, c, x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fillStyle = c; g.fill(); };
const ramp = (g, x0, y0, x1, y1, ...C) => { const r = g.createLinearGradient(x0, y0, x1, y1); C.forEach((c, i) => r.addColorStop(i / (C.length - 1), c)); return r; };
const glow = (g, x, y, r, c) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };

/* a head on a 56 by 60 field. t turns it (-1 left, 1 right), m is the mood: idle, grin, shock, read */
function mouth(g, m, x, y, w, lip, t) {
  if (m === 'grin') { fill(g, '#2a0d0c', [[x - w, y - 1.2], [x, y + .6, x + w, y - 1.6], [x + w * .6, y + 4.2, x, y + 4], [x - w * .7, y + 3.8, x - w, y - 1.2]]); fill(g, '#efe9dc', [[x - w * .8, y - .5], [x, y + 1, x + w * .8, y - .8], [x + w * .5, y + 2.3, x, y + 2.4], [x - w * .5, y + 2.2, x - w * .8, y - .5]]); }
  else if (m === 'shock') { oval(g, lip, x, y + 1.3, w * .56, 3.3); oval(g, '#230a0a', x, y + 1.3, w * .4, 2.4); }
  else { line(g, '#4a1f18', 1.1, [[x - w * .8, y + .5], [x + t, y - .5, x + w * .85, y - .2]]); line(g, lip, 1, [[x - w * .4, y + 2], [x, y + 2.7, x + w * .45, y + 1.8]]); }
}
const CAST = {
  spook: { name: 'The Spook', line: 'Dark glasses, no business card. He was never here.',
    face(g, t, m) {
      const f = t * 3.2, d = m === 'read' ? 2 : 0, up = m === 'shock' ? -1.5 : 0;
      fill(g, ramp(g, 8, 50, 48, 60, '#3a3d44', '#17181c'), [[3, 60], [6, 50, 19, 47], [37, 47], [50, 50, 53, 60]]);
      fill(g, ramp(g, 20, 40, 38, 50, '#a8765a', '#5e3a2a'), [[21, 38], [36, 38], [37, 50], [28, 55], [20, 50]]);
      fill(g, '#eceae4', [[19, 46], [28, 54], [37, 46], [39, 51], [30, 60], [26, 60], [17, 51]]); fill(g, '#121214', [[26.4, 53], [29.6, 53], [31, 60], [25, 60]]);
      for (const s of [-1, 1]) oval(g, s < 0 ? '#c08a6a' : '#7c4d38', 28 + s * 13.4 - f * .4, 28 + d, 2.4, 4.4);
      fill(g, ramp(g, 14, 20, 43, 34, '#e2b08c', '#c58c69', '#7b4b36'), [[15, 20], [14, 32, 17.5, 38], [20, 45, 25 + f * .3, 47.5], [31 + f * .3, 47.5], [36.5, 45, 39, 38], [42, 32, 41, 20], [40, 7, 28, 7], [16, 7, 15, 20]]);
      fill(g, 'rgba(90,45,30,.45)', [[38, 34], [34, 40, 32 + f, 46.5], [36.5, 45, 39, 38]]); fill(g, 'rgba(80,40,26,.35)', [[17, 35], [20, 38, 21, 44], [18, 41, 16.4, 36]]);
      fill(g, ramp(g, 14, 4, 40, 16, '#4a4038', '#17130f'), [[13.6, 24], [12, 6, 27, 4], [43, 3, 42.4, 24], [40, 20, 39.5, 14], [30, 15, 20 + f, 11], [17, 14, 15.6, 18]]); line(g, '#75675a', .7, [[19 + f, 9.5], [27, 5.5, 37, 8]]);
      const y = 24 + d + up;                                                       // the glasses
      line(g, '#0a0a0c', 1.6, [[14.5 - f * .3, y - 1], [18 + f, y - 1]]); line(g, '#0a0a0c', 1.6, [[41.5 - f * .3, y - 1], [38 + f, y - 1]]);
      for (const s of [-1, 1]) { const x = 28 + f + s * 6.3; fill(g, '#050507', [[x - 5.7, y - 2.9], [x + 5.7, y - 2.9], [x + 5.9, y + 3.6, x + 1.5, y + 4.6], [x - 5.6, y + 5, x - 5.7, y - 2.9]]); fill(g, 'rgba(150,175,205,.75)', [[x - 4.2, y - 1.8], [x - .6, y - 1.8], [x - 3, y + 2], [x - 4.3, y + 1]]); }
      line(g, '#0a0a0c', 1.3, [[26.5 + f, y - 1.2], [28 + f, y - 2, 29.5 + f, y - 1.2]]);
      fill(g, ramp(g, 26, 26, 32, 34, '#eebd99', '#8f5a42'), [[27 + f, 27 + d], [29.4 + f, 27 + d], [31.4 + f * 1.3, 34 + d], [28 + f * 1.3, 35.6 + d, 25.4 + f * 1.2, 34 + d]]); line(g, '#6d3f2c', .9, [[31 + f * 1.1, 29 + d], [32 + f * 1.3, 34 + d], [29.5 + f * 1.3, 35.4 + d]]);
      mouth(g, m, 28 + f * 1.1, 39.5 + d * .7, 5.4, '#8c4c3c', t);
      g.strokeStyle = '#cfcfc6'; g.lineWidth = .9; g.beginPath(); for (let i = 0; i < 26; i++) { const a = i / 25, x = 41.6 - f * .4 + Math.sin(i * 1.7) * 1 - a * 1.5, yy = 31 + a * 17; i ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke();   // earpiece
    } },
  bagman: { name: 'The Bagman', line: 'Vice squad, 1953. Bad knees, worse friends.',
    face(g, t, m) {
      const f = t * 3.2, d = m === 'read' ? 1.6 : 0, up = m === 'shock' ? -1.6 : 0;
      fill(g, ramp(g, 8, 48, 50, 60, '#8a6a48', '#3b2a1b'), [[1, 60], [4, 49, 18, 46], [38, 46], [52, 49, 55, 60]]);
      fill(g, ramp(g, 18, 40, 40, 50, '#b07a5c', '#5c3626'), [[19, 38], [38, 38], [39, 50], [28, 56], [18, 50]]);
      fill(g, '#dcd6c6', [[17, 46], [26, 55], [24, 60], [14, 53]]); fill(g, '#b9b2a2', [[39, 46], [31, 55], [33, 60], [42, 53]]); fill(g, '#8e1c2a', [[26, 56], [31, 55.4], [32, 60], [25.4, 60]]);
      for (const s of [-1, 1]) oval(g, s < 0 ? '#c68a68' : '#79472f', 28 + s * 14.6 - f * .4, 29 + d, 2.6, 4.6);
      fill(g, ramp(g, 13, 20, 44, 36, '#e0a680', '#c08058', '#703f2a'), [[14, 18], [12.6, 32, 14.6, 39], [17, 46.5, 24 + f * .3, 49.5], [33 + f * .3, 49.5], [39.5, 46.5, 41.6, 39], [43.6, 32, 42, 18]]);
      fill(g, 'rgba(52,40,36,.46)', [[14, 36], [20, 38, 23 + f, 35.6], [33 + f, 35.6], [37, 38, 42, 36], [41.6, 40], [39, 46.5, 33, 49.5], [24, 49.5], [17, 46.5, 14.6, 39]]);          // stubble
      const y = 26.5 + d + up;
      for (const s of [-1, 1]) { const x = 28 + f + s * 6; oval(g, '#6b3a28', x, y + .6, 4.4, 2.9); oval(g, '#e8dfd0', x, y + .5, 3, m === 'shock' ? 2.3 : 1.3); oval(g, '#1b1410', x + t * 1.4, y + .6 + d * .2, 1.25, m === 'shock' ? 1.3 : 1.25); line(g, '#a9714f', .9, [[x - 3.4, y + 3.3], [x, y + 4.4, x + 3.2, y + 3.2]]); line(g, '#2c1c13', 1.9, [[x - 4, y - 2.4 + (s > 0 ? .9 : -.3) + up], [x + 4, y - 2.4 + (s > 0 ? -.3 : .9) + up]]); }
      fill(g, ramp(g, 24, 28, 33, 36, '#e9b18a', '#84492f'), [[26.6 + f, 26 + d], [29.6 + f, 26 + d], [31 + f, 30 + d], [32.8 + f * 1.3, 35 + d], [28.4 + f * 1.3, 37.6 + d, 24 + f * 1.2, 35 + d], [26.9 + f, 30.6 + d]]); line(g, '#74402b', .8, [[27 + f, 30.2 + d], [30 + f, 29.4 + d]]);
      line(g, '#dba589', .9, [[37 + f * .6, 31], [39 + f * .5, 38]]);
      mouth(g, m, 28 + f * 1.1, 41.5 + d * .6, 6, '#8d4a38', t);
      if (m !== 'shock') { const x = 33 + f * 1.1, yy = 42 + d * .6; line(g, '#eee8da', 1.7, [[x, yy], [x + 7, yy + 2.2]]); line(g, '#ff8a2a', 1.8, [[x + 7, yy + 2.2], [x + 7.9, yy + 2.5]]); g.globalAlpha = .7; line(g, '#9b9b9b', 1, [[x + 8.4, yy], [x + 12, yy - 6, x + 8.6, yy - 11], [x + 5, yy - 17, x + 10, yy - 23]]); g.globalAlpha = 1; }
      fill(g, 'rgba(30,14,8,.5)', [[13, 19], [43, 19], [42, 24.5 + up], [28 + f, 22.6 + up, 14, 24.5 + up]]);                                                                 // the hat
      fill(g, ramp(g, 14, 2, 44, 16, '#8b7152', '#5f4a34', '#2f2317'), [[14.4, 17 + up], [13.6, 3 + up, 21, 2.4 + up], [25, 1.6 + up, 28, 4 + up], [32, 1.4 + up, 36, 2.6 + up], [43, 4 + up, 42, 17 + up]]); line(g, '#3c2d1e', 1.2, [[28, 4 + up], [27, 8 + up, 28.4, 11 + up]]);
      fill(g, '#1a1410', [[14.2, 12.6 + up], [28, 16 + up, 42.2, 12.6 + up], [42, 17.5 + up], [28, 20.4 + up, 14.3, 17.5 + up]]); fill(g, ramp(g, 4, 14, 52, 22, '#9c8060', '#6b543c', '#33261a'), [[4 + f * .5, 17 + up], [14, 16 + up], [28, 20.6 + up, 42, 16 + up], [52 + f * .5, 17 + up], [47, 23 + up, 28 + f * .6, 23.4 + up], [9, 23 + up, 4 + f * .5, 17 + up]]);
    } },
  stringer: { name: 'The Stringer', line: 'Scandal sheet photographer. Everyone has a price, she has the negatives.',
    face(g, t, m) {
      const f = t * 3.2, d = m === 'read' ? 2 : 0, up = m === 'shock' ? -1.5 : 0;
      fill(g, ramp(g, 10, 6, 48, 46, '#a5482c', '#6d2618', '#2e0f0b'), [[9, 30], [6, 8, 21, 4], [40, -1, 46, 14], [51, 26, 47, 38], [45, 47, 38, 46], [18, 46], [8, 46, 9, 30]]);
      fill(g, ramp(g, 8, 48, 50, 60, '#c9b48c', '#6d5b3e'), [[5, 60], [8, 51, 20, 48], [36, 48], [48, 51, 51, 60]]);
      fill(g, ramp(g, 22, 38, 36, 50, '#c8957a', '#754735'), [[23, 38], [34, 38], [35, 50], [28, 57], [21.6, 50]]); fill(g, '#e0cda6', [[20, 46.5], [27.6, 58], [22, 60], [13, 52]]); fill(g, '#8c7650', [[36.4, 46.5], [29, 58], [35, 60], [43, 52]]);
      fill(g, ramp(g, 15, 18, 41, 34, '#f3cdb2', '#dba588', '#93604a'), [[16, 18], [15, 31, 18, 37], [21, 44, 26.4 + f * .3, 47], [30 + f * .3, 47], [35.6, 44, 38.4, 37], [41, 31, 40, 18], [38, 8, 28, 8], [18, 8, 16, 18]]);
      fill(g, 'rgba(120,62,44,.36)', [[37.6, 33], [34, 40, 30 + f, 46.6], [35.6, 44, 38.4, 37]]); oval(g, 'rgba(210,90,80,.3)', 20 + f * .7, 34 + d, 3, 2);
      fill(g, ramp(g, 12, 4, 44, 20, '#d0684a', '#8b341f', '#40150d'), [[12.6, 28], [11, 10, 24, 6], [39, 2, 43.4, 16], [44.4, 24, 42, 30], [41, 20, 35, 15], [27, 19, 19 + f * .4, 15], [16, 20, 12.6, 28]]); line(g, '#e78d6a', .9, [[16, 15], [21, 8, 30, 8.4]]); line(g, '#b9533a', .9, [[10.5, 32], [11, 40, 15, 43.5]]); line(g, '#ab4a33', .8, [[33, 7.6], [40, 9, 42, 18]]);
      const y = 25 + d + up;
      for (const s of [-1, 1]) { const x = 28 + f + s * 6.1; fill(g, '#0b0708', [[x - s * 4.6, y - 2], [x + s * 4, y - 3.1], [x + s * 7.6, y - 5.4], [x + s * 6.6, y + 3.4, x + s * .6, y + 4.3], [x - s * 5, y + 4, x - s * 4.6, y - 2]]); fill(g, 'rgba(165,150,190,.72)', [[x - 3, y - 1.2], [x + .2, y - 1.5], [x - 1.8, y + 2.1], [x - 3.2, y + 1.3]]); oval(g, '#e9e2d6', x + s * 5.9, y - 3.5, .7, .7); }
      line(g, '#0b0708', 1.3, [[26.2 + f, y - 1], [28 + f, y - 2, 29.8 + f, y - 1]]);
      fill(g, ramp(g, 26, 27, 31, 35, '#f8d6bd', '#b27860'), [[27.4 + f, 28 + d], [28.8 + f, 28 + d], [30.4 + f * 1.3, 34 + d], [28 + f * 1.3, 35.4 + d, 26.2 + f * 1.2, 34 + d]]); line(g, '#a0644f', .8, [[30 + f * 1.1, 30 + d], [30.9 + f * 1.3, 34 + d], [28.6 + f * 1.3, 35.2 + d]]);
      const x = 28 + f * 1.1, yy = 39.4 + d * .7;
      if (m === 'idle' || m === 'read') { fill(g, '#b3121f', [[x - 4.6, yy], [x - 1.6, yy - 2, x, yy - 1], [x + 1.6, yy - 2, x + 4.8, yy - .5], [x + 1.6, yy + 3.6, x, yy + 3.2], [x - 2, yy + 3.2, x - 4.6, yy]]); line(g, '#5c0a12', .8, [[x - 4, yy + .2], [x, yy + .9, x + 4.2, yy - .2]]); } else { if (m === 'grin') fill(g, '#b3121f', [[x - 6, yy - 1.8], [x, yy - .6, x + 6, yy - 2.2], [x + 3.6, yy + 5.4, x, yy + 5.2], [x - 4, yy + 5, x - 6, yy - 1.8]]); mouth(g, m, x, yy + .2, 5, '#b3121f', t); }
      for (const s of [-1, 1]) oval(g, '#f2eee4', 28 + s * 12.3 - f * .5, 38 + d * .6, 1.3, 1.5);
    } }
};
/* hands, on a 132 by 96 field that sits on the status bar */
const fist = (g, x, y, A, B, C) => { fill(g, ramp(g, x - 16, y - 8, x + 18, y + 20, A, B, C), [[x - 15, y + 2], [x - 15, y - 9, x - 5, y - 10], [x + 10, y - 11, x + 16, y - 3], [x + 19, y + 9, x + 14, y + 19], [x + 2, y + 24, x - 10, y + 19], [x - 16, y + 12, x - 15, y + 2]]); for (let i = 0; i < 4; i++) { const k = x - 11 + i * 7.3; fill(g, ramp(g, k - 3, y - 9, k + 5, y + 5, A, B, C), [[k - 3.6, y - 3], [k - 3.6, y - 11 + i % 3, k, y - 11 + i % 3], [k + 3.8, y - 11 + i % 3, k + 3.8, y - 3], [k + 3.6, y + 5, k, y + 5.4], [k - 3.6, y + 5, k - 3.6, y - 3]]); line(g, C, .9, [[k + 3.8, y - 5], [k + 3.6, y + 3]]); } };
const HANDS = {
  spook(g) {                                                                       // a black glove and a long torch, seen from behind
    glow(g, 50, 16, 26, 'rgba(255,244,200,.0)');
    fill(g, ramp(g, 40, 10, 66, 16, '#8d9096', '#3c3e44', '#101114'), [[37, 7], [49, 1, 62, 5], [64, 20], [58, 27, 43, 24]]); line(g, '#b9bcc2', 1.2, [[38, 8], [49, 2.4, 61, 6]]); fill(g, '#fff3c4', [[38.6, 6.6], [49, 1.4, 60.6, 5], [50, 3.4, 38.6, 6.6]]);
    fill(g, ramp(g, 44, 30, 74, 40, '#6c6f76', '#2b2d32', '#0c0d0f'), [[44, 22], [60, 24], [84, 74], [68, 82]]); for (let i = 0; i < 5; i++) line(g, '#0a0b0c', .9, [[46 + i * 3.2, 28 + i * 6.6], [62 + i * 3.2, 29 + i * 6.6]]);
    fill(g, ramp(g, 60, 60, 124, 96, '#3b3e46', '#1c1e23', '#08090a'), [[70, 66], [92, 58], [130, 96], [74, 96]]); fill(g, '#e9e7e0', [[67, 66], [91, 55], [96, 61], [71, 73]]);
    fist(g, 72, 48, '#5a5d64', '#26282d', '#0b0c0e'); line(g, '#7e828a', .9, [[60, 42], [64, 39]]);
  },
  bagman(g) {                                                                      // a paper bag, and what is in it
    for (const [x, y, r] of [[44, 12, -.25], [56, 7, -.05], [68, 12, .22]]) { g.save(); g.translate(x, y); g.rotate(r); fill(g, ramp(g, -8, 0, 8, 30, '#a9bd92', '#5f7a55'), [[-8, 0], [8, 0], [8, 34], [-8, 34]]); line(g, '#3d5238', 1, [[-6, 2.4], [6, 2.4], [6, 30], [-6, 30], [-6, 2.4]]); oval(g, '#3d5238', 0, 12, 3.4, 4.4); oval(g, '#8ba57a', 0, 12, 2, 2.8); g.restore(); }
    fill(g, ramp(g, 30, 30, 86, 60, '#c39a66', '#98713f', '#523a1e'), [[33, 27], [39, 24], [45, 28], [52, 24.5], [60, 28], [67, 24], [74, 28], [80, 26], [84, 96], [30, 96]]); line(g, '#6e5029', 1.1, [[42, 30], [44, 50, 40, 74]]); line(g, '#d8b27c', 1, [[49, 31], [50, 44, 47, 58]]); line(g, '#543b1d', 1.2, [[70, 31], [66, 52, 71, 80]]); fill(g, 'rgba(60,40,20,.35)', [[33, 62], [56, 56, 83, 64], [84, 96], [30, 96]]);
    fill(g, ramp(g, 70, 70, 126, 96, '#8d6c49', '#5b432c', '#281c11'), [[80, 78], [100, 66], [132, 92], [132, 96], [78, 96]]); fill(g, '#ddd7c7', [[79, 78], [99, 64], [104, 70], [84, 85]]);
    g.save(); g.translate(76, 62); g.rotate(-.35); fist(g, 0, 0, '#eab48e', '#bd7c56', '#713f29'); oval(g, '#e0b445', 10.6, -2, 3.8, 1.5); g.restore();
  },
  stringer(g) {                                                                    // a press camera with a flash dish
    fill(g, ramp(g, 78, 20, 90, 20, '#8b8d92', '#2c2d30'), [[84, 28], [91, 28], [91, 80], [84, 80]]);
    oval(g, '#2c2d31', 88, 18, 17, 17); oval(g, ramp(g, 74, 4, 102, 34, '#f0f2f4', '#9ba0a6', '#4b4e54'), 87, 17, 15, 15); oval(g, ramp(g, 78, 8, 98, 28, '#c9cdd2', '#70757c'), 87.6, 18, 9.6, 9.6); oval(g, '#fff6d8', 86.6, 16.6, 4, 4.6);
    fill(g, ramp(g, 22, 34, 82, 92, '#4b4d52', '#26272b', '#101113'), [[24, 38], [26, 34, 30, 34], [76, 34], [80, 34, 81, 38], [82, 96], [23, 96]]); line(g, '#9a9da3', 1.2, [[26, 37], [78, 37]]); fill(g, '#0a0a0b', [[34, 46], [70, 46], [70, 82], [34, 82]]); fill(g, ramp(g, 34, 46, 70, 82, '#5d7480', '#2e3b43'), [[37, 49], [67, 49], [67, 79], [37, 79]]); fill(g, 'rgba(225,240,245,.3)', [[40, 52], [52, 52], [41, 70]]);
    fill(g, '#1a1b1d', [[42, 26], [60, 26], [60, 35], [42, 35]]); fill(g, '#66686d', [[44, 28], [58, 28], [58, 30], [44, 30]]);
    fill(g, ramp(g, 88, 70, 130, 96, '#d6c196', '#a08a60', '#5b4a2e'), [[92, 80], [110, 68], [132, 88], [132, 96], [88, 96]]); g.save(); g.translate(88, 62); g.rotate(-.3); g.scale(.86, .86); fist(g, 0, 0, '#f6d2b8', '#d59e81', '#8d5a45'); for (let i = 0; i < 4; i++) oval(g, '#c01626', -11.4 + i * 7.3, -8.4 + i % 3, 2.3, 2.5); g.restore();
    g.save(); g.translate(20, 70); g.rotate(1.1); g.scale(.7, .7); fist(g, 0, 0, '#f0caae', '#c68f73', '#7f4e3b'); for (let i = 0; i < 4; i++) oval(g, '#b01422', -11.4 + i * 7.3, -8.4 + i % 3, 2.3, 2.5); g.restore(); fill(g, ramp(g, 0, 80, 24, 96, '#cdb78c', '#77643f'), [[0, 90], [10, 78], [26, 92], [26, 96], [0, 96]]);
  }
};
const cache = {};
export const WHO = Object.keys(CAST), cast = CAST;
export const FW = 56, FH = 60;
export const face = (who, t = 0, m = 'idle') => cache[who + t + m] ||= pixels(FW, FH, g => CAST[who].face(g, t, m));
export const hands = who => cache[who] ||= pixels(132, 96, HANDS[who]);
export const show = (el, im) => { if (el.im === im) return; el.im = im; el.width = im.width; el.height = im.height; el.getContext('2d').drawImage(im, 0, 0); };
