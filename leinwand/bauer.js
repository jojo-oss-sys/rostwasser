// Der Baukasten für die Stadt: sammelt Flächen, Kästen, Dächer, Fenster und Schilder in einem einzigen
// großen Netz (ein Zeichenaufruf für die ganze Stadt – wichtig für kleine Laptop-Grafik).
//
// Muster (Bretter, Schindeln, Ziegel …) rechnet das Material selbst aus den Maßen in Metern,
// deshalb bleibt bei Kamerafahrten alles scharf. Nachts leuchten Fenster und Laternen.
import * as THREE from '../vendor/three.min.js';

export const M = { glatt: 0, bretter: 1, schindeln: 2, ziegel: 3, latten: 4, stein: 5, scheibe: 6, blech: 7, schild: 8, fels: 9, stroh: 10, streifen: 11, laub: 12 };

// Zufall mit festem Startwert: die Stadt sieht jedes Mal gleich aus
export function wuerfel(s) { return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const speicher = new Map(), hilfsfarbe = new THREE.Color();
export function linear(hex) {
  let c = speicher.get(hex);
  if (!c) { hilfsfarbe.set(hex); c = [hilfsfarbe.r, hilfsfarbe.g, hilfsfarbe.b]; speicher.set(hex, c); }
  return c;
}

const IKO = (() => { const g = new THREE.IcosahedronGeometry(1, 0), g1 = new THREE.IcosahedronGeometry(1, 1); return [g.attributes.position.array, g1.attributes.position.array]; })();

export class Bauer {
  constructor(start = 7, ecken = 90000) {
    this.z = wuerfel(start);
    this.n = 0; this.ni = 0;
    this.platz(ecken, ecken * 2);
    this.m = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
    this.stapel = [];
    this.lampen = [];      // { x, y, z, r, kraft, farbe } in Weltkoordinaten
    this.rauch = [];       // Schornsteine
    this.schilder = null;  // Schilderwand (Textur), wird von außen gesetzt
  }

  platz(ecken, indizes) {
    const neu = (Typ, alt, n) => { const a = new Typ(n); if (alt) a.set(alt); return a; };
    this.pos = neu(Float32Array, this.pos, ecken * 3); this.nor = neu(Int8Array, this.nor, ecken * 4);
    this.far = neu(Uint8Array, this.far, ecken * 4); this.fl = neu(Float32Array, this.fl, ecken * 2);
    this.ext = neu(Uint8Array, this.ext, ecken * 4); this.idx = neu(Uint32Array, this.idx, indizes);
    this.max = ecken; this.maxI = indizes;
  }

  /* ---------------- Verschieben, Drehen, Skalieren (verschachtelt) ---------------- */
  // dreh: um die Hochachse; 0 = Vorderseite zeigt zum Betrachter (+z), π/2 = nach rechts (+x)
  wo(x, y, z, dreh, f, sx = 1, sy = sx, sz = sx) {
    const c = Math.cos(dreh), s = Math.sin(dreh);
    return this.mitMatrix([c * sx, 0, s * sz, x, 0, sy, 0, y, -s * sx, 0, c * sz, z], f);
  }
  // Neigen um die x-Achse (vor/zurück) oder z-Achse (seitlich)
  neig(x, y, z, um, w, f) {
    const c = Math.cos(w), s = Math.sin(w);
    return this.mitMatrix(um === 'x' ? [1, 0, 0, x, 0, c, -s, y, 0, s, c, z] : [c, -s, 0, x, s, c, 0, y, 0, 0, 1, z], f);
  }
  mitMatrix(b, f) {
    const a = this.m, r = new Array(12);
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 4; j++) r[i * 4 + j] = a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j] + (j === 3 ? a[i * 4 + 3] : 0);
    }
    this.stapel.push(a); this.m = r;
    try { f(this); } finally { this.m = this.stapel.pop(); }
    return this;
  }
  welt(x, y, z) { const m = this.m; return [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]]; }

  /* ---------------- Flächen ---------------- */
  // a, b, c, d gegen den Uhrzeigersinn (von außen gesehen). o: { m Muster, uv [u0,v0,u1,v1], glut, phase, immer, ab: Helligkeit unten, oben }
  viereck(a, b, c, d, farbe, o = {}) {
    if (this.n + 4 > this.max || this.ni + 6 > this.maxI) this.platz(this.max * 2, this.maxI * 2);
    const A = this.welt(...a), B = this.welt(...b), D = this.welt(...d), E = this.welt(...c);
    let nx = (B[1] - A[1]) * (D[2] - A[2]) - (B[2] - A[2]) * (D[1] - A[1]);
    let ny = (B[2] - A[2]) * (D[0] - A[0]) - (B[0] - A[0]) * (D[2] - A[2]);
    let nz = (B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0]);
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const uv = o.uv || [0, 0, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2])];
    const c0 = typeof farbe === 'number' || typeof farbe === 'string' ? linear(farbe) : farbe;
    const h = o.hell ?? 1, u = (o.unten ?? 1) * h, ob = (o.oben ?? 1) * h;
    const k = this.n;
    this.ecke(A, nx, ny, nz, c0, u, uv[0], uv[1], o); this.ecke(B, nx, ny, nz, c0, u, uv[2], uv[1], o);
    this.ecke(E, nx, ny, nz, c0, ob, uv[2], uv[3], o); this.ecke(D, nx, ny, nz, c0, ob, uv[0], uv[3], o);
    const i = this.idx; let q = this.ni;
    i[q++] = k; i[q++] = k + 1; i[q++] = k + 2; i[q++] = k; i[q++] = k + 2; i[q++] = k + 3; this.ni = q;
  }
  dreieck(a, b, c, farbe, o = {}) {
    if (this.n + 3 > this.max || this.ni + 3 > this.maxI) this.platz(this.max * 2, this.maxI * 2);
    const A = this.welt(...a), B = this.welt(...b), D = this.welt(...c);
    let nx = (B[1] - A[1]) * (D[2] - A[2]) - (B[2] - A[2]) * (D[1] - A[1]);
    let ny = (B[2] - A[2]) * (D[0] - A[0]) - (B[0] - A[0]) * (D[2] - A[2]);
    let nz = (B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0]);
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const c0 = typeof farbe === 'number' || typeof farbe === 'string' ? linear(farbe) : farbe, h = o.hell ?? 1;
    const uv = o.uvs || [a[0], a[1], b[0], b[1], c[0], c[1]], k = this.n;
    this.ecke(A, nx, ny, nz, c0, h * (o.unten ?? 1), uv[0], uv[1], o); this.ecke(B, nx, ny, nz, c0, h * (o.unten ?? 1), uv[2], uv[3], o); this.ecke(D, nx, ny, nz, c0, h * (o.oben ?? 1), uv[4], uv[5], o);
    const i = this.idx; let q = this.ni; i[q++] = k; i[q++] = k + 1; i[q++] = k + 2; this.ni = q;
  }
  ecke(P, nx, ny, nz, c, hell, u, v, o) {
    const n = this.n++, p3 = n * 3, p4 = n * 4, f = this.far, e = this.ext;
    this.pos[p3] = P[0]; this.pos[p3 + 1] = P[1]; this.pos[p3 + 2] = P[2];
    this.nor[p4] = nx * 127; this.nor[p4 + 1] = ny * 127; this.nor[p4 + 2] = nz * 127;
    f[p4] = Math.min(255, 255 * Math.sqrt(c[0] * hell)); f[p4 + 1] = Math.min(255, 255 * Math.sqrt(c[1] * hell)); f[p4 + 2] = Math.min(255, 255 * Math.sqrt(c[2] * hell)); f[p4 + 3] = 255;
    this.fl[n * 2] = u; this.fl[n * 2 + 1] = v;
    e[p4] = o.m || 0; e[p4 + 1] = Math.round(255 * (o.glut || 0)); e[p4 + 2] = Math.round(255 * (o.phase || 0)); e[p4 + 3] = o.immer ? 255 : 0;
  }

  /* ---------------- Körper ---------------- */
  // Kasten: x, z = Mitte, y = Unterkante. o.ohne: Seiten weglassen (v h l r o u), o.oben: Farbe der Oberseite
  kasten(x, y, z, w, h, d, farbe, o = {}) {
    const a = x - w / 2, b = x + w / 2, e = z - d / 2, f = z + d / 2, t = y + h, ohne = o.ohne || 'u';
    const s = o.schmutz ? { ...o, unten: 1 - o.schmutz } : o, seite = { ...s, hell: (o.hell ?? 1) };
    if (!ohne.includes('v')) this.viereck([a, y, f], [b, y, f], [b, t, f], [a, t, f], farbe, { ...seite, uv: [a, y, b, t] });
    if (!ohne.includes('h')) this.viereck([b, y, e], [a, y, e], [a, t, e], [b, t, e], farbe, { ...seite, uv: [-b, y, -a, t] });
    if (!ohne.includes('r')) this.viereck([b, y, f], [b, y, e], [b, t, e], [b, t, f], farbe, { ...seite, uv: [-f, y, -e, t] });
    if (!ohne.includes('l')) this.viereck([a, y, e], [a, y, f], [a, t, f], [a, t, e], farbe, { ...seite, uv: [e, y, f, t] });
    if (!ohne.includes('o')) this.viereck([a, t, f], [b, t, f], [b, t, e], [a, t, e], o.deckel ?? farbe, { m: o.deckelMuster ?? 0, hell: o.hell, uv: [a, -f, b, -e] });
    if (!ohne.includes('u')) this.viereck([a, y, e], [b, y, e], [b, y, f], [a, y, f], farbe, { hell: 0.6 });
  }
  // Platte mit Dicke; a, b, c, d = Oberseite gegen den Uhrzeigersinn
  platte(a, b, c, d, dicke, farbe, o = {}) {
    const u = (p) => [p[0], p[1] - dicke, p[2]], r = { hell: 0.8 };
    this.viereck(a, b, c, d, farbe, o);
    this.viereck(u(a), u(b), b, a, o.rand ?? farbe, r); this.viereck(u(b), u(c), c, b, o.rand ?? farbe, r);
    this.viereck(u(c), u(d), d, c, o.rand ?? farbe, r); this.viereck(u(d), u(a), a, d, o.rand ?? farbe, r);
    if (o.unterseite !== false) this.viereck(u(d), u(c), u(b), u(a), o.rand ?? farbe, { hell: 0.55 });
  }
  // Satteldach auf einem Haus w × d ab Höhe y. first: 'x' (First quer) oder 'z' (First nach hinten)
  satteldach(x, y, z, w, d, h, farbe, o = {}) {
    const ue = o.ueber ?? 0.45, di = o.dicke ?? 0.16, m = o.m ?? M.schindeln, g = o.giebel, gm = o.giebelMuster ?? M.bretter;
    if ((o.first || 'x') === 'x') {
      const st = h / (d / 2), yr = y - ue * st, a = x - w / 2 - ue, b = x + w / 2 + ue, v = z + d / 2 + ue, n = z - d / 2 - ue, l = Math.hypot(d / 2 + ue, h + ue * st);
      this.platte([a, yr, v], [b, yr, v], [b, y + h, z], [a, y + h, z], di, farbe, { m, uv: [a, 0, b, l], rand: o.rand });
      this.platte([b, yr, n], [a, yr, n], [a, y + h, z], [b, y + h, z], di, farbe, { m, uv: [-b, 0, -a, l], rand: o.rand, hell: 0.97 });
      if (g !== undefined) for (const s of [-1, 1]) {
        const q = x + s * w / 2, p = [[q, y, z + s * d / 2], [q, y, z - s * d / 2], [q, y + h - di, z]];
        this.dreieck(...p, g, { m: gm, uvs: [0, y, d, y, d / 2, y + h] });
      }
    } else {
      const st = h / (w / 2), yr = y - ue * st, v = z + d / 2 + (o.vorn ?? ue), n = z - d / 2 - ue, a = x - w / 2 - ue, b = x + w / 2 + ue, l = Math.hypot(w / 2 + ue, h + ue * st);
      this.platte([b, yr, v], [b, yr, n], [x, y + h, n], [x, y + h, v], di, farbe, { m, uv: [-v, 0, -n, l], rand: o.rand });
      this.platte([a, yr, n], [a, yr, v], [x, y + h, v], [x, y + h, n], di, farbe, { m, uv: [n, 0, v, l], rand: o.rand, hell: 0.97 });
      if (g !== undefined) for (const s of [-1, 1]) {
        const q = z + s * d / 2;
        this.dreieck([x - s * w / 2, y, q], [x + s * w / 2, y, q], [x, y + h - di, q], g, { m: gm, uvs: [-w / 2, y, w / 2, y, 0, y + h] });
      }
    }
  }
  // Walmdach (alle vier Seiten schräg); f = Länge des Firsts entlang x
  walmdach(x, y, z, w, d, h, f, farbe, o = {}) {
    const ue = o.ueber ?? 0.6, a = x - w / 2 - ue, b = x + w / 2 + ue, v = z + d / 2 + ue, n = z - d / 2 - ue, t = y + h, l = x - f / 2, r = x + f / 2, m = o.m ?? M.schindeln;
    const s1 = Math.hypot(d / 2 + ue, h), s2 = Math.hypot((w - f) / 2 + ue, h);
    this.viereck([a, y, v], [b, y, v], [r, t, z], [l, t, z], farbe, { m, uv: [a, 0, b, s1] });
    this.viereck([b, y, n], [a, y, n], [l, t, z], [r, t, z], farbe, { m, uv: [-b, 0, -a, s1] });
    this.dreieck([b, y, v], [b, y, n], [r, t, z], farbe, { m, uvs: [-v, 0, -n, 0, -z, s2] });
    this.dreieck([a, y, n], [a, y, v], [l, t, z], farbe, { m, uvs: [n, 0, v, 0, z, s2] });
    this.kasten(x, y - 0.18, z, w + 2 * ue, 0.18, d + 2 * ue, o.rand ?? farbe, { hell: 0.75, ohne: '' });
  }
  zylinder(x, y, z, r0, r1, h, n, farbe, o = {}) {
    const p = (r, k, yy) => { const a = (k / n) * Math.PI * 2 + (o.start || 0); return [x + Math.sin(a) * r, yy, z + Math.cos(a) * r]; };
    for (let k = 0; k < n; k++) {
      const seite = { m: o.m, hell: o.hell, unten: o.schmutz ? 1 - o.schmutz : 1, glut: o.glut, phase: o.phase, immer: o.immer, uv: [k * 2 * Math.PI * r0 / n, y, (k + 1) * 2 * Math.PI * r0 / n, y + h] };
      if (r1 > 0.001) this.viereck(p(r0, k, y), p(r0, k + 1, y), p(r1, k + 1, y + h), p(r1, k, y + h), farbe, seite);
      else this.dreieck(p(r0, k, y), p(r0, k + 1, y), [x, y + h, z], farbe, { ...seite, uvs: [0, y, 1, y, 0.5, y + h] });
      if (r1 > 0.001 && o.oben !== false) this.dreieck(p(r1, k, y + h), p(r1, k + 1, y + h), [x, y + h, z], o.deckel ?? farbe, { hell: o.hell });
    }
  }
  // Balken zwischen zwei Punkten
  balken(a, b, dicke, farbe, o = {}) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1e-6, r = dicke / 2;
    let ux = -dz / l, uz = dx / l; const w = Math.hypot(ux, uz);
    if (w < 0.05) { ux = 1; uz = 0; } else { ux /= w; uz /= w; }
    const vx = (dy / l) * uz, vy = (dz / l) * ux - (dx / l) * uz, vz = -(dy / l) * ux;
    const e = (p, s, t) => [p[0] + (ux * s + vx * t) * r, p[1] + vy * t * r, p[2] + (uz * s + vz * t) * r];
    const k = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let i = 0; i < 4; i++) { const [s, t] = k[i], [q, v] = k[(i + 1) % 4]; this.viereck(e(a, s, t), e(a, q, v), e(b, q, v), e(b, s, t), farbe, o); }
    if (o.enden !== false) { this.viereck(e(a, -1, -1), e(a, -1, 1), e(a, 1, 1), e(a, 1, -1), farbe, o); this.viereck(e(b, -1, -1), e(b, 1, -1), e(b, 1, 1), e(b, -1, 1), farbe, o); }
  }
  // Unregelmäßiger Klumpen (Baumkronen, Büsche, Steine). o: { sy Stauchung, unruhe, fein, unten, oben }
  klumpen(x, y, z, r, farbe, o = {}) {
    const g = IKO[o.fein ? 1 : 0], u = o.unruhe ?? 0.22, sy = o.sy ?? 1, zuf = new Map(), c = linear(farbe);
    const dr = this.z() * 6.28, cs = Math.cos(dr), sn = Math.sin(dr);
    const pkt = (i) => {
      const k = Math.round(g[i] * 99) + ',' + Math.round(g[i + 1] * 99) + ',' + Math.round(g[i + 2] * 99);
      let f = zuf.get(k); if (f === undefined) { f = 1 + (this.z() - 0.5) * 2 * u; zuf.set(k, f); }
      const px = (g[i] * cs + g[i + 2] * sn) * f, pz = (g[i + 2] * cs - g[i] * sn) * f;
      return [x + px * r, y + g[i + 1] * f * r * sy, z + pz * r];
    };
    for (let i = 0; i < g.length; i += 9) {
      const my = (g[i + 1] + g[i + 4] + g[i + 7]) / 3;
      if (o.flachUnten && my < -0.6) continue;
      const h = (o.unten ?? 0.7) + ((o.oben ?? 1.15) - (o.unten ?? 0.7)) * (my * 0.5 + 0.5) + (this.z() - 0.5) * 0.12;
      this.dreieck(pkt(i), pkt(i + 3), pkt(i + 6), c, { hell: h, m: o.m });
    }
  }
  // Senkrecht hochgezogenes Vieleck: umriss [[x, y], …] in der Ebene der Vorderseite, von z0 (hinten) bis z1 (vorn)
  scheibe(umriss, z0, z1, farbe, o = {}) {
    const n = umriss.length, mx = umriss.reduce((s, p) => s + p[0], 0) / n, my = umriss.reduce((s, p) => s + p[1], 0) / n;
    for (let i = 0; i < n; i++) {
      const [ax, ay] = umriss[i], [bx, by] = umriss[(i + 1) % n];
      this.dreieck([ax, ay, z1], [bx, by, z1], [mx, my, z1], farbe, o);
      if (o.hinten !== false) this.dreieck([bx, by, z0], [ax, ay, z0], [mx, my, z0], farbe, { ...o, hell: (o.hell ?? 1) * 0.9 });
      this.viereck([bx, by, z1], [ax, ay, z1], [ax, ay, z0], [bx, by, z0], o.kante ?? farbe, { hell: (o.hell ?? 1) * (by === ay && ax > bx ? 1 : 0.85) });
    }
  }

  /* ---------------- Teile am Haus (Vorderseite = Ebene z, Blick nach +z) ---------------- */
  aufSeite(seite, w, d, f) {
    const s = { vorn: [0, d / 2, 0], hinten: [0, -d / 2, Math.PI], rechts: [w / 2, 0, Math.PI / 2], links: [-w / 2, 0, -Math.PI / 2] }[seite];
    this.wo(s[0], 0, s[1], s[2], () => f(seite === 'vorn' || seite === 'hinten' ? w : d));
  }
  fenster(x, y, z, w, h, o = {}) {
    const an = o.an ?? this.z() < 0.72, ph = 0.05 + this.z() * 0.9, r = o.rahmen ?? 0xe9dcc0;
    this.kasten(x, y - 0.09, z + 0.05, w + 0.24, h + 0.18, 0.1, r, { ohne: 'hu' });
    this.viereck([x - w / 2, y, z + 0.115], [x + w / 2, y, z + 0.115], [x + w / 2, y + h, z + 0.115], [x - w / 2, y + h, z + 0.115], o.glas ?? 0x33454f,
      { m: M.scheibe, uv: [0, 0, o.nx ?? 2, o.ny ?? 2], glut: an ? 1 : 0, phase: ph });
    this.kasten(x, y - 0.2, z + 0.12, w + 0.4, 0.1, 0.26, r, { ohne: 'hu' });
    if (o.sturz) this.kasten(x, y + h + 0.1, z + 0.1, w + 0.44, 0.16, 0.24, r, { ohne: 'hu' });
    if (o.laden) for (const s of [-1, 1]) this.kasten(x + s * (w / 2 + 0.34), y - 0.05, z + 0.05, 0.44, h + 0.1, 0.1, o.laden, { ohne: 'hu', m: M.bretter });
    if (an && y < 3) this.lampe(x, y + 0.3, z + 1.3, { r: 4.5, kraft: 0.32, punkt: false });
  }
  tuer(x, y, z, w, h, farbe, o = {}) {
    const r = o.rahmen ?? 0xe9dcc0;
    this.kasten(x, y, z + 0.05, w + 0.3, h + 0.16, 0.1, r, { ohne: 'hu' });
    this.kasten(x, y, z + 0.09, w, h, 0.08, farbe, { ohne: 'hu', m: M.latten, schmutz: 0.25 });
    if (o.fenster) this.viereck([x - w * 0.32, y + h * 0.5, z + 0.14], [x + w * 0.32, y + h * 0.5, z + 0.14], [x + w * 0.32, y + h * 0.88, z + 0.14], [x - w * 0.32, y + h * 0.88, z + 0.14], 0x33454f, { m: M.scheibe, uv: [0, 0, 2, 1], glut: 1, phase: 0.2 + this.z() * 0.4 });
  }
  // Schild mit Schrift. stil: { grund, schrift, rahmen, zusatz }
  schild(text, x, y, z, w, h, stil = {}) {
    if (stil.kasten !== false) this.kasten(x, y, z - 0.06, w, h, 0.12, stil.rahmen ?? stil.grund ?? 0x3a2418, { ohne: '' });
    const uv = this.schilder.platz(text, w, h, stil);
    this.viereck([x - w / 2, y, z + 0.015], [x + w / 2, y, z + 0.015], [x + w / 2, y + h, z + 0.015], [x - w / 2, y + h, z + 0.015], 0xffffff, { m: M.schild, uv });
  }
  // Licht für die Nacht. punkt: sichtbarer Lichtschein
  lampe(x, y, z, o = {}) {
    const [a, b, c] = this.welt(x, y, z);
    this.lampen.push({ x: a, y: b, z: c, r: o.r ?? 9, kraft: o.kraft ?? 1, farbe: o.farbe ?? 0xffb65c, punkt: o.punkt ?? true, gross: o.gross ?? 1, immer: !!o.immer });
  }
  schornsteinrauch(x, y, z, staerke = 1) { const [a, b, c] = this.welt(x, y, z); this.rauch.push({ x: a, y: b, z: c, staerke }); }

  netz(material) {
    const g = new THREE.BufferGeometry(), n = this.n;
    g.setAttribute('position', new THREE.BufferAttribute(this.pos.slice(0, n * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nor.slice(0, n * 4), 4, true));
    g.setAttribute('aFarbe', new THREE.BufferAttribute(this.far.slice(0, n * 4), 4, true));
    g.setAttribute('aFl', new THREE.BufferAttribute(this.fl.slice(0, n * 2), 2));
    g.setAttribute('aExtra', new THREE.BufferAttribute(this.ext.slice(0, n * 4), 4, true));
    g.setIndex(new THREE.BufferAttribute(this.idx.slice(0, this.ni), 1));
    const m = new THREE.Mesh(g, material);
    m.castShadow = m.receiveShadow = true;
    return m;
  }
}

/* ------------------------------------------------------------------
   Schilderwand: alle Schilder der Stadt auf einer großen Textur
------------------------------------------------------------------ */
export class Schilderwand {
  constructor(groesse = 2048, proMeter = 72) {
    this.c = document.createElement('canvas'); this.c.width = this.c.height = groesse;
    this.g = this.c.getContext('2d'); this.gr = groesse; this.pm = proMeter;
    this.x = 4; this.y = 4; this.zeile = 0; this.fertig = new Map();
    this.g.fillStyle = '#6b4a2e'; this.g.fillRect(0, 0, groesse, groesse);
    this.textur = new THREE.CanvasTexture(this.c);
    this.textur.colorSpace = THREE.SRGBColorSpace; this.textur.anisotropy = 4;
  }
  platz(text, w, h, stil) {
    const key = JSON.stringify([text, w, h, stil]);
    if (this.fertig.has(key)) return this.fertig.get(key);
    const pw = Math.round(w * this.pm), ph = Math.round(h * this.pm), g = this.g;
    if (this.x + pw + 6 > this.gr) { this.x = 4; this.y += this.zeile + 6; this.zeile = 0; }
    if (this.y + ph + 6 > this.gr) { console.warn('Schilderwand voll:', text); return [0, 0, 0.001, 0.001]; }
    const x = this.x, y = this.y; this.x += pw + 6; this.zeile = Math.max(this.zeile, ph);
    const css = (f) => (typeof f === 'number' ? '#' + f.toString(16).padStart(6, '0') : f);
    g.save(); g.beginPath(); g.rect(x - 2, y - 2, pw + 4, ph + 4); g.clip();
    g.fillStyle = css(stil.grund ?? 0x3a2418); g.fillRect(x - 2, y - 2, pw + 4, ph + 4);
    // Holzmaserung
    for (let i = 0; i < ph / 5; i++) { g.fillStyle = `rgba(${i % 2 ? '0,0,0' : '255,235,200'},${0.03 + 0.05 * ((i * 7919) % 10) / 10})`; g.fillRect(x, y + ((i * 137) % ph), pw, 1 + (i % 3)); }
    const rand = Math.max(2, Math.min(pw, ph) * 0.05);
    if (stil.linie !== false) { g.strokeStyle = css(stil.schrift ?? 0xf3dfae); g.globalAlpha = 0.75; g.lineWidth = Math.max(1.5, rand * 0.5); g.strokeRect(x + rand, y + rand, pw - 2 * rand, ph - 2 * rand); g.globalAlpha = 1; }
    const zeilen = String(text).split('\n'), zh = (ph - 2.6 * rand) / zeilen.length;
    g.fillStyle = css(stil.schrift ?? 0xf3dfae); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    zeilen.forEach((t, i) => {
      let px = zh * 1.02; const f = stil.zier ? 'Rostwasser Zier' : 'Rostwasser';
      g.font = `${px}px "${f}"`;
      const breite = g.measureText(t).width, platz = pw - 5 * rand, sx = Math.min(1, platz / breite);
      g.save(); g.translate(x + pw / 2, y + 1.3 * rand + zh * (i + 0.5) + px * 0.35); g.scale(sx, 1);
      if (stil.schatten !== false) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillText(t, px * 0.045, px * 0.05); g.fillStyle = css(stil.schrift ?? 0xf3dfae); }
      g.fillText(t, 0, 0); g.restore();
    });
    if (stil.malen) stil.malen(g, x, y, pw, ph);
    g.restore();
    this.textur.needsUpdate = true;
    const uv = [x / this.gr, 1 - (y + ph) / this.gr, (x + pw) / this.gr, 1 - y / this.gr];
    this.fertig.set(key, uv);
    return uv;
  }
}

/* ------------------------------------------------------------------
   Das Material: Muster, Fensterlicht und der Schein der Laternen
------------------------------------------------------------------ */
export const welt = {
  uNacht: { value: 0 }, uZeit: { value: 0 }, uSchilder: { value: null }, uLicht: { value: null },
  uFeld: { value: new THREE.Vector4(-150, -120, 1 / 320, 1 / 250) },   // Ausschnitt der Boden- und Lichtkarte
};

const KOPF_ECKE = /* glsl */`
attribute vec4 aFarbe; attribute vec2 aFl; attribute vec4 aExtra;
varying vec3 vFarbe; varying vec2 vFl; varying vec4 vExtra; varying vec3 vWelt;
#include <common>`;

const KOPF_PIXEL = /* glsl */`
uniform float uNacht, uZeit; uniform sampler2D uSchilder, uLicht; uniform vec4 uFeld;
varying vec3 vFarbe; varying vec2 vFl; varying vec4 vExtra; varying vec3 vWelt;
float z1(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
float z2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float rauschen(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(z2(i), z2(i + vec2(1., 0.)), f.x), mix(z2(i + vec2(0., 1.)), z2(i + vec2(1., 1.)), f.x), f.y); }
float glas = 1.;
#include <common>`;

const MUSTER = /* glsl */`
diffuseColor.rgb *= vFarbe;
int muster = int(vExtra.x * 255. + .5);
vec2 dF = fwidth(vFl), uvx = dFdx(vFl), uvy = dFdy(vFl);
if (muster == 1) {                                   // waagerechte Bretter
  float v = vFl.y / .25, w = dF.y / .25, id = floor(v), f = fract(v), k = 1. - smoothstep(.3, .95, w);
  float br = z1(id * 7.1 + floor(vFl.x / 3.1 + z1(id) * 3.) * 13.7) - .5;
  diffuseColor.rgb *= 1. + k * (br * .22 - .45 * smoothstep(1. - max(.17, w), 1., f));
} else if (muster == 4) {                            // senkrechte Latten
  float v = vFl.x / .3, w = dF.x / .3, id = floor(v), f = fract(v), k = 1. - smoothstep(.3, .95, w);
  diffuseColor.rgb *= 1. + k * ((z1(id * 3.7) - .5) * .26 - .45 * smoothstep(1. - max(.13, w), 1., f));
} else if (muster == 2) {                            // Schindeln
  float v = vFl.y / .36, w = dF.y / .36, r = floor(v), f = fract(v), u = vFl.x / .34 + .5 * mod(r, 2.) + z1(r) * .3, wu = dF.x / .34;
  float k = 1. - smoothstep(.35, 1., w), ku = 1. - smoothstep(.3, .9, wu), id = z2(vec2(floor(u), r));
  diffuseColor.rgb *= 1. + (id - .5) * .3 * min(k, ku) - k * .4 * (1. - smoothstep(0., max(.2, w), f)) - ku * k * .22 * (1. - smoothstep(0., max(.1, wu), fract(u)));
  diffuseColor.rgb *= .93 + .14 * rauschen(vFl * .8);
} else if (muster == 3) {                            // Ziegel
  float v = vFl.y / .2, w = dF.y / .2, r = floor(v), u = vFl.x / .5 + .5 * mod(r, 2.), wu = dF.x / .5, k = 1. - smoothstep(.35, 1., max(w, wu));
  float fuge = max(1. - smoothstep(0., max(.16, w), fract(v)), 1. - smoothstep(0., max(.08, wu), fract(u)));
  diffuseColor.rgb *= 1. + (z2(vec2(floor(u), r)) - .5) * .34 * k;
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.55, .48, .38), fuge * .5 * k);
} else if (muster == 5) {                            // Bruchstein
  float v = vFl.y / .55, w = dF.y / .55, r = floor(v), u = vFl.x / .95 + z1(r) * .9, wu = dF.x / .95, k = 1. - smoothstep(.35, 1., max(w, wu));
  float fuge = max(1. - smoothstep(0., max(.1, w), fract(v)), 1. - smoothstep(0., max(.07, wu), fract(u)));
  diffuseColor.rgb *= (1. + (z2(vec2(floor(u), r)) - .5) * .3 * k) * (1. - .4 * fuge * k);
} else if (muster == 6) {                            // Fensterscheibe mit Sprossen
  vec2 f = abs(fract(vFl) - .5), w = max(dF, vec2(.07));
  float sprosse = max(smoothstep(.5 - w.x, .5, f.x), smoothstep(.5 - w.y, .5, f.y));
  diffuseColor.rgb = mix(diffuseColor.rgb * (1. + .9 * fract(vFl.x * .5 + vFl.y * .35)), vec3(.74, .66, .5), sprosse * .85);
  glas = 1. - sprosse * .75;
} else if (muster == 7) {                            // Wellblech
  float w = dF.x * 4.5, k = 1. - smoothstep(.4, 1.2, w);
  diffuseColor.rgb *= (1. + .22 * sin(vFl.x * 28.3) * k) * (.82 + .3 * rauschen(vFl * vec2(1.4, .5)));
} else if (muster == 8) {                            // Schild
  diffuseColor.rgb = textureGrad(uSchilder, vFl, uvx, uvy).rgb;
} else if (muster == 9) {                            // Felsschichten
  float s = vWelt.y * .62 + rauschen(vWelt.xz * .06) * 2.6, id = floor(s), f = fract(s);
  float b = mix(z1(id), z1(id + 1.), smoothstep(.72, 1., f));
  diffuseColor.rgb *= mix(vec3(.68, .56, .52), vec3(1.32, 1.24, 1.08), b);
  diffuseColor.rgb *= .84 + .32 * rauschen(vec2(dot(vWelt.xz, vec2(.7, .6)) * 1.3, vWelt.y * .35));
} else if (muster == 10) {                           // Stroh, trockenes Holz
  diffuseColor.rgb *= .8 + .4 * rauschen(vFl * vec2(22., 5.));
} else if (muster == 11) {                           // gestreifter Stoff
  float s = smoothstep(.5 - dF.x, .5 + dF.x, abs(fract(vFl.x / 1.1) - .5) * 2.);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .78, .62), s);
} else if (muster == 12) {                           // Laub
  diffuseColor.rgb *= .78 + .44 * rauschen(vWelt.xz * 1.7 + vWelt.y * 1.3);
}`;

const LICHT = /* glsl */`
{
  float an = vExtra.w > .5 ? 1. : smoothstep(vExtra.z * .75, vExtra.z * .75 + .14, uNacht);
  float fl = vExtra.w > .5 ? .8 + .2 * sin(uZeit * 11. + vWelt.x * 3.) * sin(uZeit * 7.3 + vWelt.z) : 1.;
  totalEmissiveRadiance += vExtra.y * an * fl * glas * mix(vec3(1., .5, .13), vec3(1., .66, .26), vExtra.z) * 1.25;
  if (uNacht > .01) {
    vec3 l = texture2D(uLicht, (vWelt.xz - uFeld.xy) * uFeld.zw * vec2(1., -1.) + vec2(0., 1.)).rgb;
    totalEmissiveRadiance += diffuseColor.rgb * l * l * uNacht * exp(-max(vWelt.y, 0.) * .14) * 2.6;
  }
}
#include <emissivemap_fragment>`;

// boden: Textur wird über die Farbe gelegt (Deckkraft der Textur blendet zum Rand hin aus)
export function stadtMaterial(o = {}) {
  const m = new THREE.MeshLambertMaterial({ side: o.side ?? THREE.FrontSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, welt, o.boden ? { uBoden: { value: o.boden } } : {});
    s.vertexShader = s.vertexShader.replace('#include <common>', KOPF_ECKE)
      .replace('#include <project_vertex>', '#include <project_vertex>\nvFarbe = aFarbe.rgb * aFarbe.rgb; vFl = aFl; vExtra = aExtra; vec4 wl = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nwl = instanceMatrix * wl;\n#endif\nvWelt = (modelMatrix * wl).xyz;');
    let f = s.fragmentShader.replace('#include <common>', (o.boden ? 'uniform sampler2D uBoden;\n' : '') + KOPF_PIXEL)
      .replace('#include <emissivemap_fragment>', LICHT);
    if (o.boden) f = f.replace('#include <color_fragment>', /* glsl */`
      vec2 bk = (vWelt.xz - uFeld.xy) * uFeld.zw * vec2(1., -1.) + vec2(0., 1.);
      vec4 bt = texture2D(uBoden, bk);
      float drin = step(0., bk.x) * step(bk.x, 1.) * step(0., bk.y) * step(bk.y, 1.);
      diffuseColor.rgb = mix(vFarbe, bt.rgb, bt.a * drin);
      float korn = rauschen(vWelt.xz * 3.1) * .5 + rauschen(vWelt.xz * 9.7) * .5, fern = 1. - smoothstep(.25, 1.2, fwidth(vWelt.x) * 3.);
      diffuseColor.rgb *= 1. + (korn - .5) * .26 * fern;
      if (int(vExtra.x * 255. + .5) == 9) { float sc = vWelt.y * .5 + rauschen(vWelt.xz * .05) * 2.; diffuseColor.rgb *= mix(.8, 1.18, z1(floor(sc))); }`);
    else f = f.replace('#include <color_fragment>', MUSTER);
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'stadt' + (o.boden ? 'B' : '');
  return m;
}
