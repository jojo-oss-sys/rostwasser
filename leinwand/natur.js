// Die Landschaft: Gelände, gemalter Boden mit Straßen, Fluss, Tafelberge, Gebirge, Pflanzen.
// Im Westen rote Wüste mit der Schlucht, im Osten grünes Gebirge, unten der Fluss.
import * as THREE from '../vendor/three.min.js';
import { M, wuerfel, linear, welt } from './bauer.js?v=47b709c2ad';
import { PLATZ, STRASSEN, FLUSS, GLEIS, flussAbstand, abstandZuLinie } from './plan.js?v=47b709c2ad';
import { ORTE } from '../gemeinsam/karte.js?v=47b709c2ad';
import * as H from './haeuser.js?v=47b709c2ad';

const klemm = (x, a, b) => Math.max(a, Math.min(b, x));
const weich = (a, b, x) => { const t = klemm((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/* ---------------- Rauschen ---------------- */
const zf = wuerfel(4711), TAB = Array.from({ length: 1024 }, () => zf());
const gitter = (i, j) => TAB[(((i * 73856093) ^ (j * 19349663)) >>> 0) % 1024];
export function rauschen(x, y) {
  const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g);
  return (gitter(i, j) * (1 - f) + gitter(i + 1, j) * f) * (1 - g) + (gitter(i, j + 1) * (1 - f) + gitter(i + 1, j + 1) * f) * g;
}
export function wolkig(x, y, n = 4) { let s = 0, a = 0.5, m = 0; for (let k = 0; k < n; k++) { s += a * rauschen(x, y); m += a; x = x * 2.03 + 11.3; y = y * 2.01 + 5.7; a *= 0.5; } return s / m; }
const grat = (x, y, n = 4) => { let s = 0, a = 0.5, m = 0; for (let k = 0; k < n; k++) { s += a * (1 - Math.abs(rauschen(x, y) * 2 - 1)); m += a; x = x * 2.1 + 3.1; y = y * 2.07 + 7.9; a *= 0.5; } return s / m; };

/* ---------------- Gelände ---------------- */
export const WASSER = -0.75;
const passWeg = STRASSEN.filter((s) => s.a === 'pass' || s.b === 'pass').map((s) => s.punkte);
export function hoehe(x, z) {
  const f = flussAbstand(x, z);
  let h = 0;
  // Umland: sanfte Wellen
  const drin = Math.hypot(Math.max(0, Math.abs(x) - 86), Math.max(0, z < 0 ? -z - 62 : z - 74));
  h += weich(4, 60, drin) * (wolkig(x * 0.022, z * 0.022) - 0.32) * 9;
  // Norden: Hügel
  h += weich(-78, -170, z) * (5 + 9 * wolkig(x * 0.014 + 5, z * 0.014, 3));
  // Westen: Hochebene
  h += weich(-104, -175, x) * (7 + 10 * wolkig(x * 0.02, z * 0.02, 3)) * (z < 85 ? 1 : weich(140, 90, z));
  // Osten: Gebirge, mit Einschnitt für den Bergpass und Tunnel für die Bahn
  let berg = weich(98, 176, x) * (18 + 62 * grat(x * 0.013, z * 0.013 + 3)) + weich(-58, -120, z) * weich(48, 120, x) * (10 + 48 * grat(x * 0.016 + 9, z * 0.016));
  berg *= 1 - 0.85 * weich(60, 130, z);
  let schnitt = 1;
  for (const p of passWeg) schnitt = Math.min(schnitt, weich(5, 22, abstandZuLinie(x, z, p, 4)));
  schnitt = Math.min(schnitt, weich(7, 24, Math.hypot(x - PLATZ.pass.x, z - PLATZ.pass.z)));
  if (x < GLEIS.bis + 1) schnitt = Math.min(schnitt, weich(4.5, 15, Math.abs(z - GLEIS.z))); else if (Math.abs(z - GLEIS.z) < 16) schnitt = Math.max(schnitt, weich(GLEIS.bis + 1, GLEIS.bis + 7, x));
  h += berg * schnitt;
  // südliches Ufer
  h += weich(112, 175, z) * (4 + 8 * wolkig(x * 0.018, z * 0.02 + 9, 3));
  // Flussbett
  const ufer = weich(FLUSS.breite * 0.5 + 9, FLUSS.breite * 0.5 - 2.5, f);
  h = h * (1 - weich(FLUSS.breite * 0.5 + 26, FLUSS.breite * 0.5 + 2, f)) - ufer * 2.6;
  return h;
}

const SAND = 0xd4a566, ROTSAND = 0xc47c4a, GRAS = 0x97994c, SAFTGRAS = 0x71883f, FELS = 0x9c6a50, GRAUFELS = 0x8d8074, SCHNEE = 0xf1f4f6, SCHLAMM = 0x9a7448;
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// Grundfarbe des Bodens (linear)
export function bodenfarbe(x, z, h, steil = 0) {
  const f = flussAbstand(x, z), n = wolkig(x * 0.035 + 3, z * 0.035, 4), fein = wolkig(x * 0.12, z * 0.12, 2);
  let c = mix(linear(SAND), linear(ROTSAND), klemm(weich(-20, -130, x) * 0.95 + (n - 0.5) * 0.5, 0, 1));
  const gruen = klemm(weich(20, 120, x) * 0.75 + weich(46, 14, f) * 0.95 + weich(-60, -130, z) * weich(-80, 10, x) * 0.35 - weich(-70, -120, x) * 0.5 + (n - 0.5) * 1.3, 0, 1);
  c = mix(c, mix(linear(GRAS), linear(SAFTGRAS), klemm(weich(60, 130, x) + weich(24, 12, f) * 0.8, 0, 1)), gruen * 0.85);
  c = mix(c, linear(x < 0 ? FELS : GRAUFELS), klemm(steil * 1.5 - 0.35, 0, 1));
  if (x > 60) c = mix(c, linear(SCHNEE), weich(38, 50, h + (fein - 0.5) * 14) * (1 - klemm(steil - 0.9, 0, 0.6)));
  c = mix(c, linear(SCHLAMM), weich(FLUSS.breite * 0.5 + 3.5, FLUSS.breite * 0.5 - 1, f) * 0.8);
  const hell = 0.86 + fein * 0.3;
  return [c[0] * hell, c[1] * hell, c[2] * hell];
}

// Geländenetz: in der Mitte fein, zum Horizont hin grob
export function gelaendeBauen(material) {
  const NX = 170, NZ = 140, dehn = (u, nah, fern) => Math.sign(u) * (Math.abs(u) * nah + Math.pow(Math.abs(u), 3.2) * fern);
  const xs = Array.from({ length: NX + 1 }, (_, i) => 15 + dehn((i / NX) * 2 - 1, 175, 620)), zs = Array.from({ length: NZ + 1 }, (_, j) => 5 + dehn((j / NZ) * 2 - 1, 150, 560));
  const n = (NX + 1) * (NZ + 1), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), far = new Uint8Array(n * 4), fl = new Float32Array(n * 2), ext = new Uint8Array(n * 4), idx = new Uint32Array(NX * NZ * 6);
  const hs = new Float32Array(n);
  for (let j = 0, k = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++, k++) hs[k] = hoehe(xs[i], zs[j]);
  for (let j = 0, k = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++, k++) {
    const x = xs[i], z = zs[j], h = hs[k], W = NX + 1;
    const dx = (hs[k + (i < NX ? 1 : 0)] - hs[k - (i > 0 ? 1 : 0)]) / (xs[Math.min(NX, i + 1)] - xs[Math.max(0, i - 1)]);
    const dz = (hs[k + (j < NZ ? W : 0)] - hs[k - (j > 0 ? W : 0)]) / (zs[Math.min(NZ, j + 1)] - zs[Math.max(0, j - 1)]);
    const l = Math.hypot(dx, 1, dz), c = bodenfarbe(x, z, h, Math.hypot(dx, dz));
    pos.set([x, h, z], k * 3); nor.set([-dx / l, 1 / l, -dz / l], k * 3);
    far.set([Math.min(255, 255 * Math.sqrt(c[0])), Math.min(255, 255 * Math.sqrt(c[1])), Math.min(255, 255 * Math.sqrt(c[2])), 255], k * 4);
    ext[k * 4] = Math.hypot(dx, dz) > 0.55 && (x < 0 || z < -90) ? M.fels : 0;
  }
  for (let j = 0, q = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; idx.set([a, c, d, a, d, b], q); q += 6; }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('aFarbe', new THREE.BufferAttribute(far, 4, true)); g.setAttribute('aFl', new THREE.BufferAttribute(fl, 2)); g.setAttribute('aExtra', new THREE.BufferAttribute(ext, 4, true));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  const m = new THREE.Mesh(g, material); m.receiveShadow = true;
  return m;
}

/* ------------------------------------------------------------------
   Gemalter Boden: Straßen, Plätze, Gleisbett, Schmutz unter den Häusern
------------------------------------------------------------------ */
export function bodenMalen(kataster, breite) {
  const F = welt.uFeld.value, W = 1 / F.z, D = 1 / F.w, pm = breite / W, c = document.createElement('canvas');
  c.width = breite; c.height = Math.round(D * pm);
  const g = c.getContext('2d'), z = wuerfel(99);
  // Grundfarbe aus derselben Formel wie das Gelände, grob gerechnet und weich vergrößert
  const s = 2.5, kw = Math.round(W / s), kh = Math.round(D / s), k = document.createElement('canvas'); k.width = kw; k.height = kh;
  const kg = k.getContext('2d'), bild = kg.createImageData(kw, kh), srgb = (v) => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
  for (let j = 0; j < kh; j++) for (let i = 0; i < kw; i++) {
    const x = F.x + (i + 0.5) * s, y = F.y + (j + 0.5) * s, h = hoehe(x, y), st = Math.hypot(hoehe(x + 1.5, y) - h, hoehe(x, y + 1.5) - h) / 1.5, f = bodenfarbe(x, y, h, st), q = (j * kw + i) * 4;
    bild.data[q] = srgb(f[0]); bild.data[q + 1] = srgb(f[1]); bild.data[q + 2] = srgb(f[2]); bild.data[q + 3] = 255;
  }
  kg.putImageData(bild, 0, 0);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(k, 0, 0, c.width, c.height);

  g.save(); g.scale(pm, pm); g.translate(-F.x, -F.y); g.lineCap = g.lineJoin = 'round';
  const fleck = (x, y, r, farbe, a) => { g.globalAlpha = a; g.fillStyle = farbe; g.beginPath(); g.ellipse(x, y, r, r * (0.6 + z() * 0.5), z() * 3, 0, 7); g.fill(); };
  const zug = (p, b, farbe, a, strich) => { g.globalAlpha = a; g.strokeStyle = farbe; g.lineWidth = b; g.setLineDash(strich || []); g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q.x, q.z) : g.moveTo(q.x, q.z))); g.stroke(); g.setLineDash([]); };
  const versetzt = (p, v) => p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; return { x: q.x - ((b.z - a.z) / l) * v, z: q.z + ((b.x - a.x) / l) * v }; });

  // Kleine Flecken: Kies, trockenes Gras
  for (let i = 0; i < 9000; i++) { const x = F.x + z() * W, y = F.y + z() * D; fleck(x, y, 0.2 + z() * 0.9, z() < 0.5 ? '#6e4a28' : z() < 0.6 ? '#f0d29a' : '#7f8440', 0.05 + z() * 0.1); }
  // Festgetretene Erde in der Stadt
  for (let i = 0; i < 1500; i++) { const a = z() * 6.283, r = Math.sqrt(z()); fleck(1 + Math.cos(a) * r * 62, 3 + Math.sin(a) * r * 50, 3 + z() * 6, z() < 0.5 ? '#b98a56' : '#c9a06a', 0.09); }
  // Dunkler Rand unter den Häusern
  g.globalAlpha = 1;
  for (const r of kataster.rechtecke) {
    g.save(); g.translate(r.x, r.z); g.rotate(-r.dreh);
    for (const [q, a] of [[2.4, 0.1], [1.5, 0.13], [0.8, 0.18]]) { g.globalAlpha = a; g.fillStyle = '#3a2210'; g.beginPath(); g.roundRect(-r.w / 2 - q, -r.d / 2 - q, r.w + 2 * q, r.d + 2 * q, q); g.fill(); }
    g.restore();
  }
  // Straßen
  for (const s of STRASSEN) {
    const p = s.punkte, b = s.breite;
    zug(p, b + 2.6, '#7d5630', 0.13); zug(p, b + 1.3, '#8a6238', 0.22); zug(p, b, s.stadt ? '#c29a66' : '#c79f6a', 0.85); zug(p, b * 0.6, '#d3ae7a', 0.5);
    for (const v of [-1.5, -0.55, 0.65, 1.55]) zug(versetzt(p, v + (z() - 0.5) * 0.4), 0.3, '#7a5228', 0.3);
    for (const q of p) for (let i = 0; i < 5; i++) { const a = z() * 6.28, r = z() * (b / 2 + 0.8); fleck(q.x + Math.cos(a) * r, q.z + Math.sin(a) * r, 0.15 + z() * 0.7, z() < 0.55 ? '#8f6536' : '#ead0a0', 0.12 + z() * 0.12); }
    for (const e of [-1, 1]) for (const q of versetzt(p, e * (b / 2 + 0.2))) if (z() < 0.6) fleck(q.x + (z() - 0.5) * 1.2, q.z + (z() - 0.5) * 1.2, 0.35 + z() * 0.6, '#c79f6a', 0.4);
  }
  // Gleisbett
  g.globalAlpha = 0.95; g.fillStyle = '#7f6d5c'; g.fillRect(GLEIS.von - 1.5, GLEIS.z - 2.1, GLEIS.bis - GLEIS.von - 2, 4.2);
  for (let i = 0; i < 1400; i++) fleck(GLEIS.von - 1.5 + z() * (GLEIS.bis - GLEIS.von - 2), GLEIS.z + (z() - 0.5) * 4.8, 0.12 + z() * 0.22, z() < 0.5 ? '#4d4137' : '#a8988a', 0.5);
  // Plätze: heller Kies mit farbigem Ring (Gold = Goldlager, Türkis = Fluchtweg)
  for (const [id, p] of Object.entries(PLATZ)) {
    const art = ORTE[id].art, r = p.r, ring = art === 'lager' ? '#f2b92e' : art === 'flucht' ? '#2fa7a0' : '#f3e6c8';
    g.globalAlpha = 0.2; g.fillStyle = '#6b4522'; g.beginPath(); g.arc(p.x, p.z, r + 1.6, 0, 7); g.fill();
    g.globalAlpha = 0.92; g.fillStyle = '#d2ae7c'; g.beginPath(); g.arc(p.x, p.z, r, 0, 7); g.fill();
    for (let i = 0; i < 260; i++) { const a = z() * 6.28, q = Math.sqrt(z()) * r; fleck(p.x + Math.cos(a) * q, p.z + Math.sin(a) * q, 0.15 + z() * 0.5, z() < 0.5 ? '#9a7040' : '#f0dcb4', 0.16); }
    g.globalAlpha = 0.9; g.strokeStyle = ring; g.lineWidth = 0.75; g.beginPath(); g.arc(p.x, p.z, r - 0.7, 0, 7); g.stroke();
    g.globalAlpha = 0.6; g.lineWidth = 0.22; g.beginPath(); g.arc(p.x, p.z, r - 1.6, 0, 7); g.stroke();
  }
  // Wegmarkierung: gestrichelt wie auf einer Schatzkarte, zwischen den Ringen
  for (const s of STRASSEN) {
    const p = s.punkte.filter((q) => Math.hypot(q.x - PLATZ[s.a].x, q.z - PLATZ[s.a].z) > PLATZ[s.a].r + 0.6 && Math.hypot(q.x - PLATZ[s.b].x, q.z - PLATZ[s.b].z) > PLATZ[s.b].r + 0.6);
    g.lineCap = 'round'; zug(p, 1.5, '#5a3818', 0.3, [0.01, 2.9]); zug(p, 1.02, '#fff0c8', 0.95, [0.01, 2.9]);
  }
  g.restore();
  // Zum Rand hin ausblenden
  g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out';
  const rand = breite * 0.045, bl = (x0, y0, x1, y1, a, b, w, h) => { const v = g.createLinearGradient(x0, y0, x1, y1); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = v; g.fillRect(a, b, w, h); };
  bl(0, 0, rand, 0, 0, 0, rand, c.height); bl(c.width, 0, c.width - rand, 0, c.width - rand, 0, rand, c.height); bl(0, 0, 0, rand, 0, 0, c.width, rand); bl(0, c.height, 0, c.height - rand, 0, c.height - rand, c.width, rand);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// Schein aller Laternen und Fenster als Karte von oben
export function lichtMalen(lampen) {
  const F = welt.uFeld.value, W = 1 / F.z, D = 1 / F.w, breite = 1024, pm = breite / W, c = document.createElement('canvas'); c.width = breite; c.height = Math.round(D * pm);
  const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'lighter';
  for (const l of lampen) {
    const x = (l.x - F.x) * pm, y = (l.z - F.y) * pm, r = l.r * pm, v = g.createRadialGradient(x, y, 0, x, y, r), f = new THREE.Color(l.farbe), k = l.kraft * 0.62;
    const rgb = (a) => `rgb(${[f.r, f.g, f.b].map((q) => Math.round(255 * Math.min(1, Math.sqrt(q) * a))).join(',')})`;
    v.addColorStop(0, rgb(k)); v.addColorStop(0.25, rgb(k * 0.62)); v.addColorStop(0.6, rgb(k * 0.2)); v.addColorStop(1, '#000');
    g.fillStyle = v; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace;
  return t;
}

/* ------------------------------------------------------------------
   Wasser
------------------------------------------------------------------ */
export function flussBauen() {
  const p = FLUSS.punkte, n = p.length, q = 9, pos = [], uv = [], idx = [];
  let l = 0;
  for (let i = 0; i < n; i++) {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], d = Math.hypot(b.x - a.x, b.z - a.z), nx = -(b.z - a.z) / d, nz = (b.x - a.x) / d;
    if (i) l += Math.hypot(p[i].x - p[i - 1].x, p[i].z - p[i - 1].z);
    for (let k = 0; k <= q; k++) { const t = (k / q - 0.5) * (FLUSS.breite + 8); pos.push(p[i].x + nx * t, WASSER, p[i].z + nz * t); uv.push(l, k / q); }
  }
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < q; k++) { const a = i * (q + 1) + k, b = a + 1, c = a + q + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new THREE.ShaderMaterial({
    uniforms: { ...welt, uSonne: { value: new THREE.Color(1, 1, 1) }, uHimmel: { value: new THREE.Color(0x9fc4d0) }, uSonnenrichtung: { value: new THREE.Vector3(0, 1, 0) } },
    vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: /* glsl */`
      uniform float uZeit, uNacht; uniform vec3 uSonne, uHimmel, uSonnenrichtung; uniform sampler2D uLicht; uniform vec4 uFeld; varying vec2 vUv; varying vec3 vW;
      float z2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float ra(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(z2(i), z2(i+vec2(1.,0.)), f.x), mix(z2(i+vec2(0.,1.)), z2(i+vec2(1.,1.)), f.x), f.y); }
      void main(){
        float t = uZeit; vec2 p = vec2(vUv.x * .35 - t * .55, vUv.y * 9.);
        float a = ra(p) * .6 + ra(p * vec2(2.1, 1.9) - vec2(t * .5, 3.)) * .4, b = ra(p * vec2(1.4, 3.1) + vec2(-t * .3, 9.));
        float rand = min(vUv.y, 1. - vUv.y) * 2.;
        vec3 tief = vec3(.035, .16, .17), flach = vec3(.16, .3, .24);
        vec3 c = mix(flach, tief, smoothstep(.12, .75, rand + (a - .5) * .25));
        vec3 blick = normalize(cameraPosition - vW), n = normalize(vec3((a - .5) * .5, 1., (b - .5) * .5));
        float fr = pow(1. - max(dot(blick, n), 0.), 3.);
        c = c * (uSonne * .8 + .12) + uHimmel * (.12 + fr * .75);
        float gl = pow(max(dot(reflect(-uSonnenrichtung, n), blick), 0.), 60.);
        c += uSonne * gl * 1.6 + uSonne * smoothstep(.73, .8, a * .6 + b * .45) * .22;
        c += vec3(.75, .72, .6) * uSonne * smoothstep(.2, .1, rand + (a - .5) * .14) * smoothstep(.02, .1, rand) * .3;
        vec3 l = texture2D(uLicht, (vW.xz - uFeld.xy) * uFeld.zw * vec2(1., -1.) + vec2(0., 1.)).rgb;
        c += l * uNacht * (.25 + .5 * smoothstep(.55, .75, a)) * vec3(1., .75, .45);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  return new THREE.Mesh(g, m);
}

/* ------------------------------------------------------------------
   Tafelberge und Pflanzen (werden in den Bauer gelegt)
------------------------------------------------------------------ */
// Tafelberg aus Schichten. o: { stufen, farbe, w, d (Streckung) }
export function tafelberg(b, x, y, z, r, h, o = {}) {
  const n = o.ecken ?? 13, stufen = o.stufen ?? 5, um = Array.from({ length: n }, () => 0.78 + b.z() * 0.42), farbe = o.farbe ?? 0xbb6238, dr = b.z() * 6;
  const punkt = (k, f, hh) => { const i = ((k % n) + n) % n, a = dr + (i / n) * Math.PI * 2; return [x + Math.sin(a) * r * um[i] * f * (o.w ?? 1), hh, z + Math.cos(a) * r * um[i] * f * (o.d ?? 1)]; };
  let f0 = 1.18, h0 = y - 1;
  for (let s = 0; s < stufen; s++) {
    const f1 = f0 - (s === 0 ? 0.16 : 0.03 + b.z() * 0.05), h1 = y + h * ((s + 1) / stufen) * (0.94 + b.z() * 0.08), steil = [farbe, 0xc97a48, 0xa8502e, 0xd08e58, 0xb5633a][(s + (o.versatz ?? 0)) % 5];
    for (let k = 0; k < n; k++) b.viereck(punkt(k, f0, h0), punkt(k + 1, f0, h0), punkt(k + 1, f1, h1), punkt(k, f1, h1), steil, { m: M.fels, unten: 0.92, hell: 0.94 + b.z() * 0.12 });
    const f2 = f1 - (s < stufen - 1 ? 0.03 + b.z() * 0.07 : 0);
    if (s < stufen - 1) for (let k = 0; k < n; k++) b.viereck(punkt(k, f1, h1), punkt(k + 1, f1, h1), punkt(k + 1, f2, h1 + 0.15), punkt(k, f2, h1 + 0.15), 0xd9a26a);
    else for (let k = 0; k < n; k++) b.dreieck(punkt(k, f1, h1), punkt(k + 1, f1, h1), [x, h1 + 0.6, z], 0xd59a62, { hell: 0.95 + b.z() * 0.1 });
    f0 = f2; h0 = h1;
  }
  return h0;
}

export function wildnis(b, fern, kataster) {
  const z = b.z, frei = (x, y, r = 1.4, st = 1.2) => kataster.frei(x, y, r, r, 0, { strasse: st, luft: 0.2 }), g = (x, y) => hoehe(x, y);
  // Tafelberge: Tor zur Schlucht und Kulisse bis zum Horizont
  tafelberg(b, -92, 0, -66, 14, 27, { stufen: 6, d: 0.9 }); tafelberg(b, -56, 0, -80, 13, 21, { stufen: 5, w: 1.25, versatz: 2 });
  tafelberg(b, -116, 0, -34, 13, 19, { stufen: 5, versatz: 1 }); tafelberg(b, -78, -1, -98, 12, 32, { stufen: 6, versatz: 3 }); tafelberg(b, -121, 1, -86, 21, 40, { stufen: 7 }); tafelberg(b, -36, 1, -100, 11, 17, { stufen: 4, versatz: 1, w: 1.5 });
  tafelberg(b, -128, 1, 6, 12, 15, { stufen: 4, versatz: 2, d: 1.4 }); tafelberg(b, -120, 0, 52, 10, 13, { stufen: 4, versatz: 1 });
  for (const [x, y, r, h, w] of [[-190, -130, 40, 62, 1.3], [-260, -60, 45, 75, 1], [-175, -210, 38, 70, 1.5], [-90, -250, 42, 58, 1.9], [20, -290, 50, 52, 2.2], [-300, -220, 60, 96, 1.4], [-330, 60, 55, 70, 1], [130, -330, 60, 64, 1.8], [-210, 90, 26, 30, 1.1], [-420, -120, 70, 110, 1.2], [-20, -390, 70, 90, 2.4], [-190, -400, 70, 120, 1.6]]) tafelberg(fern, x, hoehe(x, y) - 4, y, r, h, { stufen: 6, w, ecken: 15, versatz: Math.floor(z() * 5) });
  // Einzelne Felsnadeln
  for (const [x, y, h] of [[-101, -48, 12], [-66, -62, 9], [-107, -10, 8], [-84, -52, 6]]) tafelberg(b, x, 0, y, 2.6, h, { stufen: 4, ecken: 8 });

  // Kakteen und Steine im Westen und Norden
  for (let i = 0; i < 420; i++) {
    const x = -150 + z() * 170, y = -115 + z() * 190; if (z() < weichX(x)) continue;
    if (Math.abs(x) < 62 && Math.abs(y - 4) < 52) continue;
    if (!frei(x, y, 1.6)) continue; const h = g(x, y); if (h < -0.3 || flussAbstand(x, y) < 17) continue;
    const t = z(); if (t < 0.3) H.kaktus(b, x, h, y, 2.4 + z() * 3); else if (t < 0.55) H.stein(b, x, h, y, 0.5 + z() * 1.5, 0xb0684a); else H.busch(b, x, h, y, 0.5 + z() * 0.8, z() < 0.5 ? 0x9a8e50 : 0x8a7c48);
  }
  // Kiefern im Gebirge
  for (let i = 0; i < 900; i++) {
    const x = 62 + z() * 150, y = -150 + z() * 220; if (x < 100 && y > -62 && z() < 0.75) continue;
    if (!frei(x, y, 2.4, 2)) continue; const h = g(x, y); if (h > 47 || flussAbstand(x, y) < 18 || (Math.abs(y - GLEIS.z - 4) < 15 && x < GLEIS.bis + 10)) continue;
    if (Math.abs(hoehe(x + 1.5, y) - h) > 3.4) continue;
    H.kiefer(x > 150 || y < -110 ? fern : b, x, h - 0.4, y, 0.8 + z() * 0.75, h > 33 ? 1 : 0);
  }
  // Pappeln und Schilf am Fluss
  for (let i = 0; i < 260; i++) {
    const x = -150 + z() * 310, y = 78 + z() * 60, f = flussAbstand(x, y); if (f < 14 || f > 34 || !frei(x, y, 3.4, 2)) continue;
    if (Math.abs(x - PLATZ.faehre.x) < 16 && y < 95) continue;
    if (y < 100 && z() < 0.35) continue;
    H.pappel(b, x, g(x, y) - 0.1, y, 0.75 + z() * 0.55, x < -60 && z() < 0.5 ? 0xb09a44 : undefined);
  }
  for (let i = 0; i < 420; i++) { const x = -140 + z() * 290, y = 80 + z() * 40, f = flussAbstand(x, y); if (f < 9.5 || f > 13.5 || Math.abs(x - 3) < 11) continue; H.schilf(b, x, g(x, y) - 0.1, y); }
  // Wald und Büsche rund um die Stadt
  for (let i = 0; i < 520; i++) {
    const a = z() * 6.283, r = 55 + z() * 60, x = 5 + Math.cos(a) * r * 1.25, y = Math.sin(a) * r * 0.95 + 4; if (x < -88 || flussAbstand(x, y) < 15 || !frei(x, y, 2)) continue;
    const h = g(x, y); if (z() < 0.2 + weichX(x) * 0.4) H.pappel(b, x, h, y, 0.55 + z() * 0.4); else H.busch(b, x, h, y, 0.55 + z() * 0.8);
  }
}
const weichX = (x) => weich(-60, 30, x);
