// Häuser und Kleinkram für die Stadt. Alles wird im Ursprung gebaut, die Vorderseite zeigt nach +z.
import { M } from './bauer.js?v=47b709c2ad';

export const HOLZ = 0x8a6440, HELLHOLZ = 0xb18a5c, DUNKELHOLZ = 0x4b3020, CREME = 0xeadcbd, EISEN = 0x3b3a3c;
const WAND = [0x9a6a44, 0x7c5a3e, 0xad8054, 0xa5472f, 0x6d8a70, 0x5b7f8e, 0xc4963f, 0xd8c296, 0xb56f56, 0x4c7f7a, 0x8b7b67, 0xc08a4c, 0x8e5038, 0x7f8f5a];
const DACH = [0x6c4833, 0x5b4a41, 0x7b5a40, 0x8c4a32, 0x66605a, 0x4d585b, 0x59403a];
const RAHMEN = [CREME, CREME, 0xf2ead6, 0x4b3020, 0xd9c08a, 0x3f5a52];
const LADENFARBE = [0x3f6b5c, 0x8c3b28, 0x3d5a74, 0x5a3a28, 0x7a6a3a];

const eins = (b, l) => l[Math.floor(b.z() * l.length)];
const zw = (b, a, c) => a + b.z() * (c - a);

/* ------------------------------------------------------------------
   Häuser
------------------------------------------------------------------ */
// Laden mit hoher Scheinfassade – das typische Westernhaus
export function laden(b, o = {}) {
  const w = o.w ?? 9, d = o.d ?? 9, stock = o.stock ?? 1, farbe = o.farbe ?? eins(b, WAND), trim = o.trim ?? eins(b, RAHMEN), dach = o.dach ?? eins(b, DACH);
  const front = o.front ?? farbe, h = [0, 3.9, 7.1, 10.2][stock], krone = o.krone ?? eins(b, ['gerade', 'gerade', 'stufe', 'bogen', 'giebel', 'treppe']);
  const wm = o.muster ?? M.bretter, v = d / 2;
  b.kasten(0, 0, 0, w, h, d, farbe, { m: wm, schmutz: 0.25, ohne: 'uov' });
  b.satteldach(0, h, 0, w, d, w * 0.2, dach, { first: 'z', giebel: farbe, giebelMuster: wm, vorn: 0.05, ueber: 0.4, m: o.dachMuster ?? (b.z() < 0.25 ? M.blech : M.schindeln) });
  // Scheinfassade
  b.kasten(0, 0, v + 0.1, w + 0.24, h, 0.3, front, { m: wm, schmutz: 0.25, ohne: 'uo' });
  const a = w / 2 + 0.12, ob = h + (o.hoch ?? 1.5);
  const umriss = {
    gerade: [[-a, h], [a, h], [a, ob], [-a, ob]],
    stufe: [[-a, h], [a, h], [a, ob - 0.4], [w * 0.29, ob - 0.4], [w * 0.29, ob + 0.7], [-w * 0.29, ob + 0.7], [-w * 0.29, ob - 0.4], [-a, ob - 0.4]],
    bogen: [[-a, h], [a, h], [a, ob - 0.3], [w * 0.32, ob], [w * 0.2, ob + 0.65], [0, ob + 0.95], [-w * 0.2, ob + 0.65], [-w * 0.32, ob], [-a, ob - 0.3]],
    giebel: [[-a, h], [a, h], [a, ob - 0.3], [0, ob + 1.3], [-a, ob - 0.3]],
    treppe: [[-a, h], [a, h], [a, ob - 0.7], [w * 0.36, ob - 0.7], [w * 0.36, ob], [w * 0.18, ob], [w * 0.18, ob + 0.7], [-w * 0.18, ob + 0.7], [-w * 0.18, ob], [-w * 0.36, ob], [-w * 0.36, ob - 0.7], [-a, ob - 0.7]],
  }[krone];
  b.scheibe(umriss, v - 0.05, v + 0.25, front, { m: wm, kante: trim });
  // Gesims auf jeder waagerechten Oberkante
  for (let i = 1; i < umriss.length; i++) {
    const [x0, y0] = umriss[i], [x1, y1] = umriss[(i + 1) % umriss.length];
    if (Math.abs(y0 - y1) < 0.01 && y0 > h + 0.1 && Math.abs(x0 - x1) > 0.8) b.kasten((x0 + x1) / 2, y0, v + 0.12, Math.abs(x0 - x1) + 0.4, 0.22, 0.62, trim, { ohne: '' });
    else if (y0 > h && y1 > h && Math.abs(x0 - x1) > 0.3) b.balken([x0, y0 + 0.08, v + 0.14], [x1, y1 + 0.08, v + 0.14], 0.3, trim);
  }
  if (krone === 'gerade') for (let x = -w / 2 + 0.6; x < w / 2 - 0.3; x += 1.1) b.kasten(x, ob - 0.42, v + 0.32, 0.2, 0.42, 0.22, trim);
  if (o.schild) {
    const sw = Math.min(w * 0.9, Math.max(3, o.schild.length * 0.82)), sh = o.schildHoehe ?? 1.15;
    b.schild(o.schild, 0, h - 0.05 + (o.schildAuf ?? 0.12), v + 0.36, sw, sh, o.schildStil ?? { grund: eins(b, [0x3a2418, 0x24423c, 0x6d2718, 0x263a50, 0xe3cf9e]), schrift: 0xf4e2b4 });
  }
  // Erdgeschoss: Tür und Schaufenster
  const tx = o.tuerX ?? 0, sw = w * 0.25;
  b.tuer(tx, 0.3, v + 0.25, 1.25, 2.4, eins(b, LADENFARBE), { fenster: true, rahmen: trim });
  for (const s of [-1, 1]) if (Math.abs(s * w * 0.3 - tx) > sw / 2 + 0.7) b.fenster(s * w * 0.3, 1.0, v + 0.25, sw, 1.75, { nx: 3, ny: 2, rahmen: trim, an: b.z() < 0.85 });
  // Obergeschosse
  for (let s = 1; s < stock; s++) {
    const n = Math.max(2, Math.round(w / 2.9));
    for (let i = 0; i < n; i++) b.fenster((i - (n - 1) / 2) * (w / n), 0.95 + s * 3.2 + 0.5, v + 0.25, 0.95, 1.55, { ny: 2, rahmen: trim, sturz: true });
  }
  if (o.veranda !== false) veranda(b, w, v + 0.25, { trim, stoff: o.markise, balkon: o.balkon && stock > 1, dach, treppe: o.treppe });
  seitenwaende(b, w, d, stock, trim);
  schornstein(b, w * 0.27 * (b.z() < 0.5 ? 1 : -1), -d * 0.22, h + w * 0.2 + 0.4);
}

// Bretterweg mit Vordach und Pfosten
export function veranda(b, w, z, o = {}) {
  const t = o.tief ?? 2.4, trim = o.trim ?? CREME, h = 3.05;
  b.kasten(0, 0, z + t / 2, w + 0.3, 0.3, t, HELLHOLZ, { deckelMuster: M.latten, hell: 0.92 });
  const n = Math.max(2, Math.round(w / 3.4) + 1);
  for (let i = 0; i < n; i++) b.kasten((i / (n - 1) - 0.5) * (w - 0.1), 0.3, z + t - 0.2, 0.18, h - 0.25, 0.18, trim);
  const a = w / 2 + 0.3, vz = z + t + 0.2;
  if (o.balkon) {
    b.kasten(0, h, z + t / 2, w + 0.5, 0.22, t + 0.3, HELLHOLZ, { deckelMuster: M.latten, ohne: '' });
    gelaender(b, [-a + 0.1, h + 0.22, vz - 0.15], [a - 0.1, h + 0.22, vz - 0.15], trim);
    gelaender(b, [-a + 0.1, h + 0.22, z], [-a + 0.1, h + 0.22, vz - 0.15], trim); gelaender(b, [a - 0.1, h + 0.22, vz - 0.15], [a - 0.1, h + 0.22, z], trim);
    for (let i = 0; i < n; i++) b.kasten((i / (n - 1) - 0.5) * (w - 0.1), h + 0.22, vz - 0.25, 0.15, 2.75, 0.15, trim);
    b.platte([-a, h + 2.85, vz], [a, h + 2.85, vz], [a, h + 3.35, z], [-a, h + 3.35, z], 0.12, o.dach ?? 0x6c4833, { m: M.schindeln });
  } else if (o.stoff) b.platte([-a, h - 0.35, vz + 0.2], [a, h - 0.35, vz + 0.2], [a, h + 0.5, z], [-a, h + 0.5, z], 0.05, o.stoff, { m: M.streifen });
  else b.platte([-a, h - 0.05, vz], [a, h - 0.05, vz], [a, h + 0.5, z], [-a, h + 0.5, z], 0.12, o.dach ?? 0x6c4833, { m: M.schindeln });
  haengelampe(b, 1.15, 2.5, z + 0.35);
}

export function gelaender(b, p, q, farbe) {
  b.balken([p[0], p[1] + 0.95, p[2]], [q[0], q[1] + 0.95, q[2]], 0.12, farbe, { enden: false });
  b.balken([p[0], p[1] + 0.14, p[2]], [q[0], q[1] + 0.14, q[2]], 0.08, farbe, { enden: false });
  const l = Math.hypot(q[0] - p[0], q[2] - p[2]), n = Math.round(l / 0.48);
  for (let i = 0; i <= n; i++) { const t = i / n; b.kasten(p[0] + (q[0] - p[0]) * t, p[1], p[2] + (q[2] - p[2]) * t, 0.07, 0.95, 0.07, farbe, { ohne: 'uo' }); }
}

export function haengelampe(b, x, y, z, o = {}) {
  b.kasten(x, y, z, 0.26, 0.4, 0.26, 0xffd58a, { glut: 1, phase: 0.02, ohne: '' });
  b.kasten(x, y + 0.4, z, 0.34, 0.08, 0.34, EISEN, { ohne: '' });
  b.lampe(x, y, z + 0.4, { r: 9, kraft: 0.95, ...o });
}

function schornstein(b, x, z, h, o = {}) {
  b.kasten(x, 0.2, z, 0.75, h + 0.9, 0.75, o.farbe ?? 0x8d5a44, { m: o.m ?? M.ziegel, ohne: 'uo' });
  b.kasten(x, h + 1.1, z, 0.95, 0.2, 0.95, 0x6b4636, { ohne: '', deckel: 0x1d1512 });
  if (o.rauch ?? b.z() < 0.34) b.schornsteinrauch(x, h + 1.4, z, o.staerke ?? 1);
}

// Fenster an den Seiten, Hintertür, Kleinkram an der Rückwand
function seitenwaende(b, w, d, stock, trim) {
  for (const s of ['links', 'rechts']) b.aufSeite(s, w, d, (l) => {
    const n = Math.max(1, Math.floor(l / 4.2));
    for (let e = 0; e < stock; e++) for (let i = 0; i < n; i++) if (b.z() < 0.85) b.fenster((i - (n - 1) / 2) * (l / n), 1.15 + e * 3.2, 0, 0.95, 1.4, { rahmen: trim });
  });
  b.aufSeite('hinten', w, d, () => {
    b.tuer(w * 0.18, 0, 0, 1.05, 2.15, 0x5a3f2b, { rahmen: trim });
    for (let e = 0; e < stock; e++) { b.fenster(-w * 0.22, 1.15 + e * 3.2, 0, 1, 1.35, { rahmen: trim }); if (e) b.fenster(w * 0.22, 1.15 + e * 3.2, 0, 1, 1.35, { rahmen: trim }); }
    if (stock > 1 && b.z() < 0.7) {   // Außentreppe
      const y = 3.3;
      for (let i = 0; i < 9; i++) b.kasten(-w * 0.45 + i * 0.55, (i + 1) * (y / 9) - 0.1, 0.75, 0.58, 0.1, 1.2, HELLHOLZ, { ohne: '' });
      b.balken([-w * 0.45 - 0.2, 0.9, 1.35], [-w * 0.45 + 4.6, y + 0.9, 1.35], 0.1, HOLZ);
    }
    if (b.z() < 0.6) {                // Anbau
      const aw = zw(b, 2.4, 3.6), x = w * (b.z() < 0.5 ? -0.28 : 0.05);
      b.kasten(x, 0, 1.1, aw, 2.1, 2.2, 0x86674a, { m: M.latten, schmutz: 0.2, ohne: 'uoh' });
      b.platte([x - aw / 2 - 0.2, 2.05, 2.5], [x + aw / 2 + 0.2, 2.05, 2.5], [x + aw / 2 + 0.2, 2.9, 0], [x - aw / 2 - 0.2, 2.9, 0], 0.1, 0x7d6a5a, { m: M.blech });
    }
    for (let i = 0; i < 3; i++) if (b.z() < 0.5) (b.z() < 0.5 ? fass : kiste)(b, zw(b, -w * 0.45, w * 0.45), 0, zw(b, 2.7, 3.3));
  });
}

// Kleines Wohnhaus mit Giebeldach und Veranda
export function wohnhaus(b, o = {}) {
  const w = o.w ?? zw(b, 7, 8.8), d = o.d ?? zw(b, 6, 7.4), farbe = o.farbe ?? eins(b, WAND), trim = o.trim ?? CREME, dach = o.dach ?? eins(b, DACH), h = 3.2, rh = d * 0.4, v = d / 2;
  b.kasten(0, 0, 0, w, h, d, farbe, { m: M.bretter, schmutz: 0.25, ohne: 'uo' });
  b.satteldach(0, h, 0, w, d, rh, dach, { first: 'x', giebel: farbe });
  for (const s of [-1, 1]) b.kasten(s * (w / 2 - 0.06), 0, v + 0.02, 0.18, h, 0.14, trim, { ohne: 'uoh' });
  const l = eins(b, LADENFARBE);
  b.tuer(0, 0.25, v, 1.15, 2.2, l, { fenster: true, rahmen: trim });
  for (const s of [-1, 1]) b.fenster(s * w * 0.3, 1.1, v, 1.05, 1.35, { rahmen: trim, laden: b.z() < 0.8 ? l : null });
  if (o.veranda !== false) {
    b.kasten(0, 0, v + 1, w, 0.25, 2, HELLHOLZ, { deckelMuster: M.latten });
    for (const x of [-0.48, -0.17, 0.17, 0.48]) b.kasten(x * w, 0.25, v + 1.85, 0.14, 2.35, 0.14, trim);
    b.platte([-w / 2 - 0.3, 2.55, v + 2.2], [w / 2 + 0.3, 2.55, v + 2.2], [w / 2 + 0.3, 3.1, v], [-w / 2 - 0.3, 3.1, v], 0.1, dach, { m: M.schindeln });
    gelaender(b, [-w * 0.48, 0.25, v + 1.85], [-w * 0.17, 0.25, v + 1.85], trim); gelaender(b, [w * 0.17, 0.25, v + 1.85], [w * 0.48, 0.25, v + 1.85], trim);
  }
  // Gaube
  if (b.z() < 0.55) b.wo(0, h + rh * 0.22, v * 0.52, 0, () => { b.kasten(0, 0, 0, 1.5, 1.2, 1.4, farbe, { m: M.bretter, ohne: 'uoh' }); b.satteldach(0, 1.2, 0, 1.5, 1.4, 0.7, dach, { first: 'z', giebel: farbe, ueber: 0.2 }); b.fenster(0, 0.25, 0.7, 0.7, 0.8, { rahmen: trim, nx: 2, ny: 2 }); });
  b.aufSeite('rechts', w, d, () => b.fenster(0, 1.1, 0, 1, 1.3, { rahmen: trim }));
  b.aufSeite('links', w, d, () => b.fenster(0, 1.1, 0, 1, 1.3, { rahmen: trim }));
  b.aufSeite('hinten', w, d, () => { b.tuer(-1.4, 0, 0, 1, 2.1, 0x5a3f2b); b.fenster(1.4, 1.1, 0, 1, 1.3, { rahmen: trim }); });
  const s = b.z() < 0.5 ? 1 : -1;
  b.kasten(s * (w / 2 + 0.35), 0, -0.4, 0.8, h + rh + 0.5, 1.1, 0x9c8f80, { m: M.stein, ohne: 'uo' });
  b.kasten(s * (w / 2 + 0.35), h + rh + 0.5, -0.4, 1, 0.18, 1.3, 0x6f655a, { ohne: '', deckel: 0x1d1512 });
  if (b.z() < 0.6) b.schornsteinrauch(s * (w / 2 + 0.35), h + rh + 0.8, -0.4, 0.9);
  if (b.z() < 0.5) haengelampe(b, 0.95, 2, v + 0.3, { kraft: 0.7, r: 7 });
}

// Lehmhaus mit flachem Dach und Balkenköpfen
export function lehmhaus(b, o = {}) {
  const w = o.w ?? zw(b, 7, 9), d = o.d ?? zw(b, 6, 7.5), f = o.farbe ?? eins(b, [0xd2a06c, 0xc98f5e, 0xddb486, 0xc78660]), h = 3.4, v = d / 2;
  b.kasten(0, 0, 0, w, h, d, f, { schmutz: 0.3, ohne: 'uo' });
  b.kasten(0, h - 0.15, 0, w + 0.25, 0.7, d + 0.25, f, { hell: 1.06, deckel: 0xb98a5c, ohne: '' });
  b.viereck([-w / 2 + 0.3, h + 0.56, v - 0.3], [w / 2 - 0.3, h + 0.56, v - 0.3], [w / 2 - 0.3, h + 0.56, -v + 0.3], [-w / 2 + 0.3, h + 0.56, -v + 0.3], 0x8a6a48);
  for (let x = -w / 2 + 0.6; x < w / 2; x += 1.05) b.kasten(x, h - 0.55, v + 0.3, 0.24, 0.24, 0.75, DUNKELHOLZ, { ohne: '' });
  const blau = eins(b, [0x2f7f8a, 0x3f6f9a, 0x8c3b28]);
  b.tuer(-w * 0.18, 0, v, 1.2, 2.2, blau, { rahmen: 0x7a5236 });
  b.fenster(w * 0.22, 1.1, v, 1.1, 1.1, { rahmen: 0x7a5236, laden: blau });
  if (b.z() < 0.6) { const w2 = w * 0.5, d2 = d * 0.6; b.wo(w * 0.2, h + 0.5, -d * 0.12, 0, () => { b.kasten(0, 0, 0, w2, 2.5, d2, f, { hell: 0.97, ohne: 'uo' }); b.kasten(0, 2.4, 0, w2 + 0.2, 0.5, d2 + 0.2, f, { hell: 1.06, deckel: 0x9a7850, ohne: '' }); b.fenster(0, 0.8, d2 / 2, 0.9, 1, { rahmen: 0x7a5236 }); }); leiter(b, -w * 0.12, 0, v + 0.6, h + 1); }
  for (const s of ['links', 'rechts']) b.aufSeite(s, w, d, () => b.fenster(0, 1.2, 0, 0.9, 0.9, { rahmen: 0x7a5236 }));
  b.aufSeite('hinten', w, d, () => { b.fenster(0, 1.2, 0, 0.9, 0.9, { rahmen: 0x7a5236 }); });
  for (let i = 0; i < 3; i++) b.zylinder(w * 0.42 + b.z() * 0.8, 0, v + 0.7 + i * 0.7, 0.26, 0.2, 0.55, 7, eins(b, [0xb5653f, 0xc9814f, 0x9c5536]));
  if (b.z() < 0.7) haengelampe(b, -w * 0.18 + 1, 2.1, v + 0.2, { kraft: 0.7, r: 7 });
}

// Scheune mit geknicktem Dach
export function scheune(b, o = {}) {
  const w = o.w ?? 10, d = o.d ?? 12, f = o.farbe ?? 0x97382a, t = o.trim ?? CREME, dach = o.dach ?? 0x5b4a41, h = o.h ?? 4.4, v = d / 2, a = w / 2;
  const p = [[-a, h], [-a * 0.62, h + 2.6], [0, h + 3.9], [a * 0.62, h + 2.6], [a, h]];
  b.kasten(0, 0, 0, w, h, d, f, { m: M.latten, schmutz: 0.25, ohne: 'uo' });
  b.scheibe([[a, h - 0.01], [a * 0.62, h + 2.6], [0, h + 3.9], [-a * 0.62, h + 2.6], [-a, h - 0.01]], -v, v, f, { m: M.latten });
  for (let i = 0; i < 4; i++) {
    const [x0, y0] = p[i], [x1, y1] = p[i + 1], q = 0.5, kx = i === 0 ? -0.35 : i === 3 ? 0.35 : 0, ky = i === 0 || i === 3 ? -0.5 : 0, l = Math.hypot(x1 - x0, y1 - y0);
    const A = i === 0 ? [x0 + kx, y0 + ky + 0.16] : [x0, y0 + 0.16], B = i === 3 ? [x1 + kx, y1 + ky + 0.16] : [x1, y1 + 0.16];
    b.platte([A[0], A[1], -v - q], [A[0], A[1], v + q], [B[0], B[1], v + q], [B[0], B[1], -v - q], 0.16, dach, { m: M.schindeln, uv: i < 2 ? [-v, 0, v, l] : [-v, l, v, 0], rand: t });
  }
  b.aufSeite('vorn', w, d, () => {
    const tw = w * 0.42, th = 3.5;
    b.kasten(0, 0, 0.06, tw + 0.4, th + 0.2, 0.12, t, { ohne: 'uh' });
    for (const s of [-1, 1]) {
      b.kasten(s * tw / 4, 0, 0.14, tw / 2 - 0.06, th, 0.1, f, { m: M.latten, hell: 0.85, ohne: 'uh' });
      b.balken([s * 0.15, 0.1, 0.24], [s * (tw / 2 - 0.1), th - 0.1, 0.24], 0.16, t); b.balken([s * (tw / 2 - 0.1), 0.1, 0.24], [s * 0.15, th - 0.1, 0.24], 0.16, t);
    }
    b.kasten(0, h + 0.5, 0.06, 2.2, 1.7, 0.12, t, { ohne: 'uh' }); b.kasten(0, h + 0.62, 0.1, 1.8, 1.45, 0.12, 0x2a1a10, { ohne: 'uh' });
    b.kasten(0, h + 0.62, 0.22, 1.5, 0.7, 0.4, 0xd0a94e, { m: M.stroh, ohne: '' });
    b.balken([0, h + 3.4, 0], [0, h + 3.4, 1.5], 0.2, DUNKELHOLZ);
    if (o.schild) b.schild(o.schild, 0, th + 0.35, 0.3, Math.min(w * 0.92, o.schild.length * 0.95), 1.15, { grund: 0xe6d3a4, schrift: 0x5a1f12 });
    haengelampe(b, tw / 2 + 0.7, 2.6, 0.3);
  });
  for (const s of ['links', 'rechts']) b.aufSeite(s, w, d, (l) => { for (const x of [-0.28, 0, 0.28]) b.fenster(x * l, 1.6, 0, 0.9, 0.9, { rahmen: t }); });
}

export function schuppen(b, o = {}) {
  const w = o.w ?? zw(b, 3, 4.6), d = o.d ?? zw(b, 2.6, 3.8), f = o.farbe ?? eins(b, [0x86674a, 0x7a604a, 0x977450, 0x8b7b67]);
  b.kasten(0, 0, 0, w, 2.3, d, f, { m: M.latten, schmutz: 0.25, ohne: 'uo' });
  b.scheibe([[w / 2, 2.29], [-w / 2, 3], [-w / 2, 2.29]], -d / 2, d / 2, f, { m: M.latten });
  b.platte([-w / 2 - 0.3, 3.1, d / 2 + 0.3], [w / 2 + 0.3, 2.3, d / 2 + 0.3], [w / 2 + 0.3, 2.3, -d / 2 - 0.3], [-w / 2 - 0.3, 3.1, -d / 2 - 0.3], 0.1, eins(b, [0x7d6a5a, 0x8c5a40, 0x6b665e]), { m: M.blech });
  b.tuer(-w * 0.12, 0, d / 2, 1, 1.9, 0x5a3f2b, { rahmen: DUNKELHOLZ });
}
export function plumpsklo(b) {
  b.kasten(0, 0, 0, 1.5, 2.4, 1.5, 0x8b7355, { m: M.latten, schmutz: 0.2, ohne: 'uo' });
  b.satteldach(0, 2.4, 0, 1.5, 1.5, 0.5, 0x5b4a41, { first: 'z', giebel: 0x8b7355, ueber: 0.2 });
  b.tuer(0, 0, 0.75, 0.9, 1.9, 0x6f523a, { rahmen: DUNKELHOLZ });
}

/* ------------------------------------------------------------------
   Kleinkram
------------------------------------------------------------------ */
export function fass(b, x, y, z, s = 1) {
  b.wo(x, y, z, b.z() * 6, () => { b.zylinder(0, 0, 0, 0.33, 0.42, 0.5, 8, 0x8a5f3c, { oben: false }); b.zylinder(0, 0.5, 0, 0.42, 0.33, 0.5, 8, 0x9a6c44, { deckel: 0x6f4b30 }); b.zylinder(0, 0.18, 0, 0.4, 0.42, 0.08, 8, EISEN, { oben: false }); b.zylinder(0, 0.75, 0, 0.41, 0.39, 0.08, 8, EISEN, { oben: false }); }, s);
}
export function kiste(b, x, y, z, s = 1) { b.wo(x, y, z, b.z() * 1.2 - 0.6, () => { const g = 0.8 + b.z() * 0.3; b.kasten(0, 0, 0, g, g * 0.85, g, 0xa57e4f, { m: M.bretter, deckelMuster: M.latten }); }, s); }
export function heuballen(b, x, y, z, dreh = b.z() * 3) { b.wo(x, y, z, dreh, () => { b.kasten(0, 0, 0, 1.5, 0.75, 0.85, 0xcfa64c, { m: M.stroh }); for (const s of [-0.4, 0.4]) b.kasten(s, -0.005, 0, 0.06, 0.77, 0.87, 0x7a5a2a); }); }
export function trog(b, x, z, dreh = 0) { b.wo(x, 0, z, dreh, () => { b.kasten(0, 0.15, 0, 2.4, 0.6, 0.8, 0x7c5c3e, { m: M.bretter, deckel: 0x3f7f8a }); for (const s of [-0.9, 0.9]) b.kasten(s, 0, 0, 0.16, 0.15, 0.9, DUNKELHOLZ); }); }
export function sitzbank(b, x, y, z, dreh = 0) { b.wo(x, y, z, dreh, () => { b.kasten(0, 0.42, 0, 1.8, 0.09, 0.5, HOLZ, { ohne: '' }); b.kasten(0, 0.7, -0.24, 1.8, 0.45, 0.07, HOLZ, { ohne: '' }); for (const s of [-0.75, 0.75]) b.kasten(s, 0, 0, 0.09, 0.42, 0.45, DUNKELHOLZ); }); }
export function leiter(b, x, y, z, h) { for (const s of [-0.28, 0.28]) b.balken([x + s, y, z + 0.6], [x + s, y + h, z - 0.4], 0.09, HOLZ); for (let t = 0.1; t < 1; t += 0.12) b.balken([x - 0.28, y + h * t, z + 0.6 - t], [x + 0.28, y + h * t, z + 0.6 - t], 0.07, HOLZ, { enden: false }); }
export function anbinder(b, x, z, w = 3, dreh = 0) { b.wo(x, 0, z, dreh, () => { for (const s of [-1, 0, 1]) b.kasten(s * w / 2, 0, 0, 0.14, 1.15, 0.14, HOLZ); b.balken([-w / 2 - 0.2, 1.05, 0], [w / 2 + 0.2, 1.05, 0], 0.13, HOLZ); }); }
export function zaun(b, punkte, farbe = HOLZ, hoch = 1.15) {
  for (let i = 0; i < punkte.length - 1; i++) {
    const [ax, az] = punkte[i], [cx, cz] = punkte[i + 1], l = Math.hypot(cx - ax, cz - az), n = Math.max(1, Math.round(l / 2.4));
    for (let k = 0; k <= n; k++) { const t = k / n; b.kasten(ax + (cx - ax) * t, 0, az + (cz - az) * t, 0.16, hoch + b.z() * 0.12, 0.16, farbe); }
    for (const y of [0.4, 0.95]) b.balken([ax, hoch * y, az], [cx, hoch * y, cz], 0.1, farbe, { enden: false });
  }
}
export function lattenzaun(b, punkte, farbe = CREME) {
  for (let i = 0; i < punkte.length - 1; i++) {
    const [ax, az] = punkte[i], [cx, cz] = punkte[i + 1], l = Math.hypot(cx - ax, cz - az), n = Math.max(1, Math.round(l / 0.55));
    for (let k = 0; k <= n; k++) { const t = k / n; b.kasten(ax + (cx - ax) * t, 0, az + (cz - az) * t, 0.13, 0.95, 0.09, farbe, { ohne: 'u' }); }
    for (const y of [0.3, 0.72]) b.balken([ax, y, az], [cx, y, cz], 0.07, farbe, { enden: false });
  }
}
// Straßenlaterne
export function laterne(b, x, z, h = 3.6) {
  b.wo(x, 0, z, 0, () => {
    b.zylinder(0, 0, 0, 0.16, 0.09, h, 6, EISEN, { oben: false }); b.zylinder(0, 0, 0, 0.26, 0.16, 0.35, 6, EISEN);
    b.zylinder(0, h, 0, 0.2, 0.3, 0.55, 6, 0xffdf9a, { glut: 1, phase: 0.02, oben: false }); b.zylinder(0, h + 0.55, 0, 0.38, 0, 0.35, 6, EISEN);
    b.lampe(0, h + 0.25, 0, { r: 12, kraft: 1.25, gross: 1.3 });
  });
}
export function rad(b, x, y, z, r, achse = 'x') {
  const n = 10, p = (k, q) => { const a = (k / n) * Math.PI * 2; return achse === 'x' ? [x, y + Math.sin(a) * q, z + Math.cos(a) * q] : [x + Math.cos(a) * q, y + Math.sin(a) * q, z]; };
  for (let k = 0; k < n; k++) b.balken(p(k, r), p(k + 1, r), 0.12, 0x5a3f2b, { enden: false });
  for (let k = 0; k < n; k += 2) b.balken(p(k, 0.05), p(k, r), 0.07, 0x6f523a, { enden: false });
  b.kasten(x, y - 0.13, z, 0.26, 0.26, 0.26, 0x3b2a1e, { ohne: '' });
}
export function leiterwagen(b, x, z, dreh = 0, ladung = 'heu') {
  b.wo(x, 0, z, dreh, () => {
    b.kasten(0, 0.75, 0, 1.6, 0.14, 3.2, HOLZ, { ohne: '', deckelMuster: M.latten });
    for (const s of [-1, 1]) { b.kasten(s * 0.8, 0.89, 0, 0.08, 0.55, 3.2, HELLHOLZ, { m: M.bretter, ohne: '' }); for (const q of [-1.05, 1.05]) rad(b, s * 0.98, 0.62, q, 0.62); }
    b.balken([0, 0.7, 1.6], [0, 0.45, 3.6], 0.12, HOLZ);
    if (ladung === 'heu') b.klumpen(0, 1.35, 0, 1.15, 0xcfa64c, { sy: 0.65, m: M.stroh }); else if (ladung === 'fass') for (const q of [-0.9, 0, 0.9]) fass(b, 0, 0.89, q, 0.95); else if (ladung === 'kisten') for (const q of [-0.9, 0.15, 1]) kiste(b, 0, 0.89, q, 1);
  });
}
export function planwagen(b, x, z, dreh = 0) {
  b.wo(x, 0, z, dreh, () => {
    b.kasten(0, 0.85, 0, 1.8, 0.75, 4, 0x3f6b72, { m: M.bretter, ohne: '' });
    for (const s of [-1, 1]) { rad(b, s * 1.05, 0.62, 1.3, 0.62); rad(b, s * 1.05, 0.78, -1.3, 0.78); }
    const n = 7, p = (i, zz) => { const a = (i / n) * Math.PI; return [Math.cos(a) * 1.02, 1.6 + Math.sin(a) * 1.35, zz]; };
    for (let i = 0; i < n; i++) b.viereck(p(i, 2.25), p(i, -2.25), p(i + 1, -2.25), p(i + 1, 2.25), 0xe9dcc0, { hell: 0.95 + (i % 2) * 0.06 });
    b.viereck([-1, 1.6, 2.1], [1, 1.6, 2.1], [0.7, 2.7, 2.1], [-0.7, 2.7, 2.1], 0x4a3626);
  });
}
const FELL = [0x7a4a2c, 0x5a3622, 0x3b2a22, 0xa8784a, 0xc9b08a, 0x8c5a38];
export function pferd(b, x, z, dreh = 0, o = {}) {
  const f = o.farbe ?? eins(b, FELL), m = o.maehne ?? 0x2a1c16;
  b.wo(x, o.y ?? 0, z, dreh, () => {   // schaut nach +x
    b.kasten(0, 1, 0, 1.7, 0.72, 0.6, f, { ohne: '', hell: 1 });
    b.balken([0.75, 1.5, 0], [1.25, 2.15, 0], 0.42, f); b.balken([1.15, 2.2, 0], [1.75, 1.95, 0], 0.32, f);
    b.kasten(1.18, 2.34, 0.1, 0.1, 0.2, 0.08, f, { ohne: '' }); b.kasten(1.18, 2.34, -0.1, 0.1, 0.2, 0.08, f, { ohne: '' });
    b.balken([0.68, 1.72, 0], [1.1, 2.38, 0], 0.16, m);
    for (const [p, q] of [[0.68, 0.2], [0.68, -0.2], [-0.68, 0.2], [-0.68, -0.2]]) { b.kasten(p, 0.12, q, 0.19, 0.95, 0.17, f); b.kasten(p, 0, q, 0.21, 0.14, 0.19, 0x2a1c16); }
    b.balken([-0.85, 1.6, 0], [-1.15, 0.7, 0], 0.2, m);
    if (o.sattel) { b.kasten(0, 1.72, 0, 0.7, 0.1, 0.66, o.sattel, { ohne: '' }); b.kasten(0, 1.8, 0, 0.5, 0.16, 0.36, 0x5a3220, { ohne: '' }); }
  }, 1.12);
}
export function wasserturm(b, x, z, o = {}) {
  b.wo(x, 0, z, 0.3, () => {
    const h = o.h ?? 7, r = o.r ?? 2.3;
    for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.balken([s * r * 0.95, 0, t * r * 0.95], [s * r * 0.62, h, t * r * 0.62], 0.26, HOLZ);
    for (const y of [0.3, 0.65]) for (const [s, t, u, v] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) { const q = r * (0.95 - 0.33 * y); b.balken([s * q, h * y, t * q], [u * q, h * y, v * q], 0.14, HOLZ, { enden: false }); }
    b.kasten(0, h, 0, r * 2.2, 0.25, r * 2.2, HOLZ, { ohne: '' });
    b.zylinder(0, h + 0.25, 0, r, r * 0.94, 3.4, 14, o.farbe ?? 0x9a6a44, { m: M.latten });
    for (const y of [0.7, 1.8, 2.9]) b.zylinder(0, h + 0.25 + y, 0, r * 1.02, r * 1.02, 0.12, 14, EISEN, { oben: false });
    b.zylinder(0, h + 3.65, 0, r * 1.15, 0, 1.6, 14, o.dach ?? 0x7a3b2c, { m: M.schindeln });
    if (o.schild) b.schild(o.schild, 0, h + 1.35, r + 0.06, r * 1.7, 0.95, { grund: 0xe6d3a4, schrift: 0x5a1f12, kasten: false });
  });
}
// Turm fürs Windrad (das Rad selbst dreht sich und kommt aus leben.js)
export function windradTurm(b, x, z, h = 9) {
  b.wo(x, 0, z, 0.4, () => {
    for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.balken([s * 1.3, 0, t * 1.3], [s * 0.18, h, t * 0.18], 0.15, 0x8d8478);
    for (let i = 1; i < 5; i++) { const q = 1.3 - 1.12 * (i / 5), y = h * i / 5; for (const [s, t, u, v] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) b.balken([s * q, y, t * q], [u * q, y, v * q], 0.08, 0x8d8478, { enden: false }); }
    b.zylinder(1.9, 0, 0.4, 1.1, 1.1, 0.7, 12, 0x7c6a58, { deckel: 0x3f7f8a });
  });
  return b.welt(x, h + 0.2, z);
}
export function waescheleine(b, x, z, dreh = 0, l = 6) {
  b.wo(x, 0, z, dreh, () => {
    for (const s of [-1, 1]) { b.kasten(s * l / 2, 0, 0, 0.13, 2.2, 0.13, HOLZ); b.kasten(s * l / 2, 2, 0, 0.1, 0.1, 0.9, HOLZ, { ohne: '' }); }
    b.balken([-l / 2, 2.05, 0], [l / 2, 2.05, 0], 0.035, 0xd8ccb0, { enden: false });
    for (let p = -l / 2 + 0.6; p < l / 2 - 0.5; p += 0.75 + b.z() * 0.45) { const w = 0.45 + b.z() * 0.3, h = 0.6 + b.z() * 0.75, f = eins(b, [0xf0e8d8, 0xb54a38, 0x4f7f9a, 0xe0c070, 0x8a9a6a, 0xf0e8d8]); b.kasten(p, 2.02 - h, 0, w, h, 0.03, f, { ohne: '' }); }
  });
}
export function brunnen(b, x, z) {
  b.wo(x, 0, z, 0.3, () => {
    b.zylinder(0, 0, 0, 1.3, 1.2, 0.95, 12, 0xa39684, { m: M.stein, deckel: 0x2b4a52 });
    b.zylinder(0, 0.95, 0, 1.36, 1.36, 0.16, 12, 0x8a7d6c, { deckel: 0x26424a });
    for (const s of [-1, 1]) b.kasten(s * 1.15, 0.9, 0, 0.18, 2.1, 0.18, HOLZ);
    b.satteldach(0, 3, 0, 2.5, 1.7, 0.8, 0x7a3b2c, { first: 'x', giebel: HOLZ, ueber: 0.25 });
    b.balken([-1.1, 2.4, 0], [1.1, 2.4, 0], 0.16, DUNKELHOLZ); b.kasten(0, 1.35, 0, 0.42, 0.42, 0.42, 0x8a6440, { ohne: '' }); b.balken([0, 1.75, 0], [0, 2.4, 0], 0.05, 0xd8ccb0);
  });
}
export function marktstand(b, x, z, dreh, stoff, ware = 0) {
  b.wo(x, 0, z, dreh, () => {
    const w = 3.4, d = 1.7;
    for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.kasten(s * w / 2, 0, t * d / 2 + (t > 0 ? 0.2 : 0), 0.13, t > 0 ? 2.35 : 2.9, 0.13, HELLHOLZ);
    b.kasten(0, 0.45, 0.1, w, 0.55, d * 0.75, HELLHOLZ, { m: M.bretter });
    b.platte([-w / 2 - 0.3, 2.3, d / 2 + 0.75], [w / 2 + 0.3, 2.3, d / 2 + 0.75], [w / 2 + 0.3, 3, -d / 2 - 0.2], [-w / 2 - 0.3, 3, -d / 2 - 0.2], 0.05, stoff, { m: M.streifen });
    const F = [[0xd9542c, 0xe0a02c, 0x7f9a3a], [0xc9402c, 0xd86a3a, 0xf0d070], [0xe8d8b0, 0xc79a5a, 0xa8743c], [0x5f8f6a, 0xb8c060, 0xd9542c]][ware % 4];
    for (let i = 0; i < 9; i++) b.klumpen(-w / 2 + 0.45 + (i % 5) * 0.62, 1.12, -0.12 + Math.floor(i / 5) * 0.5, 0.25, F[i % 3], { unruhe: 0.08 });
    haengelampe(b, 0, 1.95, 0.7, { kraft: 0.8, r: 8 });
  });
}
export function mast(b, x, z, h = 7.5) { b.kasten(x, 0, z, 0.24, h, 0.24, 0x6f523a); for (const y of [h - 0.6, h - 1.4]) { b.kasten(x, y, z, 0.14, 0.14, 2, 0x6f523a, { ohne: '' }); for (const s of [-0.8, 0.8]) b.kasten(x, y + 0.14, z + s, 0.12, 0.2, 0.12, 0x9fd0c8); } }
// Durchhängender Draht
export function draht(b, p, q, durchhang = 1.2, farbe = 0x2f2a28, dicke = 0.05) {
  let vor = p; const n = 7;
  for (let i = 1; i <= n; i++) { const t = i / n, c = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - Math.sin(t * Math.PI) * durchhang, p[2] + (q[2] - p[2]) * t]; b.balken(vor, c, dicke, farbe, { enden: false }); vor = c; }
}
export function holzstapel(b, x, z, dreh = 0) { b.wo(x, 0, z, dreh, () => { for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - r; i++) b.wo(-1 + i * 0.4 + r * 0.2, 0.2 + r * 0.34, 0, 0, () => b.neig(0, 0, 0, 'x', Math.PI / 2, () => b.zylinder(0, -0.8, 0, 0.19, 0.19, 1.6, 6, 0x7a5638, { deckel: 0xd0a878 }))); }); }

/* ------------------------------------------------------------------
   Pflanzen und Steine
------------------------------------------------------------------ */
export function kaktus(b, x, y, z, h = 4) {
  const f = eins(b, [0x5f8a4a, 0x6b9450, 0x547d48]);
  b.wo(x, y, z, b.z() * 6, () => {
    b.zylinder(0, 0, 0, 0.36, 0.33, h, 7, f, { m: M.latten, oben: false }); b.zylinder(0, h, 0, 0.33, 0.1, 0.3, 7, f, { hell: 1.1 });
    for (const s of b.z() < 0.4 ? [1] : [1, -1]) { const y0 = h * (0.35 + b.z() * 0.2), l = h * (0.25 + b.z() * 0.2); b.balken([0, y0, 0], [s * 0.95, y0 + 0.1, 0], 0.46, f); b.zylinder(s * 0.95, y0 - 0.1, 0, 0.25, 0.23, l + 0.2, 6, f, { m: M.latten, oben: false }); b.zylinder(s * 0.95, y0 + l + 0.1, 0, 0.23, 0.06, 0.22, 6, f, { hell: 1.1 }); }
  });
}
export function busch(b, x, y, z, r = 0.8, farbe) { b.klumpen(x, y + r * 0.35, z, r, farbe ?? eins(b, [0x8a8a48, 0x7a8648, 0x9a8e50, 0x6b7a42]), { sy: 0.75, unruhe: 0.35, unten: 0.6, m: M.laub, flachUnten: true }); }
export function pappel(b, x, y, z, s = 1, farbe) {
  const f = farbe ?? eins(b, [0x7a9242, 0x6b8a3e, 0x8a9a44, 0x5f8040, 0xa89a3c]);
  b.wo(x, y, z, b.z() * 6, () => {
    b.zylinder(0, 0, 0, 0.42, 0.26, 3, 6, 0x6f523a, { oben: false }); b.balken([0, 2.4, 0], [1.1, 4, 0.3], 0.26, 0x6f523a); b.balken([0, 2.6, 0], [-1, 4.1, -0.4], 0.24, 0x6f523a);
    b.klumpen(0, 5.4, 0, 2.3, f, { fein: true, sy: 0.95, unruhe: 0.13, unten: 0.58, m: M.laub });
    b.klumpen(1.6, 4.3, 0.5, 1.5, f, { unruhe: 0.2, unten: 0.6, m: M.laub }); b.klumpen(-1.5, 4.5, -0.3, 1.6, f, { unruhe: 0.2, unten: 0.6, m: M.laub }); b.klumpen(0.2, 4.2, 1.4, 1.3, f, { unruhe: 0.2, unten: 0.6, m: M.laub });
  }, s);
}
export function kiefer(b, x, y, z, s = 1, schnee = 0) {
  const f = eins(b, [0x3f6242, 0x486b46, 0x395a40]);
  b.wo(x, y, z, b.z() * 6, () => { b.zylinder(0, 0, 0, 0.28, 0.2, 1.4, 5, 0x5a4030, { oben: false }); [[1.9, 0.9, 2.6], [1.5, 2.4, 2.4], [1.05, 3.9, 2.2], [0.62, 5.4, 1.9]].forEach(([r, yy, h], i) => b.zylinder(0, yy, 0, r, 0, h, 7, schnee > i / 4 ? f : f, { hell: 0.8 + i * 0.1, m: M.laub, start: i })); if (schnee) b.zylinder(0, 6.2, 0, 0.42, 0, 1.2, 7, 0xeef2f4); }, s);
}
export function stein(b, x, y, z, r = 1, farbe) { b.klumpen(x, y + r * 0.2, z, r, farbe ?? eins(b, [0xa87a5a, 0x9a7058, 0xb58a66]), { sy: 0.65, unruhe: 0.28, unten: 0.65, oben: 1.12 }); }
export function schilf(b, x, y, z) { for (let i = 0; i < 6; i++) { const a = b.z() * 6, r = b.z() * 0.7, h = 1 + b.z() * 1.1; b.balken([x + Math.cos(a) * r, y, z + Math.sin(a) * r], [x + Math.cos(a) * r * 1.5, y + h, z + Math.sin(a) * r * 1.5], 0.09, eins(b, [0x8a9a4a, 0x9aa050, 0x788a44]), { enden: false }); } }
export function feuerstelle(b, x, z) {
  b.wo(x, 0, z, 0, () => { for (let i = 0; i < 8; i++) { const a = i * 0.785; stein(b, Math.cos(a) * 0.9, 0, Math.sin(a) * 0.9, 0.26, 0x8a7d70); } for (let i = 0; i < 4; i++) { const a = i * 0.8; b.balken([Math.cos(a) * 0.7, 0.1, Math.sin(a) * 0.7], [-Math.cos(a) * 0.2, 0.6, -Math.sin(a) * 0.2], 0.16, 0x3f2a1c); } b.zylinder(0, 0.15, 0, 0.42, 0, 1.15, 6, 0xffa030, { glut: 1, immer: true, phase: 0.3 }); b.zylinder(0.2, 0.1, 0.15, 0.24, 0, 0.75, 5, 0xffd060, { glut: 1, immer: true, phase: 1 }); b.lampe(0, 0.8, 0, { r: 13, kraft: 1.5, farbe: 0xff8a30, immer: true, gross: 1.4 }); });
}
export function grabkreuz(b, x, z, art = 0) { if (art % 3 === 2) { b.kasten(x, 0, z, 0.75, 0.9, 0.2, 0xb0a898); b.zylinder(x, 0.9, z, 0.37, 0.2, 0.25, 6, 0xb0a898); } else { b.kasten(x, 0, z, 0.14, 1.25, 0.12, 0xd8ccb8); b.kasten(x, 0.75, z, 0.7, 0.14, 0.12, 0xd8ccb8, { ohne: '' }); } }
