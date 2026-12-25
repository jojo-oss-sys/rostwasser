// Die Spielfiguren als große, lackierte Holzfiguren in der Stadt, dazu Goldbarren und der Käfig.
import * as THREE from '../vendor/three.min.js';
import { mergeGeometries } from '../vendor/three.min.js';
import { FIGUREN } from '../gemeinsam/figuren.js?v=47b709c2ad';
import { welt } from './bauer.js?v=47b709c2ad';
import { BEWEGT } from './stadt.js?v=47b709c2ad';
import { PLATZ, wegZwischen } from './plan.js?v=47b709c2ad';

const GROESSE = 4.5;   // 1 Einheit im Modell = 4,5 Meter in der Stadt
const farbe = (h) => new THREE.Color(h);

function modell(nr) {
  const f = FIGUREN[nr], teile = [];
  const dazu = (g, c, m) => {
    g = g.index ? g.toNonIndexed() : g; if (m) g.applyMatrix4(m);
    const n = g.attributes.position.count, k = farbe(c), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3);
    const r = new THREE.BufferGeometry(); r.setAttribute('position', g.attributes.position); r.setAttribute('normal', g.attributes.normal); r.setAttribute('color', new THREE.BufferAttribute(a, 3)); teile.push(r);
  };
  const m4 = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
  const dreh = (p, n = 22) => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), n), kugel = (r, a = 16, b = 12) => new THREE.SphereGeometry(r, a, b);

  // Sockel, Mantel, Halstuch
  dazu(dreh([[0, 0], [0.56, 0], [0.58, 0.03], [0.58, 0.1], [0.54, 0.13], [0, 0.13]]), '#5a3a22');
  dazu(new THREE.TorusGeometry(0.555, 0.028, 6, 26), '#e6b84a', m4(0, 0.125, 0, Math.PI / 2));
  dazu(dreh([[0.46, 0.13], [0.45, 0.3], [0.37, 0.62], [0.31, 0.92], [0.345, 1.1], [0.33, 1.2], [0.24, 1.29], [0.1, 1.33], [0, 1.33]]), f.farbe);
  dazu(dreh([[0.47, 0.14], [0.468, 0.2], [0.452, 0.24]]), f.dunkel); dazu(dreh([[0.332, 0.8], [0.35, 0.82], [0.35, 0.88], [0.325, 0.9]]), '#4a2c18'); dazu(new THREE.BoxGeometry(0.13, 0.11, 0.05), '#ffd35a', m4(0, 0.85, 0.345));
  for (const s of [-1, 1]) { dazu(new THREE.CapsuleGeometry(0.095, 0.4, 5, 10), f.farbe, m4(s * 0.37, 0.93, 0.02, 0, 0, s * 0.16)); dazu(kugel(0.088, 10, 8), f.haut, m4(s * 0.42, 0.66, 0.04)); }
  dazu(new THREE.TorusGeometry(0.175, 0.075, 8, 18), f.dunkel, m4(0, 1.32, 0.02, Math.PI / 2 - 0.12)); dazu(new THREE.ConeGeometry(0.13, 0.26, 4), f.dunkel, m4(0, 1.2, 0.25, Math.PI + 0.35));
  // Kopf
  dazu(kugel(0.235, 18, 14), f.haut, m4(0, 1.58, 0, 0, 0, 0, 1, 1.05, 1)); for (const s of [-1, 1]) dazu(kugel(0.032, 8, 6), '#1c100c', m4(s * 0.085, 1.6, 0.215)); dazu(kugel(0.036, 8, 6), f.haut, m4(0, 1.555, 0.24));
  const haar = (x, y, z, r, sx = 1, sy = 1, sz = 1) => dazu(kugel(r, 12, 9), f.haar, m4(x, y, z, 0, 0, 0, sx, sy, sz));
  ({
    schnurrbart: () => { for (const s of [-1, 1]) haar(s * 0.07, 1.505, 0.215, 0.07, 1.25, 0.5, 0.5); }, bart: () => haar(0, 1.46, 0.07, 0.2, 1.02, 0.72, 0.9), langer: () => { for (const s of [-1, 1]) { haar(s * 0.08, 1.505, 0.21, 0.07, 1.3, 0.5, 0.5); haar(s * 0.15, 1.43, 0.18, 0.045, 0.7, 1.7, 0.7); } },
    zoepfe: () => { for (const s of [-1, 1]) { haar(s * 0.22, 1.45, 0.02, 0.075, 0.9, 1.6, 0.9); haar(s * 0.25, 1.25, 0.06, 0.06, 0.9, 1.7, 0.9); } }, brille: () => { for (const s of [-1, 1]) dazu(new THREE.TorusGeometry(0.06, 0.011, 5, 14), '#2a1c14', m4(s * 0.085, 1.6, 0.235)); haar(0, 1.5, 0.22, 0.07, 1.5, 0.4, 0.4); },
    locken: () => { for (const s of [-1, 1]) for (const [y, z] of [[1.5, 0], [1.4, 0.02]]) haar(s * 0.2, y, z, 0.1); }, vollbart: () => { haar(0, 1.44, 0.1, 0.21, 0.95, 1, 0.8); haar(0, 1.3, 0.16, 0.13, 0.9, 1.1, 0.7); }, dutt: () => { haar(0, 1.52, -0.05, 0.245, 1.02, 1, 0.95); haar(0, 1.52, -0.26, 0.11); },
  })[f.gesicht]();
  // Hüte
  const krempe = (r, biegung, c, y = 1.7, vorn = 0) => { const g = new THREE.CylinderGeometry(r, r, 0.045, 30, 1), p = g.attributes.position; const g2 = new THREE.RingGeometry(0.05, r, 30, 5); g2.rotateX(-Math.PI / 2); for (const q of [p, g2.attributes.position]) for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i); q.setY(i, q.getY(i) + biegung * Math.pow(Math.abs(x) / r, 2.4) - vorn * Math.pow(Math.abs(z) / r, 2)); } g.computeVertexNormals(); dazu(g, c, m4(0, y, 0)); };
  const D = f.dunkel, F = f.farbe;
  ({
    cowboy: () => { krempe(0.5, 0.2, F, 1.72, 0.06); dazu(dreh([[0.27, 1.7], [0.265, 1.84], [0.235, 2.02], [0.17, 2.1], [0.06, 2.04], [0, 2.03]]), F, m4(0, 0, 0, 0, 0, 0, 1, 1, 0.92)); dazu(dreh([[0.275, 1.72], [0.274, 1.81], [0.262, 1.82]]), D); },
    melone: () => { krempe(0.37, 0.05, D, 1.72); dazu(dreh([[0.27, 1.7], [0.275, 1.84], [0.23, 1.98], [0.13, 2.07], [0, 2.09]]), F); dazu(dreh([[0.279, 1.73], [0.284, 1.81], [0.27, 1.82]]), D); },
    stroh: () => { krempe(0.54, -0.04, '#e9c56c', 1.72); dazu(dreh([[0.27, 1.7], [0.265, 1.93], [0.24, 1.98], [0, 1.99]]), '#f2d68e'); dazu(dreh([[0.282, 1.73], [0.279, 1.85], [0.262, 1.86]]), F); },
    breit: () => { krempe(0.72, 0.13, F, 1.7, -0.1); dazu(dreh([[0.27, 1.68], [0.25, 1.86], [0.17, 2.1], [0.08, 2.2], [0, 2.22]]), F); dazu(dreh([[0.279, 1.71], [0.27, 1.82], [0.255, 1.83]]), D); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, x = Math.cos(a) * 0.6, z = Math.sin(a) * 0.6; dazu(kugel(0.032, 6, 5), '#fff3cf', m4(x, 1.735 + 0.13 * Math.pow(Math.abs(x) / 0.72, 2.4) + 0.1 * Math.pow(Math.abs(z) / 0.72, 2), z)); } },
    zylinder: () => { krempe(0.42, 0.07, F, 1.72); dazu(dreh([[0.25, 1.7], [0.245, 1.9], [0.275, 2.3], [0.275, 2.33], [0, 2.33]]), F); dazu(dreh([[0.262, 1.74], [0.262, 1.87], [0.25, 1.88]]), D); },
    haube: () => { dazu(new THREE.SphereGeometry(0.315, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), F, m4(0, 1.6, -0.055, -0.5)); dazu(new THREE.TorusGeometry(0.29, 0.05, 8, 24, Math.PI * 1.35), '#fff1dc', m4(0, 1.62, 0.08, -0.18, 0, -0.55)); dazu(kugel(0.07, 8, 6), D, m4(-0.12, 1.33, 0.19, 0, 0, 0.5, 1.4, 0.7, 0.6)); dazu(kugel(0.07, 8, 6), D, m4(0.12, 1.33, 0.19, 0, 0, -0.5, 1.4, 0.7, 0.6)); },
    fell: () => { dazu(dreh([[0.29, 1.68], [0.31, 1.8], [0.27, 1.95], [0.15, 2.05], [0, 2.07]]), '#9a6a3e'); dazu(dreh([[0.27, 1.64], [0.33, 1.66], [0.345, 1.74], [0.33, 1.81], [0.3, 1.82]]), F); for (let i = 0; i < 5; i++) dazu(kugel(0.085 - i * 0.008, 8, 7), i % 2 ? '#3f2614' : '#9a6a3e', m4(0.25 + i * 0.03, 1.68 - i * 0.11, -0.2 - i * 0.02)); },
    feder: () => { krempe(0.46, 0.12, F, 1.71, 0.03); dazu(dreh([[0.27, 1.69], [0.27, 1.88], [0.21, 1.97], [0, 1.99]]), F); dazu(dreh([[0.28, 1.72], [0.279, 1.82], [0.262, 1.83]]), D); for (let i = 0; i < 6; i++) dazu(kugel(0.1, 8, 6), i % 2 ? '#fff6e6' : f.hell, m4(0.27 + i * 0.06, 1.86 + i * 0.085 - i * i * 0.006, -0.05 - i * 0.05, 0, 0, 0.9 - i * 0.12, 1.2 - i * 0.12, 0.5, 0.32)); },
  })[f.hut]();
  const g = mergeGeometries(teile); g.scale(GROESSE, GROESSE, GROESSE); return g;
}

function sternForm(r) { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * 0.45 : r, a = Math.PI / 2 + i * Math.PI / 5; if (i) s.lineTo(Math.cos(a) * q, Math.sin(a) * q); else s.moveTo(Math.cos(a) * q, Math.sin(a) * q); } return s; }

// Wo stehen n Figuren auf einem Platz? hinten links → vorn rechts
export function aufstellung(n, r) {
  if (n <= 0) return [];
  const weit = r > 10 ? 1.25 : 1, reihe = (k, z, hinten) => Array.from({ length: k }, (_, i) => ({ x: (i - (k - 1) / 2) * [0, 0, 8.6, 7.4, 5.8][k] * weit, z: z * weit, hinten }));
  if (n <= 2) return reihe(n, 1.6, false);
  const h = n === 3 ? 1 : Math.ceil(n / 2);
  return [...reihe(h, -3.2, true), ...reihe(n - h, 3.8, false)];
}

export class Figuren {
  constructor(stadt) {
    this.stadt = stadt; this.alle = new Map(); this.formen = {};
    this.lack = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 55, specular: 0x3a3a3a });
    this.lack.onBeforeCompile = (s) => { s.uniforms.uNacht = welt.uNacht; s.fragmentShader = s.fragmentShader.replace('#include <common>', 'uniform float uNacht;\n#include <common>').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * uNacht * .42;'); };
    const fleck = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), v = g.createRadialGradient(32, 32, 4, 32, 32, 31); v.addColorStop(0, 'rgba(20,10,4,.72)'); v.addColorStop(0.6, 'rgba(20,10,4,.42)'); v.addColorStop(1, 'rgba(20,10,4,0)'); g.fillStyle = v; g.fillRect(0, 0, 64, 64); return c; })());
    this.schattenG = new THREE.PlaneGeometry(8, 7); this.schattenG.rotateX(-Math.PI / 2); this.schattenM = new THREE.MeshBasicMaterial({ map: fleck, transparent: true, depthWrite: false, toneMapped: false });
    this.ringG = new THREE.RingGeometry(3.1, 5.3, 40); this.ringG.rotateX(-Math.PI / 2);
    this.saeuleG = new THREE.CylinderGeometry(5.2, 4.2, 17, 28, 1, true); this.saeuleG.translate(0, 8.5, 0);
    this.sternG = new THREE.ExtrudeGeometry(sternForm(0.2 * GROESSE), { depth: 0.045 * GROESSE, bevelEnabled: false });
    this.gold = {}; this.goldBauen(); this.kaefigBauen();
    stadt.takte.push((dt, t) => this.takt(dt, t));
  }
  takt(dt, t) {
    for (const f of this.alle.values()) {
      if (f.lauf) f.lauf(dt);
      if (f.ring.visible) { const p = 1 + Math.sin(t * 5 + f.ph) * 0.06; f.ring.scale.set(p, 1, p); f.ring.material.opacity = 0.8 + 0.18 * Math.sin(t * 5 + f.ph); }
      if (!f.lauf && !f.starr) f.koerper.rotation.z = Math.sin(t * 1.3 + f.ph) * 0.018;
    }
    for (const g of Object.values(this.gold)) g.takt?.(dt, t);
  }

  leeren() { for (const f of this.alle.values()) { this.stadt.szene.remove(f.gruppe); f.geist.material.dispose(); f.ring.material.dispose(); f.tag?.remove(); } this.alle.clear(); this.kaefig.visible = false; }

  // spieler: [{ id, figur, ort }], sheriff: id
  setzen(spieler, sheriff) {
    this.leeren();
    for (const s of spieler) {
      const g = this.formen[s.figur] = this.formen[s.figur] || modell(s.figur), gruppe = new THREE.Group(), koerper = new THREE.Mesh(g, this.lack);
      const geist = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: FIGUREN[s.figur].farbe, blending: THREE.CustomBlending, opacity: 0.42, depthFunc: THREE.GreaterDepth, depthWrite: false, toneMapped: false }));
      const schatten = new THREE.Mesh(this.schattenG, this.schattenM), ring = new THREE.Mesh(this.ringG, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, toneMapped: false }));
      const saeule = new THREE.Mesh(this.saeuleG, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uF: { value: ring.material.color }, uZeit: welt.uZeit }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 uF; uniform float uZeit; varying vec2 vUv; void main(){ float a = pow(1. - vUv.y, 1.7) * (.5 + .16 * sin(uZeit * 5. + vUv.x * 25.)); gl_FragColor = vec4(uF * a, 1.); }' })); saeule.renderOrder = 6; ring.add(saeule);
      schatten.position.y = 0.08; schatten.renderOrder = 1; ring.position.y = 0.2; ring.renderOrder = 2; ring.visible = false; geist.renderOrder = -5;   // zuerst zeichnen: nur wo ein Haus davor steht
      koerper.receiveShadow = true;
      koerper.add(geist); gruppe.add(schatten, ring, koerper);
      if (s.id === sheriff) { const st = new THREE.Mesh(this.sternG, new THREE.MeshPhongMaterial({ color: 0xffc933, emissive: 0x6a4a00, shininess: 90 })); st.position.set(0.17 * GROESSE, 1.08 * GROESSE, 0.27 * GROESSE); st.rotation.x = -0.12; koerper.add(st); }
      gruppe.traverse((x) => x.layers.set(BEWEGT)); this.stadt.szene.add(gruppe);
      this.alle.set(s.id, { id: s.id, figur: s.figur, ort: s.ort, gruppe, koerper, geist, ring, ph: Math.random() * 6, hinten: false, starr: false });
    }
    this.ordnen(true);
  }
  hoehe() { return 2.05 * GROESSE; }

  // Plätze auf jedem Ort neu verteilen; sofort: ohne Bewegung
  plaetze() {
    const je = {}; for (const f of this.alle.values()) (je[f.ort] = je[f.ort] || []).push(f);
    const ziel = new Map();
    for (const [ort, l] of Object.entries(je)) aufstellung(l.length, PLATZ[ort].r).forEach((p, i) => ziel.set(l[i].id, { x: PLATZ[ort].x + p.x, z: PLATZ[ort].z + p.z, hinten: p.hinten }));
    return ziel;
  }
  ordnen(sofort) {
    const z = this.plaetze();
    for (const f of this.alle.values()) { const p = z.get(f.id); f.hinten = p.hinten; if (sofort) f.gruppe.position.set(p.x, 0, p.z); else this.laufe(f, [{ x: f.gruppe.position.x, z: f.gruppe.position.z }, p], 0.7); }
  }

  laufe(f, punkte, dauer, springe = false) {
    return new Promise((fertig) => {
      const l = [0]; for (let i = 1; i < punkte.length; i++) l.push(l[i - 1] + Math.hypot(punkte[i].x - punkte[i - 1].x, punkte[i].z - punkte[i - 1].z));
      const ges = l[l.length - 1]; if (ges < 0.05) { f.lauf = null; return fertig(); }
      const schritte = Math.max(2, Math.round(ges / 4.2)); let t = 0, i = 0, staub = 0;
      f.lauf = (dt) => {
        t = Math.min(1, t + dt / dauer); const e = t * t * (3 - 2 * t), d = e * ges; while (i < l.length - 2 && l[i + 1] < d) i++;
        const a = punkte[i], b = punkte[i + 1], q = (d - l[i]) / (l[i + 1] - l[i] || 1), x = a.x + (b.x - a.x) * q, z = a.z + (b.z - a.z) * q, h = Math.abs(Math.sin(e * schritte * Math.PI));
        f.gruppe.position.set(x, 0, z); f.koerper.position.y = h * (springe ? 1.7 : 0.5);
        let w = t > 0.86 ? 0 : Math.atan2(b.x - a.x, b.z - a.z); w -= f.koerper.rotation.y; w = Math.atan2(Math.sin(w), Math.cos(w)); f.koerper.rotation.y += w * Math.min(1, dt * 9); f.koerper.rotation.z = Math.sin(e * schritte * Math.PI) * 0.1;
        if (springe && h < 0.25 && staub <= 0) { this.stadt.teilchen?.staub(x, 0, z, 2); staub = 0.22; } staub -= dt;
        if (t >= 1) { f.lauf = null; f.koerper.position.y = 0; f.koerper.rotation.set(0, 0, 0); fertig(); }
      };
    });
  }

  // Alle Züge gleichzeitig: { id: { von, nach } }
  ziehen(zuege, dauer = 3.4) {
    for (const [id, z] of Object.entries(zuege)) { const f = this.alle.get(id); if (f) f.ort = z.nach; }
    const ziel = this.plaetze(), alle = [];
    for (const [id, z] of Object.entries(zuege)) {
      const f = this.alle.get(id); if (!f) continue;
      const p = ziel.get(id), start = { x: f.gruppe.position.x, z: f.gruppe.position.z }; f.hinten = p.hinten;
      if (z.von === z.nach) { alle.push(this.laufe(f, [start, p], 1)); continue; }
      const r0 = PLATZ[z.von].r - 1, r1 = PLATZ[z.nach].r - 1, w = wegZwischen(z.von, z.nach).filter((q) => Math.hypot(q.x - PLATZ[z.von].x, q.z - PLATZ[z.von].z) > r0 && Math.hypot(q.x - PLATZ[z.nach].x, q.z - PLATZ[z.nach].z) > r1);
      alle.push(this.laufe(f, [start, ...w.filter((_, i) => i % 3 === 0), p], dauer * (0.92 + Math.random() * 0.16), true));
    }
    return Promise.all(alle);
  }
  // Ohne Bewegung an einen Ort setzen (z. B. nach einem Neuladen der Seite)
  versetzen(orte) { let neu = false; for (const [id, ort] of Object.entries(orte)) { const f = this.alle.get(id); if (f && f.ort !== ort) { f.ort = ort; neu = true; } } if (neu) this.ordnen(true); }

  ringe(ids, farbwert = 0xffd040) { for (const f of this.alle.values()) { f.ring.visible = ids.includes(f.id); f.tag?.classList.toggle('markiert', f.ring.visible); if (f.ring.visible) f.ring.material.color.set(farbwert); } }

  /* ---------------- Käfig ---------------- */
  kaefigBauen() {
    const g = [], m = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z), n = 12, r = 3.4, h = 10.6;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, s = new THREE.CylinderGeometry(0.2, 0.2, h, 6); s.applyMatrix4(m(Math.cos(a) * r, h / 2, Math.sin(a) * r)); g.push(s); }
    for (const y of [0.2, h * 0.5, h]) { const t = new THREE.TorusGeometry(r, 0.3, 6, 30); t.rotateX(Math.PI / 2); t.applyMatrix4(m(0, y, 0)); g.push(t); }
    const k = new THREE.SphereGeometry(r, 18, 6, 0, Math.PI * 2, 0, Math.PI / 2); k.scale(1, 0.42, 1); k.applyMatrix4(m(0, h, 0)); g.push(k); const o = new THREE.TorusGeometry(0.75, 0.2, 6, 16); o.applyMatrix4(m(0, h + 2, 0)); g.push(o);
    const geo = mergeGeometries(g.map((q) => { q = q.index ? q.toNonIndexed() : q; q.deleteAttribute('uv'); return q; }));
    this.kaefig = new THREE.Mesh(geo, new THREE.MeshPhongMaterial({ color: 0x4a4c54, shininess: 70, specular: 0x8a8a92, emissive: 0x16161c })); this.kaefig.layers.set(BEWEGT); this.kaefig.visible = false; this.stadt.szene.add(this.kaefig);
  }
  bewege(dauer, f) { return new Promise((fertig) => { let t = 0; const g = (dt) => { t = Math.min(1, t + dt / dauer); f(t); if (t >= 1) { this.stadt.takte.splice(this.stadt.takte.indexOf(g), 1); fertig(); } }; this.stadt.takte.push(g); }); }
  async kaefigFallen(id) {
    const f = this.alle.get(id); if (!f) return; const p = f.gruppe.position, k = this.kaefig; k.visible = true;
    await this.bewege(0.55, (t) => k.position.set(p.x, 46 * (1 - t * t), p.z)); this.stadt.teilchen?.staub(p.x, 0, p.z, 14);
    await this.bewege(0.35, (t) => { k.position.y = Math.sin(t * Math.PI) * 1.2; });
  }
  // Käfig samt Figur zum Sheriffbüro heben
  async abfuehren(id) {
    const f = this.alle.get(id); if (!f) return; const k = this.kaefig, von = f.gruppe.position.clone(); f.starr = true;
    f.ort = 'sheriff'; const ziele = this.plaetze(), z = ziele.get(id); f.hinten = z.hinten;
    for (const x of this.alle.values()) if (x !== f && x.ort === 'sheriff') { const q = ziele.get(x.id); x.hinten = q.hinten; this.laufe(x, [{ x: x.gruppe.position.x, z: x.gruppe.position.z }, q], 0.8); }
    await this.bewege(1.7, (t) => { const e = t * t * (3 - 2 * t), y = Math.sin(t * Math.PI) * 17; f.gruppe.position.set(von.x + (z.x - von.x) * e, 0, von.z + (z.z - von.z) * e); f.koerper.position.y = y; k.position.set(f.gruppe.position.x, y, f.gruppe.position.z); });
    f.koerper.position.y = 0; this.stadt.teilchen?.staub(z.x, 0, z.z, 10); this.ordnenAusser(id);
  }
  ordnenAusser(id) { const z = this.plaetze(); for (const f of this.alle.values()) if (f.id !== id) { const p = z.get(f.id); f.hinten = p.hinten; if (Math.hypot(p.x - f.gruppe.position.x, p.z - f.gruppe.position.z) > 0.2) this.laufe(f, [{ x: f.gruppe.position.x, z: f.gruppe.position.z }, p], 0.7); } }
  // Käfig steht (nach Neuladen) über dem Gefangenen oder ist weg
  kaefigUeber(id) { const f = id && this.alle.get(id); this.kaefig.visible = !!f; if (f) { this.kaefig.position.set(f.gruppe.position.x, 0, f.gruppe.position.z); f.starr = true; } else for (const x of this.alle.values()) x.starr = false; }
  async freilassen() { if (!this.kaefig.visible) return; for (const x of this.alle.values()) x.starr = false; await this.bewege(0.8, (t) => { this.kaefig.position.y = t * t * 50; }); this.kaefig.visible = false; }

  /* ---------------- Goldbarren vor den drei Lagern ---------------- */
  goldBauen() {
    const form = new THREE.Shape(); form.moveTo(-0.62, 0); form.lineTo(0.62, 0); form.lineTo(0.44, 0.62); form.lineTo(-0.44, 0.62); form.closePath();
    const g = new THREE.ExtrudeGeometry(form, { depth: 2.3, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 1 }); g.translate(0, 0, -1.15);
    const m = new THREE.MeshPhongMaterial({ color: 0xf6b820, emissive: 0x6a4200, shininess: 110, specular: 0xfff0b0 }), holz = new THREE.MeshPhongMaterial({ color: 0x7a5236 });
    for (const [ort, dx, dz] of [['bank', -13.5, -1.5], ['mine', 12.6, 1], ['bahnhof', -13, -2]]) {
      const n = 15, netz = new THREE.InstancedMesh(g, m, n), p = new THREE.Vector3(PLATZ[ort].x + dx, 0, PLATZ[ort].z + dz), palette = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.4, 3.4), holz); palette.position.set(p.x, 0.2, p.z);
      const o = new THREE.Object3D(), lage = []; for (let r = 0, k = 0; k < n; r++) for (let i = 0; i < 5 - r && k < n; i++, k++) lage.push([(i - (4 - r) / 2) * 1.42, 0.45 + r * 0.72, r % 2 ? 0.1 : 0]);
      for (let i = 0; i < n; i++) { o.position.set(p.x + lage[i][0], lage[i][1], p.z + lage[i][2]); o.updateMatrix(); netz.setMatrixAt(i, o.matrix); }
      netz.count = 0; netz.frustumCulled = false; netz.layers.set(BEWEGT); palette.layers.set(BEWEGT); this.stadt.szene.add(netz, palette);
      this.gold[ort] = { netz, ort: p, zeigen: (k) => { netz.count = klemme(k, n); } };
    }
    this.goldstoff = m;
  }
  goldZeigen(gold) { for (const [o, n] of Object.entries(gold)) this.gold[o]?.zeigen(n); }
  // Gold verschwindet oder kommt zurück, mit Funken
  goldAendern(ort, n) { const g = this.gold[ort]; if (!g) return; g.zeigen(n); this.stadt.teilchen?.funken(g.ort.x, 2.4, g.ort.z, 30); }
}
const klemme = (k, n) => Math.max(0, Math.min(n, k));
