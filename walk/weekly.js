/* The weekly reading: one short text by Marx, Lenin or Debord a week, all free to read online. Dates are the day each week starts.
   Each line is [date, author, work, part, pages, link, what it is]. Nothing is copied here; the links go to the archives that host the texts. */
import * as T from './three.module.min.js';
const M = 'https://www.marxists.org/archive/marx/works/', L = 'https://www.marxists.org/archive/lenin/works/', C = M + '1867-c1/ch', D = 'https://www.bopsecrets.org/SI/', S = D + 'debord/', N = 'https://theanarchistlibrary.org/library/guy-debord-comments-on-the-society-of-the-spectacle';
export const WEEKS = [
  ['2027-01-01', 'Lenin', 'The Three Sources and Three Component Parts of Marxism', '', 5, L + '1913/mar/x01.htm', 'The whole system on a few pages: German philosophy, English economics, French socialism. The best place to start.'],
  ['2027-01-08', 'Marx', 'Estranged Labour', 'from the 1844 Manuscripts', 10, M + '1844/manuscripts/labour.htm', 'Why work can feel like it belongs to someone else, and what that does to a person.'],
  ['2027-01-15', 'Marx', 'Capital, Volume 1', 'Chapter 1, sections 1 and 2', 9, C + '01.htm', 'It starts with a single commodity. Use value, exchange value, and the labour hidden in both.'],
  ['2027-01-22', 'Marx', 'Capital, Volume 1', 'Chapter 1, section 3, the form of value', 17, C + '01.htm', 'How twenty yards of linen and a coat turn, step by step, into money. Slow going, and worth it.'],
  ['2027-01-29', 'Marx', 'Capital, Volume 1', 'Chapter 1, section 4, the fetishism of commodities', 8, C + '01.htm', 'The strange part. Relations between people start to look like relations between things.'],
  ['2027-02-05', 'Marx and Engels', 'The Communist Manifesto', 'Part I', 23, M + '1848/communist-manifesto/index.htm', 'The rise of the bourgeoisie, told with something close to awe, and the class it creates to replace it.'],
  ['2027-02-12', 'Marx and Engels', 'The Communist Manifesto', 'Parts II to IV', 18, M + '1848/communist-manifesto/index.htm', 'The programme, the answers to critics, and short shrift for every rival kind of socialism.'],
  ['2027-02-19', 'Debord', 'Report on the Construction of Situations', 'the first three sections, to \u201cThe Role of Minority Tendencies\u201d', 9, D + 'report.htm', 'What went wrong with Futurism, Dada and Surrealism, as the Situationists get ready to begin.'],
  ['2027-02-26', 'Debord', 'Report on the Construction of Situations', 'the last three sections, from \u201cPlatform for a Provisional Opposition\u201d', 9, D + 'report.htm', 'The proposal: stop making works of art and start making moments of life.'],
  ['2027-03-05', 'Marx', 'Theses on Feuerbach', 'with selections from The German Ideology, Part I', 18, M + '1845/theses/index.htm', 'Eleven notes, the last of them famous. Then the first long sketch of history from the ground up.'],
  ['2027-03-12', 'Marx', 'Preface to A Contribution to the Critique of Political Economy', '', 4, M + '1859/critique-pol-economy/preface.htm', 'Base and superstructure in one dense page. Nearly everyone who argues about Marx is arguing about this.'],
  ['2027-03-19', 'Marx', 'Wage Labour and Capital', '', 22, M + '1847/wage-labour/index.htm', 'Lectures given to workers, and the plainest account he wrote of what a wage is.'],
  ['2027-03-26', 'Everyone', 'Catch up week', '', 0, '', 'Nothing new this week. Finish what you skipped, or read the fetishism section again.'],
  ['2027-04-02', 'Marx', 'Capital, Volume 1', 'Chapter 2, and chapter 3, section 1', 12, C + '02.htm', 'Owners meet at the market, and gold steps forward to measure everything.'],
  ['2027-04-09', 'Marx', 'Capital, Volume 1', 'Chapter 3, sections 2 and 3', 25, C + '03.htm', 'Money in motion: buying, selling, hoarding, owing.'],
  ['2027-04-16', 'Marx', 'Capital, Volume 1', 'Chapters 4, 6 and 7', 27, C + '04.htm', 'Where profit comes from. He finds the one commodity that makes more value than it costs.'],
  ['2027-04-23', 'Debord', 'Theory of the D\u00e9rive', 'with Introduction to a Critique of Urban Geography', 9, D + '2.derive.htm', 'Two short pieces on drifting through a city and noticing what it does to you. Read them, then go for a walk.'],
  ['2027-04-30', 'Marx', 'Capital, Volume 1', 'Chapter 10, The Working Day, sections 1 to 3, 5 and 7', 24, C + '10.htm', 'Factory reports, exhausted children and the long fight over the clock. Capital at its angriest.'],
  ['2027-05-07', 'Marx', 'The Eighteenth Brumaire of Louis Bonaparte', 'Chapters 1 and 2', 16, M + '1852/18th-brumaire/index.htm', 'A revolution dresses up in old costumes. His best writing, line by line.'],
  ['2027-05-14', 'Marx', 'The Eighteenth Brumaire of Louis Bonaparte', 'Chapters 3 and 4', 18, M + '1852/18th-brumaire/index.htm', 'The parties of order trip over one another while a nobody waits.'],
  ['2027-05-21', 'Marx', 'The Eighteenth Brumaire of Louis Bonaparte', 'Chapter 5', 13, M + '1852/18th-brumaire/index.htm', 'Sausages, champagne and the army. How a president buys a coup.'],
  ['2027-05-28', 'Marx', 'The Eighteenth Brumaire of Louis Bonaparte', 'Chapters 6 and 7', 25, M + '1852/18th-brumaire/index.htm', 'The coup itself, and who was really behind him.'],
  ['2027-06-04', 'Debord', 'Comments on the Society of the Spectacle', 'Sections 1 to 11', 30, N, 'Twenty years on, he says it got worse. Secrecy, experts, and a world run by rumour.'],
  ['2027-06-11', 'Debord', 'Comments on the Society of the Spectacle', 'Sections 12 to 23', 31, N, 'The Mafia, the secret services and the state, and how hard they have become to tell apart.'],
  ['2027-06-18', 'Debord', 'Comments on the Society of the Spectacle', 'Sections 24 to 33', 30, N, 'Surveillance turns on the people doing it. The most paranoid reading on this rack.'],
  ['2027-06-25', 'Marx', 'Capital, Volume 1', 'Chapters 12 to 14', 35, C + '12.htm', 'Cooperation and manufacture: what happens when many hands are put under one roof.'],
  ['2027-07-02', 'Marx', 'Capital, Volume 1', 'Chapter 15, Machinery, sections 1 to 3', 29, C + '15.htm', 'The machine arrives, and the worker becomes the part that can be replaced.'],
  ['2027-07-09', 'Marx', 'Capital, Volume 1', 'Chapter 15, sections 4 to 7 and 10', 27, C + '15.htm', 'Inside the factory, the war between worker and machine, and what it does to the soil.'],
  ['2027-07-16', 'Marx', 'Capital, Volume 1', 'Chapter 25, Accumulation, sections 1 to 3', 19, C + '25.htm', 'Accumulation, and why it always seems to need some people out of work.'],
  ['2027-07-23', 'Marx', 'Capital, Volume 1', 'Chapter 25, sections 4 and 5', 19, C + '25.htm', 'The general law, then the evidence from England and Ireland, house by house.'],
  ['2027-07-30', 'Marx', 'Capital, Volume 1', 'Chapters 26 to 28 and 31 to 33', 32, C + '26.htm', 'The origin story: enclosure, conquest, slavery and debt. It did not begin with thrift.'],
  ['2027-08-06', 'Lenin', 'Imperialism, the Highest Stage of Capitalism', 'Chapters 1 to 3', 30, L + '1916/imp-hsc/index.htm', 'Monopolies, banks, and the point where the two become one thing.'],
  ['2027-08-13', 'Lenin', 'Imperialism, the Highest Stage of Capitalism', 'Chapters 4 to 6', 17, L + '1916/imp-hsc/index.htm', 'Capital goes abroad, and the map is divided up behind it.'],
  ['2027-08-20', 'Lenin', 'Imperialism, the Highest Stage of Capitalism', 'Chapters 7 and 8', 14, L + '1916/imp-hsc/index.htm', 'The definition, in five points, and the rentier states that live off everyone else.'],
  ['2027-08-27', 'Lenin', 'Imperialism, the Highest Stage of Capitalism', 'Chapters 9 and 10', 14, L + '1916/imp-hsc/index.htm', 'The critics answered, and the book placed in history.'],
  ['2027-09-03', 'Marx', 'The Civil War in France', 'Chapters 1 to 4', 21, M + '1871/civil-war-france/ch01.htm', 'Paris, 1871. The government runs to Versailles and the city starts to govern itself.'],
  ['2027-09-10', 'Marx', 'The Civil War in France', 'Chapters 5 and 6, The Paris Commune and The Fall of Paris', 21, M + '1871/civil-war-france/ch05.htm', 'What the Commune did in seventy-two days, and how it was drowned.'],
  ['2027-09-17', 'Lenin', 'The State and Revolution', 'Chapters 1 and 2', 20, L + '1917/staterev/index.htm', 'Written in hiding, weeks before October. What a state is, and whose.'],
  ['2027-09-24', 'Lenin', 'The State and Revolution', 'Chapters 3 and 4', 30, L + '1917/staterev/index.htm', 'The lessons of the Commune, gone over with care. Read it beside the last two weeks.'],
  ['2027-10-01', 'Marx', 'Critique of the Gotha Programme', '', 14, M + '1875/gotha/index.htm', 'Notes in the margin of someone else\u2019s manifesto. The closest he came to describing what comes after.'],
  ['2027-10-08', 'Lenin', 'The State and Revolution', 'Chapter 5, The Withering Away of the State', 13, L + '1917/staterev/index.htm', 'How a state is supposed to wither away. Judge for yourself.'],
  ['2027-10-15', 'Lenin', 'The State and Revolution', 'Chapter 6, The Vulgarisation of Marxism', 12, L + '1917/staterev/index.htm', 'Old comrades are taken apart. The next chapter was never written, because the revolution got in the way.'],
  ['2027-10-22', 'Lenin', 'What Is to Be Done?', 'Chapter 3, trade union politics', 28, L + '1901/witbd/index.htm', 'Why fighting for better wages is not enough on its own.'],
  ['2027-10-29', 'Lenin', 'What Is to Be Done?', 'Chapter 4, revolutionary organisation', 34, L + '1901/witbd/index.htm', 'Amateurs, professionals and the police. A manual for organising in secret.'],
  ['2027-11-05', 'Marx', 'Capital, Volume 1', 'Chapter 1, section 4, a second time', 8, C + '01.htm', 'The fetishism section again, ten months later. See what has changed.'],
  ['2027-11-12', 'Debord', 'The Society of the Spectacle', 'Theses 1 to 37', 7, S + '1.htm', 'Life as a pile of images. Short paragraphs, each one a small trap.'],
  ['2027-11-19', 'Debord', 'The Society of the Spectacle', 'Theses 38 to 74', 10, S + '2.htm', 'The commodity, which has now finished moving in.'],
  ['2027-11-26', 'Debord', 'The Society of the Spectacle', 'Theses 75 to 111', 15, S + '4.htm', 'The long chapter, on what happened to the workers\u2019 movement.'],
  ['2027-12-03', 'Debord', 'The Society of the Spectacle', 'Theses 112 to 148', 12, S + '4.htm', 'The end of that chapter, then time itself, and who gets to have a history.'],
  ['2027-12-10', 'Debord', 'The Society of the Spectacle', 'Theses 149 to 185', 8, S + '6.htm', 'Holidays, suburbs and motorways: spectacular time and the space built for it.'],
  ['2027-12-17', 'Debord', 'The Society of the Spectacle', 'Theses 186 to 221', 9, S + '8.htm', 'Culture, ideology and the way out, if there is one. The year ends here.']
].map(([date, who, work, part, pages, url, note]) => ({ date, who, work, part, pages, url, note }));
const REAL = WEEKS.filter(w => w.url).length;
export const readable = REAL;
/* the week we are in, or the nearest one */
export const thisWeek = (d = new Date()) => { const t = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; let k = 0; WEEKS.forEach((w, i) => { if (w.date <= t) k = i; }); return k; };
const day = d => new Date(d + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
/* what to read, in full: Marx, Capital, Volume 1, Chapter 1, sections 1 and 2 */
export const reading = w => [w.url ? w.who : '', w.work, w.part].filter(Boolean).join(', ');
export const weekLabel = w => `Week of ${day(w.date)}: ${reading(w)}`;
const PER = Math.ceil(WEEKS.length / 2), X0 = -2.78, PW = .2, AW = .178, AH = .25;
export function weekSpots(h) { const now = thisWeek(); return WEEKS.map((w, i) => { const q = i % PER, t = i < PER ? 1 : 0; return { week: i, kind: 'week', head: weekLabel(w), x: X0 - (PER - 1 - q) * PW - .1, y: .36 + t * .33 + AH / 2 + (i === now ? .035 : 0), z: h.N + .03, ry: 0, nx: 0, nz: 1, w: AW, h: AH }; }); }
/* the rack as one solid block, [x, y, z, w, h, d], so clicks stop at it instead of reaching the shelves behind */
export const rackBlock = h => [X0 - PER * PW / 2, .5, h.N - .075, PER * PW + .16, 2.12, .15];
export function weeklyRack({ real, pile, keep, halo, basic, solid }, id, h) {
  { const [bx, , bz, bw] = rackBlock(h); solid.push([bx - bw / 2, bz - .17, bx + bw / 2, bz + .27]); }
  const wood = id === 'archive' ? ['metal', '#8d9997'] : ['wood', id === 'dungeon' ? '#6a5a50' : '#8a5a3c'], W = PER * PW + .1, x = X0 - PER * PW / 2, z = h.N, list = [], now = thisWeek(), spots = weekSpots(h);
  list.push([x, .72, z - .075, W, .86, .03, ...wood]); for (const t of [0, 1]) list.push([x, .34 + t * .33, z - .02, W, .02, .12, ...wood], [x, .375 + t * .33, z + .042, W, .05, .008, ...wood]); for (const s of [-1, 1]) list.push([x + s * W / 2, .72, z - .03, .03, .86, .13, ...wood]); pile(list, false);
  /* every cover on one sheet, and every pamphlet in one mesh */
  const cw = 150, ch = 210, cols = 9, rows = Math.ceil(WEEKS.length / cols), c = document.createElement('canvas'); c.width = cw * cols * 2; c.height = ch * rows * 2; const g = c.getContext('2d'), tone = { Lenin: ['#b3182a', '#fff3e0'], Marx: ['#e9e3d2', '#17140f'], 'Marx and Engels': ['#e9e3d2', '#17140f'], Debord: ['#f2c81e', '#111111'], Everyone: ['#2a2d31', '#d8d8d4'] };
  g.scale(2, 2);
  const fit = (t, w, px, max) => { let L; do { g.font = `900 ${px}px "Inter Tight",Helvetica,Arial,sans-serif`; L = []; let cur = ''; for (const k of t.split(' ')) { const n = cur ? cur + ' ' + k : k; if (g.measureText(n).width <= w || !cur) cur = n; else { L.push(cur); cur = k; } } L.push(cur); px--; } while (L.length * px > max || L.some(l => g.measureText(l).width > w)); return [L, px + 1]; };
  WEEKS.forEach((w, i) => { const X = i % cols * cw, Y = Math.floor(i / cols) * ch, [bg, fg] = tone[w.who]; g.fillStyle = bg; g.fillRect(X, Y, cw, ch); g.fillStyle = fg; g.textBaseline = 'top'; { const t = `${day(w.date)}, ${w.who === 'Everyone' ? 'rest' : w.who}`; let z = 17; do { g.font = `800 ${z--}px "Inter Tight",Helvetica,Arial,sans-serif`; } while (g.measureText(t).width > cw - 22); g.fillText(t, X + 11, Y + 12); } g.fillRect(X + 11, Y + 34, cw - 22, 4); const [L, z] = fit(w.work, cw - 22, 22, w.part ? 66 : 110); L.forEach((l, k) => g.fillText(l, X + 11, Y + 45 + k * z * 1.02)); if (w.part) { const [P, q] = fit(w.part[0].toUpperCase() + w.part.slice(1), cw - 22, 15, 46); P.forEach((l, k) => g.fillText(l, X + 11, Y + 115 + k * q * 1.04)); } if (i === now) { g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.strokeRect(X + 4, Y + 4, cw - 8, ch - 8); } });
  const pos = [], uv = [], ix = []; spots.forEach((s, i) => { const u = i % cols / cols, v = 1 - (Math.floor(i / cols) + 1) / rows, du = 1 / cols, dv = 1 / rows, k = i * 4, lean = .03; pos.push(s.x - AW / 2, s.y - AH / 2, s.z, s.x + AW / 2, s.y - AH / 2, s.z, s.x + AW / 2, s.y + AH / 2, s.z - lean, s.x - AW / 2, s.y + AH / 2, s.z - lean); uv.push(u, v, u + du, v, u + du, v + dv, u, v + dv); ix.push(k, k + 1, k + 2, k, k + 2, k + 3); });
  const geo = keep(new T.BufferGeometry()); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(ix); const map = keep(new T.CanvasTexture(c)); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8; real.add(new T.Mesh(geo, basic(id === 'dungeon' ? '#eadccd' : '#ffffff', { map, side: T.DoubleSide }))); halo(spots[now].x, spots[now].y, z + .1, .7, .7, '#ffe2a8', .4);
  /* the sign on top, readable from both sides */
  const sign = document.createElement('canvas'); sign.width = 1800; sign.height = 220; { const g = sign.getContext('2d'), w = WEEKS[now], F = '"Inter Tight",Helvetica,Arial,sans-serif'; g.fillStyle = '#b3182a'; g.fillRect(0, 0, 1800, 220); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.font = `900 72px ${F}`; g.fillText('Weekly reading', 34, 66); let z = 62; do { g.font = `700 ${z--}px ${F}`; } while (g.measureText(weekLabel(w)).width > 1732); g.fillText(weekLabel(w), 34, 158); } const st = keep(new T.CanvasTexture(sign)); st.colorSpace = T.SRGBColorSpace; st.anisotropy = 8; for (const s of [1, -1]) { const m = new T.Mesh(new T.PlaneGeometry(3.1, .379), basic('#ffffff', { map: st })); m.position.set(x, 1.345, z - .075 + s * .016); m.rotation.y = s > 0 ? 0 : Math.PI; real.add(m); } pile([[x, 1.345, z - .075, 3.14, .415, .028, 'plain', '#7d1020']], false);
}
