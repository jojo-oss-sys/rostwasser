// Alles, was sich in der Stadt bewegt: Rauch, Lichtschein, Leute, Kutsche, Vögel, Windräder, Fahnen, Fähre, Zug.
import * as THREE from '../vendor/three.min.js';
import { M, welt, wuerfel } from './bauer.js?v=47b709c2ad';
import { BEWEGT } from './stadt.js?v=47b709c2ad';
import { STRASSEN, PLATZ, GLEIS, wegZwischen } from './plan.js?v=47b709c2ad';
import { hoehe, WASSER } from './natur.js?v=47b709c2ad';
import * as H from './haeuser.js?v=47b709c2ad';

const schicht = (o) => { o.traverse((x) => x.layers.set(BEWEGT)); return o; };
const klemm = (x, a, b) => Math.max(a, Math.min(b, x));

/* ------------------------------------------------------------------
   Weiche Scheibchen, die immer zur Kamera schauen
------------------------------------------------------------------ */
function scheibchen(n, felder, uniforms, ecke, pixel, additiv) {
  const g = new THREE.InstancedBufferGeometry(); g.instanceCount = n;
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  for (const [name, [feld, k]] of Object.entries(felder)) g.setAttribute(name, new THREE.InstancedBufferAttribute(feld, k));
  const kopf = Object.entries(felder).map(([name, [, k]]) => `attribute ${k === 1 ? 'float' : 'vec' + k} ${name};`).join('');
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, blending: additiv ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { ...welt, ...uniforms },
    vertexShader: `${kopf} uniform float uZeit, uNacht; varying vec2 vP; varying vec4 vF; void main(){ vP = position.xy; vec3 ort; float gr; ${ecke} vec4 mv = viewMatrix * vec4(ort, 1.); mv.xy += position.xy * gr; mv.z += ZUR; gl_Position = projectionMatrix * mv; }`.replace('ZUR', additiv ? '1.2' : '0.'),
    fragmentShader: `uniform float uZeit, uNacht; varying vec2 vP; varying vec4 vF; void main(){ float r = length(vP); ${pixel} }`,
  }));
  m.frustumCulled = false; m.renderOrder = additiv ? 5 : 4;
  return schicht(m);
}

function rauch(quellen) {
  const je = 9, n = quellen.length * je, ort = new Float32Array(n * 3), art = new Float32Array(n * 3), z = wuerfel(5);
  quellen.forEach((q, i) => { for (let k = 0; k < je; k++) { const j = i * je + k; ort.set([q.x, q.y, q.z], j * 3); art.set([(k + z() * 0.6) / je, q.staerke, z()], j * 3); } });
  return scheibchen(n, { aOrt: [ort, 3], aArt: [art, 3] }, {},
    `float t = fract(uZeit * .085 + aArt.x); float s = aArt.y; ort = aOrt + vec3(t * t * 6.5 * (.7 + aArt.z * .6) + sin(uZeit * .7 + aArt.z * 9. + t * 5.) * t * .8, t * (6. + 4. * s), t * 1.2 * (aArt.z - .5)); gr = (.35 + t * 2.1) * (.6 + .4 * s); vF = vec4(mix(vec3(.93, .9, .86), vec3(.42, .46, .62), uNacht), (1. - t) * smoothstep(0., .1, t) * .42 * min(1.2, s));`,
    'float a = smoothstep(1., .15, r) * vF.a; if (a < .01) discard; gl_FragColor = vec4(vF.rgb, a);');
}

function lichtschein(lampen) {
  const l = lampen.filter((x) => x.punkt), n = l.length, ort = new Float32Array(n * 3), art = new Float32Array(n * 4), z = wuerfel(8), f = new THREE.Color();
  l.forEach((q, i) => { ort.set([q.x, q.y, q.z], i * 3); f.set(q.farbe); art.set([q.gross, z(), q.immer ? 1 : 0, f.g], i * 4); });
  return scheibchen(n, { aOrt: [ort, 3], aArt: [art, 4] }, {},
    'ort = aOrt; float an = max(smoothstep(aArt.y * .3, aArt.y * .3 + .3, uNacht), aArt.z * .55); float fl = 1. + .1 * sin(uZeit * (5. + aArt.y * 6.) + aArt.y * 50.) + aArt.z * .16 * sin(uZeit * 13. + aArt.y * 9.); gr = 2.5 * aArt.x * fl; vF = vec4(1., .42 + aArt.w * .5, .16 + aArt.w * .28, an);',
    'float a = pow(max(0., 1. - r), 2.6) * .85 + pow(max(0., 1. - r * 3.2), 1.5) * .9; if (vF.a * a < .004) discard; gl_FragColor = vec4(vF.rgb * a * vF.a, 1.);', true);
}

function gluehwuermchen() {
  const n = 70, ort = new Float32Array(n * 3), art = new Float32Array(n), z = wuerfel(12);
  for (let i = 0; i < n; i++) { const x = -110 + z() * 230, y = 78 + z() * 18; ort.set([x, 1 + z() * 2.5, y], i * 3); art[i] = z(); }
  return scheibchen(n, { aOrt: [ort, 3], aArt: [art, 1] }, {},
    'float t = uZeit * (.3 + aArt * .3) + aArt * 60.; ort = aOrt + vec3(sin(t) * 3., sin(t * 1.7) * .8, cos(t * .8) * 2.4); gr = .55; vF = vec4(.75, 1., .3, uNacht * smoothstep(.2, .9, sin(t * 2.3)));',
    'float a = pow(max(0., 1. - r), 2.); if (vF.a * a < .01) discard; gl_FragColor = vec4(vF.rgb * a * vF.a, 1.);', true);
}

// Freie Teilchen (Staub, Dampf, Goldfunken) aus einem festen Vorrat
export class Teilchen {
  constructor(szene, n = 260) {
    this.n = n; this.liste = Array.from({ length: n }, () => ({ t: 1, d: 1 })); this.i = 0;
    this.ort = new Float32Array(n * 4); this.farbe = new Float32Array(n * 4);
    this.netz = scheibchen(n, { aOrt: [this.ort, 4], aFb: [this.farbe, 4] }, {}, 'ort = aOrt.xyz; gr = aOrt.w; vF = aFb;', 'float hart = step(1.5, vF.a); float a = mix(smoothstep(1., .1, r), pow(max(0., 1. - r), 1.4) * 1.6, hart) * (vF.a - hart * 2.); if (a < .01) discard; gl_FragColor = vec4(vF.rgb, a);');
    szene.add(this.netz); this.lebt = 0;
  }
  neu(o) { const p = this.liste[this.i]; this.i = (this.i + 1) % this.n; Object.assign(p, { x: 0, y: 0, z: 0, vx: 0, vy: 1, vz: 0, g: 0, r0: 0.4, r1: 1.5, d: 1.2, f: [0.8, 0.7, 0.5], a: 0.5, funke: false }, o, { t: 0 }); this.lebt = 1; }
  staub(x, y, z, n = 3, f = [0.78, 0.62, 0.42]) { for (let i = 0; i < n; i++) this.neu({ x: x + (Math.random() - 0.5) * 2, y: y + 0.3, z: z + (Math.random() - 0.5) * 1.6, vx: (Math.random() - 0.5) * 2, vy: 0.6 + Math.random(), vz: (Math.random() - 0.5) * 1.4, r0: 0.5, r1: 2 + Math.random(), d: 0.9 + Math.random() * 0.6, f, a: 0.36 }); }
  funken(x, y, z, n = 26) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 3 + Math.random() * 7; this.neu({ x, y, z, vx: Math.cos(a) * v, vy: 6 + Math.random() * 9, vz: Math.sin(a) * v, g: 20, r0: 0.7, r1: 0.12, d: 0.9 + Math.random() * 0.7, f: [1, 0.78 + Math.random() * 0.2, 0.25 + Math.random() * 0.3], a: 1, funke: true }); } }
  takt(dt) {
    if (!this.lebt) return;
    let lebt = 0;
    this.liste.forEach((p, i) => {
      if (p.t >= 1) { this.ort[i * 4 + 3] = 0; this.farbe[i * 4 + 3] = 0; return; }
      lebt++; p.t += dt / p.d; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const t = Math.min(1, p.t); this.ort.set([p.x, p.y, p.z, p.r0 + (p.r1 - p.r0) * Math.sqrt(t)], i * 4); this.farbe.set([...p.f, p.a * (1 - t) + (p.funke ? 2 : 0)], i * 4);
    });
    this.lebt = lebt; this.netz.geometry.attributes.aOrt.needsUpdate = this.netz.geometry.attributes.aFb.needsUpdate = true;
  }
}

/* ------------------------------------------------------------------
   Leute, Kutsche, Vögel
------------------------------------------------------------------ */
function mensch(b, o) {
  const haut = o.haut;
  if (o.rock) b.zylinder(0, 0, 0, 0.42, 0.18, 0.95, 7, o.rock, { oben: false });
  else for (const s of [-0.11, 0.11]) b.kasten(s, 0, 0, 0.17, 0.85, 0.2, o.hose);
  b.zylinder(0, 0.82, 0, 0.2, 0.25, 0.56, 6, o.jacke); for (const s of [-1, 1]) b.balken([s * 0.27, 1.34, 0], [s * 0.34, 0.8, 0.08], 0.12, o.jacke);
  b.klumpen(0, 1.56, 0, 0.17, haut, { unruhe: 0.03, unten: 0.9, oben: 1 });
  b.zylinder(0, 1.63, 0, o.krempe, o.krempe, 0.05, 8, o.hut); b.zylinder(0, 1.68, 0, 0.18, 0.15, o.hoch, 7, o.hut);
}
function leute(stadt) {
  const z = wuerfel(31), arten = [
    { jacke: 0x8c3b28, hose: 0x3d4a5e, hut: 0x5a3a24, krempe: 0.36, hoch: 0.2, haut: 0xd9a47c }, { jacke: 0xd8c296, rock: 0x4f7f8c, hut: 0xe3c57c, krempe: 0.32, hoch: 0.12, haut: 0xe8b890 },
    { jacke: 0x3b3a44, hose: 0x2e2c30, hut: 0x1f1c1c, krempe: 0.24, hoch: 0.34, haut: 0xc98f66 }, { jacke: 0x6d8a50, hose: 0x6b4a30, hut: 0xa8824e, krempe: 0.38, hoch: 0.18, haut: 0x9a6a48 },
    { jacke: 0xb8564c, rock: 0x7a3448, hut: 0xf0e4cc, krempe: 0.28, hoch: 0.1, haut: 0xe0ac84 }, { jacke: 0xc9a24a, hose: 0x4a5a3a, hut: 0x6d2f20, krempe: 0.36, hoch: 0.2, haut: 0x7c5238 }];
  const je = 7, gruppen = arten.map((a, i) => { const b = stadt.bauer(40 + i); mensch(b, a); const g = b.netz(stadt.material).geometry, m = new THREE.InstancedMesh(g, stadt.material, je); m.frustumCulled = false; m.castShadow = false; m.receiveShadow = true; stadt.szene.add(schicht(m)); return m; });
  const alle = [];
  const strasse = (von, aus) => { const w = STRASSEN.filter((s) => (s.a === von || s.b === von) && s !== aus); return w[Math.floor(z() * w.length)] || aus; };
  for (let i = 0; i < arten.length * je; i++) { const s = STRASSEN[Math.floor(z() * STRASSEN.length)]; alle.push({ s, vor: z() < 0.5, d: 4 + z() * (s.laenge - 8), seite: (z() < 0.5 ? -1 : 1) * (s.breite / 2 - 0.9 + z() * 0.9), v: 1.5 + z() * 1.2, ph: z() * 9, wach: i % 9 === 0 ? 2 : 0.15 + z() * 0.65, gr: 1.55 + z() * 0.3, x: 0, z: 0, r: 0 }); }
  const o = new THREE.Object3D();
  stadt.takte.push((dt, t) => {
    alle.forEach((p, i) => {
      const da = welt.uNacht.value < p.wach, m = gruppen[i % arten.length], k = Math.floor(i / arten.length);
      p.gross = klemm((p.gross ?? 0) + (da ? dt : -dt) * 1.5, 0, 1);
      if (p.gross <= 0) { o.scale.setScalar(0.0001); o.updateMatrix(); m.setMatrixAt(k, o.matrix); return; }
      p.d += p.v * dt;
      if (p.d > p.s.laenge - 1) { const ort = p.vor ? p.s.b : p.s.a, n = strasse(ort, p.s); p.vor = n.a === ort; p.s = n; p.d = 1; p.seite = Math.sign(p.seite) * (n.breite / 2 - 0.4); }
      const q = p.s.punkte, i0 = klemm(Math.floor(p.vor ? p.d : p.s.laenge - p.d), 0, q.length - 2), a = q[i0], c = q[i0 + 1], l = Math.hypot(c.x - a.x, c.z - a.z) || 1, sx = (c.x - a.x) / l * (p.vor ? 1 : -1), sz = (c.z - a.z) / l * (p.vor ? 1 : -1);
      const zx = a.x - sz * p.seite, zz = a.z + sx * p.seite, f = p.x || p.z ? Math.min(1, dt * 1.6) : 1, nx = p.x + (zx - p.x) * f, nz = p.z + (zz - p.z) * f;
      if (Math.hypot(nx - p.x, nz - p.z) > 1e-4) { let w = Math.atan2(nx - p.x, nz - p.z) - p.r; w = Math.atan2(Math.sin(w), Math.cos(w)); p.r += w * Math.min(1, dt * 5); }
      p.x = nx; p.z = nz;
      const g = Math.sin(t * p.v * 4.2 + p.ph);
      o.position.set(p.x, Math.abs(g) * 0.1 + hoeheKurz(p.x, p.z), p.z); o.rotation.set(0, p.r, g * 0.06); o.scale.setScalar(p.gr * p.gross); o.updateMatrix(); m.setMatrixAt(k, o.matrix);
    });
    for (const m of gruppen) m.instanceMatrix.needsUpdate = true;
  });
}
const hoeheKurz = (x, z) => (Math.abs(x) < 84 && z > -60 && z < 72 ? 0 : hoehe(x, z));

// Fuhrwerk und Reiter auf der Ringstraße
function ringverkehr(stadt) {
  const ring = ['stall', 'faehre', 'kirche', 'pass', 'schmiede', 'canyon', 'stall'], bahn = [];
  for (let i = 0; i < ring.length - 1; i++) bahn.push(...wegZwischen(ring[i], ring[i + 1]).slice(0, -1));
  const n = bahn.length, wagen = stadt.bauer(60); H.planwagen(wagen, 0, 0, 0); for (const s of [-0.7, 0.7]) H.pferd(wagen, s, 5, -Math.PI / 2, { farbe: s > 0 ? 0x7a4a2c : 0x5a3622 }); wagen.balken([0, 0.9, 2], [0, 1.1, 5.4], 0.12, H.HOLZ);
  const reiter = stadt.bauer(61); H.pferd(reiter, 0, 0, -Math.PI / 2, { farbe: 0xc9b08a, sattel: 0x6d2718 }); reiter.wo(0, 1.55, 0.1, 0, () => mensch(reiter, { jacke: 0x3d5a74, hose: 0x6b4a30, hut: 0x5a3a24, krempe: 0.4, hoch: 0.22, haut: 0xd9a47c }), 1.05);
  const zuege = [[wagen, 0.1, 4.4, -1.5, 1.5], [reiter, 0.62, 7.5, 1.6, 1.4]].map(([b, start, v, seite, gr]) => { const m = b.netz(stadt.material); m.castShadow = false; m.scale.setScalar(gr); stadt.szene.add(schicht(m)); return { m, d: start * n, v, seite, gr, r: 0 }; });
  stadt.takte.push((dt, t) => {
    for (const q of zuege) {
      q.zeig = klemm((q.zeig ?? 1) + (welt.uNacht.value < 0.5 ? dt : -dt) * 0.8, 0, 1); q.m.visible = q.zeig > 0; if (!q.m.visible) continue;
      q.d = (q.d + q.v * dt) % n; const i = Math.floor(q.d), a = bahn[i], c = bahn[(i + 2) % n], f = q.d - i, b2 = bahn[(i + 1) % n], l = Math.hypot(c.x - a.x, c.z - a.z) || 1, x = a.x + (b2.x - a.x) * f - (c.z - a.z) / l * q.seite, z = a.z + (b2.z - a.z) * f + (c.x - a.x) / l * q.seite;
      let w = Math.atan2(c.x - a.x, c.z - a.z) - q.r; w = Math.atan2(Math.sin(w), Math.cos(w)); q.r += w * Math.min(1, dt * 3);
      q.m.position.set(x, hoeheKurz(x, z) + Math.abs(Math.sin(t * q.v)) * 0.12, z); q.m.rotation.set(Math.sin(t * q.v * 0.9) * 0.02, q.r, 0); q.m.scale.setScalar(q.gr * q.zeig);
    }
  });
}

function voegel(stadt) {
  const n = 7, g = new THREE.BufferGeometry(), p = [], f = [];
  p.push(0, 0, -0.7, 0, 0, 0.8, 2.3, 0, 0.1, 0, 0, 0.8, 0, 0, -0.7, -2.3, 0, 0.1); f.push(0, 0, 1, 0, 0, 1); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aSpitze', new THREE.Float32BufferAttribute(f, 1));
  const m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: welt, vertexShader: 'attribute float aSpitze; uniform float uZeit; void main(){ vec3 p = position; float s = instanceMatrix[3].x + instanceMatrix[3].z; p.y += aSpitze * (.35 + sin(uZeit * 5. + s) * .55 * smoothstep(-.2, .6, sin(uZeit * .4 + s))); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(p, 1.); }', fragmentShader: 'uniform float uNacht; void main(){ gl_FragColor = vec4(mix(vec3(.13, .09, .08), vec3(.03, .035, .07), uNacht), 1.); }' }), n);
  m.frustumCulled = false; stadt.szene.add(schicht(m)); const o = new THREE.Object3D();
  stadt.takte.push((dt, t) => { for (let i = 0; i < n; i++) { const c = i < 4 ? [-104, 50, -58, 20] : [142, 60, -40, 26], a = t * (0.16 + i * 0.012) * (i % 2 ? 1 : -1) + i * 1.7, r = c[3] + (i % 3) * 7; o.position.set(c[0] + Math.cos(a) * r, c[1] + Math.sin(t * 0.3 + i) * 3 + i, c[2] + Math.sin(a) * r * 0.8); o.rotation.set(0, -a + (i % 2 ? 0 : Math.PI), 0.25 * (i % 2 ? -1 : 1)); o.scale.setScalar(1.05); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; });
}

/* ------------------------------------------------------------------
   Windräder, Förderrad, Fahnen, Steppenläufer, Fähre
------------------------------------------------------------------ */
function drehteile(stadt) {
  const w = stadt.bauer(70); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; w.neig(0, 0, 0, 'z', a, () => w.platte([0.3, 0.12, 0.1], [2.1, 0.34, 0.24], [2.1, -0.3, -0.06], [0.3, -0.1, 0], 0.04, i % 7 ? 0xd8d0c0 : 0xb8382a)); } w.neig(0, 0, 0, 'x', Math.PI / 2, () => w.zylinder(0, -0.1, 0, 0.32, 0.32, 0.4, 8, H.EISEN));
  for (const p of stadt.teile.windraeder) { const m = w.netz(stadt.material); m.castShadow = false; m.position.set(p[0], p[1], p[2] + 0.4); const v = 1.4 + Math.random(); stadt.szene.add(schicht(m)); stadt.takte.push((dt) => { m.rotation.z -= dt * v; }); }
  const f = stadt.teile.foerderrad, r = stadt.bauer(71); H.rad(r, 0, 0, 0, 1.5, 'z'); const fr = r.netz(stadt.material); fr.castShadow = false; fr.position.set(...f); fr.rotation.y = 0.15; stadt.szene.add(schicht(fr)); stadt.takte.push((dt, t) => { fr.rotation.z += dt * Math.sin(t * 0.22) * 1.8; });
  for (const q of stadt.teile.fahnen) {
    const g = new THREE.PlaneGeometry(2.8, 1.6, 10, 3); g.translate(1.4, 0, 0);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...welt, uF: { value: new THREE.Color(q.farbe) } }, vertexShader: 'uniform float uZeit; varying float vL; varying vec2 vUv; void main(){ vUv = uv; vec3 p = position; float w = p.x / 2.8; p.z += sin(p.x * 2.1 - uZeit * 5.) * .34 * w; p.y += sin(p.x * 1.3 - uZeit * 4.) * .1 * w; vL = .82 + .3 * cos(p.x * 2.1 - uZeit * 5.) * w; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }', fragmentShader: 'uniform vec3 uF; uniform float uNacht; varying float vL; varying vec2 vUv; void main(){ vec2 q = (vUv - .5) * vec2(1.75, 1.); float a = atan(q.x, q.y), s = .2 + .11 * cos(a * 5.); vec3 c = mix(uF, vec3(1., .82, .42), step(length(q), s)); gl_FragColor = vec4(c * vL * mix(1., .42, uNacht), 1.);\n#include <colorspace_fragment>\n}' }));
    m.position.set(...q.p); m.rotation.y = -0.35; stadt.szene.add(schicht(m));
  }
  // Steppenläufer
  const k = stadt.bauer(72); k.klumpen(0, 0, 0, 0.9, 0xa8884a, { unruhe: 0.3, m: M.stroh, unten: 0.6 }); const sl = [];
  for (let i = 0; i < 3; i++) { const m = k.netz(stadt.material); m.castShadow = false; stadt.szene.add(schicht(m)); sl.push({ m, x: -140 - i * 90, z: 30 + i * 22 - (i === 2 ? 90 : 0), v: 7 + i * 1.6 }); }
  stadt.takte.push((dt, t) => { for (const s of sl) { s.x += s.v * dt * (0.6 + 0.4 * Math.sin(t * 0.5 + s.v)); if (s.x > 150) { s.x = -150 - Math.random() * 120; s.z = -58 + Math.random() * 130; } s.m.position.set(s.x, 0.8 + Math.abs(Math.sin(s.x * 0.32)) * 1.5 + hoeheKurz(s.x, s.z), s.z + Math.sin(s.x * 0.05) * 6); s.m.rotation.z = -s.x * 0.9; s.m.visible = s.x > -140; } });
  // Fähre
  const fa = stadt.bauer(73), q = stadt.teile.faehre;
  fa.kasten(0, 0, 0, 6.4, 0.5, 8, 0x8a6440, { m: M.bretter, deckelMuster: M.latten, deckel: H.HELLHOLZ, ohne: '' }); for (const s of [-3.4, 3.4]) fa.neig(0, 0, 0, 'x', Math.PI / 2, () => fa.zylinder(s, -4.2, 0, 0.55, 0.55, 8.4, 8, 0x7a5236)); for (const s of [-1, 1]) H.gelaender(fa, [s * 3, 0.5, -3.8], [s * 3, 0.5, 3.8], H.CREME); fa.kasten(0, 0.5, 0, 0.22, 3.2, 0.22, H.HOLZ); H.fass(fa, 2, 0.5, -2.6); H.kiste(fa, -2, 0.5, 2.4); fa.kasten(0, 3.4, 0, 0.3, 0.45, 0.3, 0xffd58a, { glut: 1, phase: 0.02, ohne: '' });
  const fm = fa.netz(stadt.material); fm.castShadow = false; stadt.szene.add(schicht(fm)); stadt.faehrenort = 0;   // 0 = am Steg, 1 = drüben
  let fx = 0; stadt.takte.push((dt, t) => { fx += klemm(stadt.faehrenort - fx, -dt * 0.28, dt * 0.28); fm.position.set(q.x + 0.2, WASSER - 0.1 + Math.sin(t * 1.1) * 0.09, q.z + fx * 9.5); fm.rotation.set(Math.sin(t * 0.9) * 0.012, 0, Math.sin(t * 1.3) * 0.016); });
}

/* ------------------------------------------------------------------
   Der Zug mit den Marshals
------------------------------------------------------------------ */
export class Zug {
  constructor(stadt, teilchen) {
    this.stadt = stadt; this.teilchen = teilchen; this.gruppe = new THREE.Group(); this.raeder = [];
    const rot = 0x9a2f22, gruen = 0x24443a, messing = 0xe0b04a, schwarz = 0x24211f;
    const b = stadt.bauer(80), liegend = (x, y, z, r0, r1, l, n, f, o) => b.wo(x, y, z, 0, () => b.neig(0, 0, 0, 'z', Math.PI / 2, () => b.zylinder(0, 0, 0, r0, r1, l, n, f, o)));   // reicht nach links (−x)
    // Lokomotive, fährt nach links
    b.kasten(-0.4, 1, 0, 9.4, 0.34, 2.1, schwarz, { ohne: '' }); liegend(1.6, 2.35, 0, 1.02, 1.02, 5.6, 14, gruen, { oben: false }); liegend(-4, 2.35, 0, 1.06, 1.06, 1.5, 14, schwarz);
    for (const x of [1.2, -0.6, -2.4, -3.95]) liegend(x, 2.35, 0, 1.08, 1.08, 0.16, 14, messing, { oben: false }); liegend(-5.5, 2.35, 0, 0.9, 0.75, 0.14, 12, messing);
    b.zylinder(-4.7, 3.3, 0, 0.34, 0.34, 1, 10, schwarz); b.zylinder(-4.7, 4.3, 0, 0.36, 1.05, 0.85, 12, schwarz, { oben: false }); b.zylinder(-4.7, 5.15, 0, 1.05, 0.62, 0.4, 12, rot, { deckel: 0x0c0a09 }); b.zylinder(-4.7, 4.2, 0, 0.44, 0.44, 0.12, 10, messing);
    b.zylinder(-2.6, 3.3, 0, 0.46, 0.4, 0.75, 10, messing); b.klumpen(-2.6, 4.1, 0, 0.42, messing, { unruhe: 0 }); b.zylinder(-0.6, 3.3, 0, 0.42, 0.36, 0.95, 10, messing); b.klumpen(-0.6, 4.3, 0, 0.38, messing, { unruhe: 0 });
    for (const s of [-1, 1]) b.kasten(-1.7, 3.35, s * 0.16, 0.08, 0.75, 0.08, messing); b.klumpen(-1.7, 3.8, 0, 0.3, messing, { unruhe: 0 });
    b.kasten(-5.5, 3.35, 0, 0.75, 0.85, 0.75, rot, { ohne: '' }); b.wo(-5.9, 3.78, 0, -Math.PI / 2, () => b.neig(0, 0, 0, 'x', Math.PI / 2, () => b.zylinder(0, 0, 0, 0.34, 0.3, 0.1, 10, 0xfff0c0, { glut: 1, immer: true, phase: 1 })));
    // Führerhaus
    b.kasten(3.1, 1.3, 0, 2.7, 1.5, 2.6, rot, { m: M.latten }); for (const [x, z] of [[1.85, 1.2], [4.35, 1.2], [1.85, -1.2], [4.35, -1.2]]) b.kasten(x, 2.8, z, 0.2, 1.6, 0.2, rot); b.platte([1.3, 4.45, 1.75], [5, 4.45, 1.75], [5, 4.75, 0], [1.3, 4.75, 0], 0.12, schwarz); b.platte([5, 4.45, -1.75], [1.3, 4.45, -1.75], [1.3, 4.75, 0], [5, 4.75, 0], 0.12, schwarz);
    for (const s of [-1, 1]) { b.kasten(3.1, 1.75, s * 1.32, 1.7, 0.6, 0.06, messing, { ohne: '' }); b.wo(3.1, 0, 0, s > 0 ? 0 : Math.PI, () => b.schild('1876', 0, 1.8, 1.38, 1.5, 0.5, { grund: 0x7a2416, schrift: 0xffe2a0, kasten: false, linie: false })); }
    // Schienenräumer
    for (let i = -4; i <= 4; i++) b.balken([-5.1, 1, i * 0.25], [-7.1 + Math.abs(i) * 0.24, 0.22, i * 0.22], 0.13, rot); b.kasten(-5.2, 0.9, 0, 0.3, 0.4, 2.3, rot, { ohne: '' });
    for (const s of [-1, 1]) { liegend(-3.6, 1.15, s * 1.18, 0.36, 0.36, 1.2, 8, schwarz); b.balken([-3.6, 1.05, s * 1.25], [1.4, 1.05, s * 1.25], 0.12, 0xb8aea4); }
    // Tender
    b.kasten(7.2, 1, 0, 4.2, 0.3, 2.2, schwarz, { ohne: '' }); b.kasten(7.2, 1.3, 0, 4, 1.7, 2.3, gruen, { deckel: 0x1d1816 }); for (let i = 0; i < 9; i++) b.klumpen(5.9 + (i % 5) * 0.62, 3.1, (i % 3) * 0.6 - 0.6, 0.42, 0x2a2422, { unruhe: 0.3 }); b.schild('ROSTWASSER', 7.2, 1.75, 1.18, 3.5, 0.75, { grund: 0x24443a, schrift: 0xffe2a0, kasten: false });
    // Wagen
    const wagen = (x, f, name, art) => {
      b.kasten(x, 0.95, 0, 10.4, 0.35, 2.5, schwarz, { ohne: '' });
      b.kasten(x, 1.3, 0, 10, 2.7, 2.6, f, { m: art === 'fracht' ? M.latten : M.bretter }); b.platte([x - 5.3, 3.95, 1.6], [x + 5.3, 3.95, 1.6], [x + 5.3, 4.55, 0], [x - 5.3, 4.55, 0], 0.12, 0x4a3a34); b.platte([x + 5.3, 3.95, -1.6], [x - 5.3, 3.95, -1.6], [x - 5.3, 4.55, 0], [x + 5.3, 4.55, 0], 0.12, 0x4a3a34);
      if (art !== 'fracht') { for (const s of [0, Math.PI]) b.wo(x, 0, 0, s, () => { for (let i = 0; i < 7; i++) b.fenster(-3.9 + i * 1.3, 2.15, 1.3, 0.8, 1.05, { nx: 1, an: true, rahmen: 0xf0e2ba }); }); }
      else for (const s of [0, Math.PI]) b.wo(x, 0, 0, s, () => { b.kasten(0, 1.4, 1.34, 2.6, 2.3, 0.1, 0x6b4a30, { m: M.latten, ohne: '' }); });
      b.schild(name, x, 1.42, 1.33, 6, 0.6, { grund: art === 'fracht' ? 0x5a3a28 : 0x7a2416, schrift: 0xffe2a0, kasten: false });
    };
    wagen(15, 0xcf9f52, 'U.S. MARSHALS'); wagen(26.2, 0xcf9f52, 'ROSTWASSER-EXPRESS'); wagen(37.4, 0x8a5a3a, 'FRACHT', 'fracht');
    const m = b.netz(stadt.material); m.castShadow = false; this.gruppe.add(m);
    // Räder
    const rad = (r) => { const q = stadt.bauer(81); q.neig(0, 0, 0, 'x', Math.PI / 2, () => { q.zylinder(0, -0.1, 0, r, r, 0.2, 14, rot, { deckel: 0x7a2416 }); q.zylinder(0, 0.1, 0, r * 0.25, r * 0.2, 0.08, 8, messing); }); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; q.balken([-Math.cos(a) * r * 0.9, -Math.sin(a) * r * 0.9, 0.12], [Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9, 0.12], 0.12, 0xe0c090); } return q.netz(stadt.material).geometry; };
    const gross = rad(0.95), klein = rad(0.5);
    for (const [x, r] of [[-0.9, 0], [1.4, 0], [-4.4, 1], [-3.1, 1], [5.9, 1], [8.5, 1], ...[15, 26.2, 37.4].flatMap((w) => [-3.6, -2.4, 2.4, 3.6].map((d) => [w + d, 1]))]) for (const s of [-1, 1]) { const q = new THREE.Mesh(r ? klein : gross, stadt.material); q.position.set(x, r ? 0.62 : 1.05, s * 0.98); if (s < 0) q.rotation.y = Math.PI; q.userData = { r: r ? 0.5 : 0.95, s }; this.raeder.push(q); this.gruppe.add(q); }
    this.gruppe.scale.setScalar(1.18); this.gruppe.position.set(0, 0.3, GLEIS.z); schicht(this.gruppe); stadt.szene.add(this.gruppe);
    this.halt = GLEIS.von + 9.6; this.weg = GLEIS.bis + 18; this.ort(this.weg); this.gruppe.visible = false; this.v = 0; this.dampf = 0;
    stadt.takte.push((dt) => this.takt(dt));
  }
  ort(x) { this.x = x; this.gruppe.position.x = x; }
  // fährt in „dauer“ Sekunden ein und hält am Bahnsteig
  einfahren(dauer = 9) { return new Promise((f) => { this.gruppe.visible = true; this.ort(this.weg); this.lauf = { von: this.weg, nach: this.halt, t: 0, dauer, f, ein: true }; }); }
  abfahren(dauer = 9) { return new Promise((f) => { this.lauf = { von: this.x, nach: this.weg, t: 0, dauer, f, ein: false }; }); }
  takt(dt) {
    if (!this.gruppe.visible) return;
    const l = this.lauf, alt = this.x;
    if (l) { l.t = Math.min(1, l.t + dt / l.dauer); const e = l.ein ? 1 - (1 - l.t) ** 2.2 : l.t ** 2.2; this.ort(l.von + (l.nach - l.von) * e); if (l.t >= 1) { this.lauf = null; if (!l.ein) this.gruppe.visible = false; l.f(); } }
    const weg = this.x - alt; for (const r of this.raeder) r.rotation.z -= weg / 1.18 / r.userData.r * r.userData.s;
    this.dampf += dt * (l ? 13 : 3.5);
    // Teile des Zugs, die noch im Berg stecken, verdeckt das Gelände von selbst
    while (this.dampf > 1) { this.dampf--; const x = this.x - 4.7 * 1.18; if (x < GLEIS.bis) this.teilchen.neu({ x, y: 6.9, z: GLEIS.z, vx: 1 + Math.random(), vy: 3.4 + Math.random() * 2, vz: (Math.random() - 0.5) * 0.8, r0: 0.8, r1: 3.6 + Math.random() * 1.6, d: 2 + Math.random(), f: Math.random() < 0.5 ? [0.92, 0.9, 0.88] : [0.66, 0.62, 0.6], a: 0.5 }); if (Math.random() < 0.4 && x < GLEIS.bis) this.teilchen.neu({ x: x + 1, y: 1.2, z: GLEIS.z + 1.7, vx: (Math.random() - 0.5) * 2, vy: 0.7, vz: 1.8, r0: 0.5, r1: 2.2, d: 1, f: [0.95, 0.94, 0.92], a: 0.4 }); }
  }
}

export function belebe(stadt) {
  stadt.szene.add(rauch(stadt.rauch), lichtschein(stadt.lampen), gluehwuermchen());
  stadt.teilchen = new Teilchen(stadt.szene); stadt.takte.push((dt) => stadt.teilchen.takt(dt));
  leute(stadt); ringverkehr(stadt); voegel(stadt); drehteile(stadt);
  stadt.zug = new Zug(stadt, stadt.teilchen);
}
export { PLATZ };
