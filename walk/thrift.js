/* Keeps the building light. Three jobs: shelf covers come in small and sharpen near you, only the nearest lamps are lit,
   and things that never move are drawn together. None of the sets need to know: a thing that starts to move is taken back out by itself. */
import * as T from './three.module.min.js';

/* ---------- covers ----------
   Every sheet of covers has a small copy (small-N.webp). The small ones all load first. The full ones are fetched for the shelves near you,
   and the ones furthest away are let go again. */
export function coverSheets({ count, meshes, floor, eye, size, lite, renderer, said }) {
  const P = [...Array(count)].map(() => ({ d: Infinity })), by = [...Array(count)].map(() => []), MAX = lite ? 6 : 9, aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy()); let busy = 0, last = -1e9, pin = -1;
  for (const m of meshes) by[m.page].push(m);
  const put = a => { const t = P[a].full || P[a].mini; for (const m of by[a]) { m.material.uniforms.map.value = t || null; m.material.uniforms.on.value = t ? 1 : 0; m.tex = t; } };
  const fetch1 = async (u, half) => { const t = await new T.TextureLoader().loadAsync(u); try { await t.image.decode?.(); } catch (e) {} if (half) { const c = document.createElement('canvas'); c.width = c.height = size / 2; c.getContext('2d').drawImage(t.image, 0, 0, size / 2, size / 2); t.image = c; } t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso; return t; };
  const mini = a => P[a].m ||= fetch1(`small-${a}.webp`).then(t => { P[a].mini = t; put(a); }).catch(() => {});
  const full = a => P[a].f ||= (busy++, fetch1(`atlas-${a}.webp`, lite).then(t => { P[a].full = t; put(a); return t; }).catch(() => { P[a].f = null; }).finally(() => { busy--; }));
  const drop = a => { const p = P[a]; p.full.dispose(); p.full = p.f = null; put(a); };
  function near() { const e = eye(); for (const p of P) p.d = Infinity; for (const m of floor().meshes) { let d = Infinity; for (const s of m.userData.slots) { const q = (s.x - e.x) ** 2 + (s.z - e.z) ** 2; if (q < d) d = q; } P[m.page].d = Math.min(P[m.page].d, Math.sqrt(d)); } }
  function tick(now) {
    if (now - last < 300) return; last = now; near(); if (busy > 1) return; { const on = P.map((p, a) => a).filter(a => P[a].full && a !== pin); if (on.length > MAX) { drop(on.sort((a, b) => P[b].d - P[a].d)[0]); return; } }
    const want = P.map((p, a) => a).filter(a => P[a].d < 10 && !P[a].f).sort((a, b) => P[a].d - P[b].d)[0]; if (want == null) return;
    const on = P.map((p, a) => a).filter(a => P[a].full && a !== pin).sort((a, b) => P[b].d - P[a].d);
    if (P.filter(p => p.f).length >= MAX) { if (!on.length || P[on[0]].d < P[want].d + 1.5) return; drop(on[0]); } full(want);
  }
  const first = [...new Set(floor().meshes.map(m => m.page))], rest = P.map((p, a) => a).filter(a => !first.includes(a)); let n = 0;
  const ready = Promise.all(first.map(a => mini(a).then(() => said(++n / first.length)))).then(() => { for (const a of rest) mini(a); });
  return { tick, ready, full, pin: a => { pin = a; }, image: a => { const t = P[a].full || P[a].mini; return t ? t.image : null; }, get loaded() { return P.filter(p => p.full).length; } };
}

/* ---------- lamps ----------
   A room can hang as many lamps as it likes. They keep their place, colour and flicker, and the few that matter from where you stand are shown by a fixed set of real lights. */
export function lampPool(root, max) {
  let lamps = [], pool = []; const at = new T.Vector3(), was = new T.Vector3();
  const seen = o => { for (; o && o !== root; o = o.parent) if (!o.visible) return false; return !!o; };
  return {
    hang(l) { l.isLight = false; lamps.push(l); return l; },
    clear() { for (const p of pool) { root.remove(p.light); p.light.dispose(); } lamps = []; pool = []; },
    ready() { for (let i = 0; i < Math.min(max, lamps.length); i++) { const light = new T.PointLight('#fff', 0, 1, 1.6); root.add(light); pool.push({ light, of: null, k: 0 }); } was.set(1e9, 0, 0); },
    tick(eye, dt) {
      if (!pool.length) return; const jump = eye.distanceTo(was) > 3; was.copy(eye);
      for (const l of lamps) { l.getWorldPosition(at); l.far = (seen(l) ? 0 : 1e6) + Math.hypot(at.x - eye.x, at.z - eye.z) - .55 * (l.distance || 20) - (l.mine ? .8 : 0); }
      const best = new Set(lamps.length > pool.length ? [...lamps].sort((a, b) => a.far - b.far).slice(0, pool.length) : lamps), free = new Set(best); for (const p of pool) free.delete(p.of);
      for (const p of pool) {
        if (!best.has(p.of)) { p.k = jump || !p.of ? 0 : p.k - dt * 3; if (p.k <= 0) { if (p.of) p.of.mine = false; p.of = free.values().next().value || null; p.k = jump ? 1 : 0; if (p.of) { free.delete(p.of); p.of.mine = true; } } } else p.k = Math.min(1, p.k + dt * 3);
        const l = p.of; if (!l) { p.light.intensity = 0; continue; } l.getWorldPosition(p.light.position); root.worldToLocal(p.light.position); p.light.color.copy(l.color); p.light.distance = l.distance; p.light.decay = l.decay; p.light.intensity = l.far > 1e5 ? 0 : l.intensity * Math.max(0, p.k);
      }
    }
  };
}

/* ---------- things that never move ----------
   A little after a room is set, every mesh that has stayed still is copied into a few big ones and hidden. Each frame the originals are compared with
   how they were, and one that has moved, changed or been taken away is shown again and blanked out of the big one. */
export function still(groups, keep) {
  let nodes = [], mats = [], wait = -1, saved = 0;
  const snap = o => { const p = o.position, q = o.quaternion, s = o.scale; return [p.x, p.y, p.z, q.x, q.y, q.z, q.w, s.x, s.y, s.z]; };
  const look = m => [m.color?.r, m.color?.g, m.color?.b, m.emissive?.r, m.emissive?.g, m.emissive?.b, m.emissiveIntensity, m.opacity, m.transparent, m.visible, m.map, m.map?.version];
  const fits = o => o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !Array.isArray(o.material) && !o.material.transparent && o.material.visible && !o.material.isShaderMaterial && !Object.hasOwn(o.material, 'onBeforeCompile') && !Object.hasOwn(o, 'onBeforeRender') && !Object.hasOwn(o, 'onAfterRender') && o.matrixAutoUpdate && !o.geometry.morphAttributes?.position && o.geometry.attributes.normal && o.geometry.attributes.uv && o.geometry.drawRange.count === Infinity && !o.geometry.attributes.color;
  const plain = m => (m.type === 'MeshLambertMaterial' || m.type === 'MeshBasicMaterial') && !m.map && !m.alphaMap && !m.emissiveMap && !m.vertexColors;
  const ver = g => g?.attributes?.position ? g.attributes.position.version + (g.attributes.uv?.version || 0) : 0;
  const ok = ({ o, a, vis, up, mat, geo, v }) => { const p = o.position, q = o.quaternion, s = o.scale; return p.x === a[0] && p.y === a[1] && p.z === a[2] && q.x === a[3] && q.y === a[4] && q.z === a[5] && q.w === a[6] && s.x === a[7] && s.y === a[8] && s.z === a[9] && o.visible === vis && o.parent === up && o.material === mat && o.geometry === geo && ver(geo) === v; };
  /* small painted signs go on shared sheets, so a hall of them is one picture instead of hundreds */
  const sign = m => m.type === 'MeshBasicMaterial' && m.map?.isCanvasTexture && !m.alphaMap && !m.vertexColors && m.map.image.width <= 1024 && m.map.image.width * m.map.image.height <= 330000 && m.map.repeat.x === 1 && m.map.repeat.y === 1 && !m.map.offset.x && !m.map.offset.y && !m.map.rotation && m.map.wrapS === T.ClampToEdgeWrapping && m.map.flipY && m.map.version === 1 && m.map.colorSpace === T.SRGBColorSpace;
  const PAD = 6, WIDE = 2048;
  function paste(maps) { const at = new Map(), sheets = []; let S = null; for (const t of [...maps].sort((a, b) => b.image.height - a.image.height)) { const w = t.image.width + PAD * 2, h = t.image.height + PAD * 2; if (S && S.x + w > WIDE) { S.x = 0; S.y += S.row; S.row = 0; } if (!S || S.y + h > WIDE) sheets.push(S = { x: 0, y: 0, row: 0, L: [] }); S.L.push(t); at.set(t, { S, x: S.x + PAD, y: S.y + PAD }); S.x += w; S.row = Math.max(S.row, h); S.h = S.y + S.row; }
    for (const q of sheets) { const c = document.createElement('canvas'); c.width = WIDE; c.height = q.h; const g = c.getContext('2d'); for (const t of q.L) { const { x, y } = at.get(t), i = t.image; g.drawImage(i, x - PAD, y - PAD, i.width + PAD * 2, i.height + PAD * 2); g.clearRect(x, y, i.width, i.height); g.drawImage(i, x, y); } q.t = keep(new T.CanvasTexture(c)); q.t.colorSpace = T.SRGBColorSpace; q.t.anisotropy = 8; } return at; }
  function watch() { nodes = []; const go = (o, over) => { nodes.push({ o, a: snap(o), vis: o.visible, up: o.parent, mat: o.material, geo: o.geometry, v: ver(o.geometry), over, kids: [], part: null, off: false }); const n = nodes[nodes.length - 1]; if (over) over.kids.push(n); for (const c of o.children) go(c, n); }; for (const g of groups) for (const c of g.children) if (!c.isLight && !c.isInstancedMesh && !c.isSprite && !c.isPoints) go(c, null); }
  function out(n) { if (n.off) return; n.off = true; if (n.part) { const { mesh, from, count, mask } = n.part; n.o.layers.mask = mask; const ix = mesh.geometry.index; ix.array.fill(0, from, from + count); ix.addUpdateRange(from, count); ix.needsUpdate = true; n.part = null; saved--; } for (const k of n.kids) out(k); }
  function bake() {
    for (const n of nodes) if (!n.off && !ok(n)) out(n);
    const bins = new Map(), todo = [], shown = n => { for (; n; n = n.over) if (!n.o.visible) return false; return true; }, wp = new T.Vector3(), inv = new T.Matrix4(), M = new T.Matrix4(), N = new T.Matrix3(), V = new T.Vector3();
    for (const g of groups) g.updateWorldMatrix(true, true);
    for (const n of nodes) { const o = n.o; if (n.off || !fits(o) || !shown(n)) continue; let g = o; while (g && !groups.includes(g)) g = g.parent; if (!g) continue; wp.setFromMatrixPosition(o.matrixWorld);
      todo.push([n, g, wp.x, wp.z]); }
    const maps = new Set(todo.filter(([n]) => sign(n.o.material) && n.o.geometry.attributes.uv.array.every(v => v >= 0 && v <= 1)).map(([n]) => n.o.material.map)), put = maps.size > 5 ? paste(maps) : new Map();
    for (const [n, g, x, z] of todo) { const o = n.o, m = o.material, s = sign(m) ? put.get(m.map) : null, p = s || plain(m), key = [groups.indexOf(g), o.renderOrder, Math.round(x / 11), Math.round(z / 14), p ? [s ? s.S.t.uuid : '', m.type, m.side, m.fog, m.depthWrite, m.depthTest, m.polygonOffset, m.toneMapped, m.flatShading, m.wireframe, m.emissive ? m.emissive.getHex() : 0, m.emissive?.getHex() ? m.emissiveIntensity : 0].join() : m.uuid].join('|'); let b = bins.get(key); if (!b) bins.set(key, b = { g, p, m, s: s?.S.t, L: [] }); b.L.push(n); }
    const used = new Map();
    for (const { g, p, m, s, L } of bins.values()) { if (L.length < 2) continue; let nv = 0, ni = 0; for (const { o } of L) { nv += o.geometry.attributes.position.count; ni += o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count; } if (nv > 400000) continue;
      const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), col = p ? new Float32Array(nv * 3) : null, ix = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v = 0, i = 0; inv.copy(g.matrixWorld).invert(); const parts = [];
      for (const n of L) { const G = n.o.geometry, A = G.attributes, c = A.position.count, from = i; M.multiplyMatrices(inv, n.o.matrixWorld); N.getNormalMatrix(M); const turn = M.determinant() < 0;
        for (let k = 0; k < c; k++) { V.fromBufferAttribute(A.position, k).applyMatrix4(M).toArray(pos, (v + k) * 3); V.fromBufferAttribute(A.normal, k).applyMatrix3(N).normalize().toArray(nor, (v + k) * 3); uv[(v + k) * 2] = A.uv.getX(k); uv[(v + k) * 2 + 1] = A.uv.getY(k); if (s) { const q = put.get(n.o.material.map), i = n.o.material.map.image; uv[(v + k) * 2] = (q.x + uv[(v + k) * 2] * i.width) / WIDE; uv[(v + k) * 2 + 1] = 1 - (q.y + (1 - uv[(v + k) * 2 + 1]) * i.height) / q.S.h; } if (col) n.o.material.color.toArray(col, (v + k) * 3); }
        const e = G.index ? G.index.count : c; for (let k = 0; k < e; k += 3) for (let j = 0; j < 3; j++) { const q = k + (turn ? 2 - j : j); ix[i++] = v + (G.index ? G.index.getX(q) : q); } v += c; parts.push([n, from, i - from]); }
      const geo = keep(new T.BufferGeometry()); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); if (col) geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.setIndex(new T.BufferAttribute(ix, 1)); geo.computeBoundingSphere();
      let mat = m; if (p) { mat = keep(m.clone()); mat.color.set('#ffffff'); mat.vertexColors = true; if (s) mat.map = s; } const mesh = new T.Mesh(geo, mat); mesh.renderOrder = L[0].o.renderOrder; mesh.matrixAutoUpdate = false; g.add(mesh); mesh.updateMatrixWorld(true);
      for (const [n, from, count] of parts) { n.part = { mesh, from, count, mask: n.o.layers.mask }; n.o.layers.mask = 0; saved++; if (p) { if (!used.has(n.o.material)) used.set(n.o.material, []); used.get(n.o.material).push(n); } } }
    for (const t of put.keys()) t.dispose();
    /* only what was merged, and whatever it hangs from, needs watching from here on */
    const live = new Set(); for (const n of nodes) if (n.part) for (let q = n; q && !live.has(q); q = q.over) live.add(q); nodes = [...live]; mats = [...used].map(([m, L]) => ({ m, a: look(m), L }));
  }
  return { start() { nodes = []; mats = []; saved = 0; wait = 0; }, clear() { nodes = []; mats = []; wait = -1; saved = 0; }, get saved() { return saved; },
    tick() { if (wait < 0) return; if (wait === 0) watch(); if (wait === 9) { bake(); } if (wait++ < 9) return; for (const n of nodes) if (!n.off && !ok(n)) out(n); for (const q of mats) if (!q.off) { const b = look(q.m); if (b.some((v, i) => v !== q.a[i])) { q.off = true; for (const n of q.L) out(n); } } } };
}
