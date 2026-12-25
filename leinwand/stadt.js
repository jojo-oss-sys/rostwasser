// Die Stadt Rostwasser: baut alles zusammen, zeichnet und führt die Kamera.
//
// Damit das auch auf einem älteren Laptop flüssig läuft, wird in zwei Schichten gezeichnet:
//   Schicht 0  alles Unbewegte (Häuser, Boden, Berge). Nur neu, wenn sich Kamera oder Licht ändern –
//              in Ruhe einmal in bester Qualität, während einer Fahrt kleiner und schnell.
//   Schicht 1  alles Bewegte (Figuren, Rauch, Wasser, Leute, Zug). In jedem Bild neu, mit richtiger Verdeckung.
import * as THREE from '../vendor/three.min.js';
import { Bauer, Schilderwand, welt, stadtMaterial } from './bauer.js?v=47b709c2ad';
import { PLATZ, Kataster } from './plan.js?v=47b709c2ad';
import { gelaendeBauen, bodenMalen, lichtMalen, flussBauen, wildnis } from './natur.js?v=47b709c2ad';
import { orteBauen, stadtFuellen, farmBauen } from './orte.js?v=47b709c2ad';
import { Licht } from './licht.js?v=47b709c2ad';

const atmen = () => new Promise((f) => setTimeout(f, 0));
const weich = (t) => t * t * t * (t * (t * 6 - 15) + 10);
export const BEWEGT = 1;   // Schicht für alles, was sich bewegt

export class Stadt {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    const r = this.renderer;
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.autoClear = false;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false;
    this.szene = new THREE.Scene();
    this.kamera = new THREE.PerspectiveCamera(28, 16 / 9, 4, 2400);
    this.teile = { fahnen: [], windraeder: [] };
    this.takte = [];                 // Funktionen, die in jedem Bild laufen: f(dt, zeit)
    this.zeit = 0;
    this.lage = { x: 21, y: 0, z: 10, weit: 290, neig: 50, dreh: 0 };
    this.fahrt = null; this.lichtfahrt = null;
    this.fahrtSkala = 0.66; this.messung = { n: 0, s: 0 };
    this.stand = '';                 // zuletzt gezeichnete Kameralage
    // Letzter Schritt: Bild der Schicht 0 auf den Schirm, mit Tiefe, Wolkenschatten und weichem Rand
    this.quadSzene = new THREE.Scene(); this.quadKamera = new THREE.Camera();
    this.quad = new THREE.ShaderMaterial({
      depthFunc: THREE.AlwaysDepth, toneMapped: false,
      uniforms: { uBild: { value: null }, uTiefe: { value: null }, uZurueck: { value: new THREE.Matrix4() }, uZeit: welt.uZeit, uNacht: welt.uNacht, uDunkel: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: /* glsl */`
        uniform sampler2D uBild, uTiefe; uniform mat4 uZurueck; uniform float uZeit, uNacht, uDunkel; varying vec2 vUv;
        float z2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float ra(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(z2(i), z2(i+vec2(1.,0.)), f.x), mix(z2(i+vec2(0.,1.)), z2(i+vec2(1.,1.)), f.x), f.y); }
        void main(){
          vec3 c = texture2D(uBild, vUv).rgb; float t = texture2D(uTiefe, vUv).r; gl_FragDepth = t;
          if (t < .99999) {
            vec4 p = uZurueck * vec4(vUv * 2. - 1., t * 2. - 1., 1.); vec2 w = p.xz / p.w;
            float wo = ra(w * .012 + vec2(uZeit * .014, uZeit * .004)) * .65 + ra(w * .029 - vec2(uZeit * .018, 0.)) * .35;
            c *= 1. - .17 * smoothstep(.46, .74, wo) * (1. - uNacht * .7);
          }
          vec2 q = vUv - .5; c *= 1. - .34 * smoothstep(.32, .86, length(q * vec2(1.06, 1.)));
          gl_FragColor = vec4(c * (1. - uDunkel), 1.);
        }`,
    });
    this.quadSzene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.quad)); this.quadSzene.children[0].frustumCulled = false;
  }

  async bauen(meldung = () => {}) {
    const wand = new Schilderwand(), b = new Bauer(7, 330000), fern = new Bauer(21, 40000), k = new Kataster();
    b.schilder = fern.schilder = wand; this.wand = wand;
    meldung(0.05, 'Der Landvermesser steckt die Straßen ab …'); await atmen();
    orteBauen(b, k, this.teile);
    meldung(0.25, 'Zimmerleute nageln die Häuser zusammen …'); await atmen();
    this.haeuser = stadtFuellen(b, k); farmBauen(b, k, this.teile);
    meldung(0.45, 'Felsen, Bäume und Kakteen wachsen …'); await atmen();
    wildnis(b, fern, k);
    meldung(0.6, 'Die Straßen werden festgestampft …'); await atmen();
    const boden = bodenMalen(k, Math.min(4096, this.renderer.capabilities.maxTextureSize)); await atmen();
    meldung(0.8, 'Die Laternen werden angezündet …'); await atmen();
    welt.uSchilder.value = wand.textur; welt.uLicht.value = lichtMalen([...b.lampen, ...fern.lampen]);
    this.material = stadtMaterial();
    this.gelaende = gelaendeBauen(stadtMaterial({ boden }));
    this.netz = b.netz(this.material); this.fernNetz = fern.netz(this.material); this.fernNetz.castShadow = false;
    this.fluss = flussBauen(); this.fluss.layers.set(BEWEGT); this.fluss.layers.enable(2);   // 2: gehört auch auf die Zeitungsfotos
    this.szene.add(this.gelaende, this.netz, this.fernNetz, this.fluss);
    this.lampen = [...b.lampen, ...fern.lampen]; this.rauch = b.rauch; this.kataster = k;
    this.licht = new Licht(this.szene, this.renderer); this.licht.fluss = this.fluss; this.licht.setzen(12);
    this.dreiecke = (b.ni + fern.ni) / 3 + this.gelaende.geometry.index.count / 3;
    meldung(0.95, 'Gleich geht es los …'); await atmen();
  }

  bauer(start = 3) { const b = new Bauer(start, 6000); b.schilder = this.wand; return b; }

  /* ---------------- Größe und Zwischenbilder ---------------- */
  groesse(w, h) {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.w = w; this.h = h;
    this.renderer.setPixelRatio(dpr); this.renderer.setSize(w, h, false);
    this.kamera.aspect = w / h;
    // Bei schmaleren Bildern (16:10, 4:3) den Ausschnitt so weiten, dass die ganze Breite drin bleibt
    this.kamera.fov = w / h >= 16 / 9 ? 28 : THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(14)) * (16 / 9) / (w / h)));
    this.kamera.updateProjectionMatrix();
    this.bildRuhe?.dispose(); this.bildFahrt?.dispose();
    this.bildRuhe = this.zwischenbild(w * dpr, h * dpr, 4); this.fahrtGroesse();
    this.stand = '';
  }
  fahrtGroesse() { this.bildFahrt?.dispose(); this.bildFahrt = this.zwischenbild(this.w * this.fahrtSkala, this.h * this.fahrtSkala, 0); }
  zwischenbild(w, h, samples) {
    w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h));
    const rt = new THREE.WebGLRenderTarget(w, h, { samples, depthTexture: new THREE.DepthTexture(w, h), internalFormat: 'RGBA8', colorSpace: THREE.SRGBColorSpace, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    rt.isXRRenderTarget = true;   // so rechnet three.js Farbraum und Belichtung schon hier hinein
    return rt;
  }

  /* ---------------- Kamera ---------------- */
  // Lage: Blickpunkt x/y/z, Entfernung „weit“, Neigung über dem Boden und Drehung in Grad
  blick(l) {
    Object.assign(this.lage, l);
    const { x, y, z, weit } = this.lage, n = THREE.MathUtils.degToRad(this.lage.neig), d = THREE.MathUtils.degToRad(this.lage.dreh);
    this.kamera.position.set(x + Math.sin(d) * Math.cos(n) * weit, y + Math.sin(n) * weit, z + Math.cos(d) * Math.cos(n) * weit);
    this.kamera.lookAt(x, y, z);
    this.kamera.updateMatrixWorld();
  }
  // Kamerafahrt; gibt ein Versprechen zurück, das bei Ankunft (oder Abbruch durch eine neue Fahrt) erfüllt wird
  fahre(ziel, dauer = 1.6) {
    this.fahrt?.fertig();
    const von = { ...this.lage }, nach = { ...this.lage, ...ziel };
    if (dauer <= 0) { this.fahrt = null; this.blick(nach); return Promise.resolve(); }
    let dd = (nach.dreh - von.dreh) % 360; if (dd > 180) dd -= 360; if (dd < -180) dd += 360; nach.dreh = von.dreh + dd;
    return new Promise((fertig) => { this.fahrt = { von, nach, t: 0, dauer, fertig }; });
  }
  // Tageszeit bis „stunde“ laufen lassen (12 Mittag, 24 Mitternacht, 36 nächster Mittag)
  tageszeit(stunde, dauer = 3) {
    this.lichtfahrt?.fertig();
    if (dauer <= 0) { this.lichtfahrt = null; this.licht.setzen(stunde); return Promise.resolve(); }
    let von = this.licht.stunde; if (von >= 36) von = 12; if (stunde < von) von -= 24;
    return new Promise((fertig) => { this.lichtfahrt = { von, nach: stunde, t: 0, dauer, fertig }; });
  }

  /* ---------------- Ein Bild ---------------- */
  bild(dt) {
    dt = Math.min(dt, 0.1);
    this.zeit += dt; welt.uZeit.value = this.zeit;
    const f = this.fahrt;
    if (f) {
      f.t = Math.min(1, f.t + dt / f.dauer); const t = weich(f.t), l = {};
      for (const k of ['x', 'y', 'z', 'neig', 'dreh']) l[k] = f.von[k] + (f.nach[k] - f.von[k]) * t;
      l.weit = Math.exp(Math.log(f.von.weit) + (Math.log(f.nach.weit) - Math.log(f.von.weit)) * t);
      this.blick(l);
      if (f.t >= 1) { this.fahrt = null; f.fertig(); }
    }
    const lf = this.lichtfahrt;
    if (lf) { lf.t = Math.min(1, lf.t + dt / lf.dauer); const t = lf.t; this.licht.setzen(lf.von + (lf.nach - lf.von) * (t * t * (3 - 2 * t))); if (lf.t >= 1) { this.lichtfahrt = null; lf.fertig(); } }
    for (const g of this.takte) g(dt, this.zeit);

    const r = this.renderer, k = this.kamera, L = this.licht;
    const p = k.position, q = k.quaternion, stand = [p.x, p.y, p.z, q.x, q.y, q.z, q.w].map((v) => v.toFixed(5)).join() + L.stunde.toFixed(4);
    const bewegt = stand !== this.stand; this.stand = stand;
    if (bewegt || !this.ruhig) {
      const rt = bewegt ? this.bildFahrt : this.bildRuhe;
      if (L.schatten) { r.shadowMap.needsUpdate = true; L.schatten = false; }
      L.himmel.position.copy(p);
      k.layers.set(0); r.setRenderTarget(rt); r.clear(); r.render(this.szene, k); r.setRenderTarget(null);
      this.quad.uniforms.uBild.value = rt.texture; this.quad.uniforms.uTiefe.value = rt.depthTexture;
      this.quad.uniforms.uZurueck.value.multiplyMatrices(k.matrixWorld, k.projectionMatrixInverse);
      if (bewegt) this.messen(dt);
      this.ruhig = !bewegt;
    }
    r.render(this.quadSzene, this.quadKamera);
    k.layers.set(BEWEGT); r.render(this.szene, k);
  }
  // Läuft eine Fahrt zu zäh, wird kleiner gezeichnet; auf schnellen Rechnern größer
  messen(dt) {
    const m = this.messung; m.n++; m.s += dt;
    if (m.n < 24) return;
    const ms = 1000 * m.s / m.n; m.n = m.s = 0;
    const neu = ms > 52 ? Math.max(0.5, this.fahrtSkala - 0.08) : ms < 18.5 ? Math.min(1, this.fahrtSkala + 0.1) : this.fahrtSkala;
    if (neu !== this.fahrtSkala) { this.fahrtSkala = neu; this.fahrtGroesse(); }
  }

  // Wo liegt ein Punkt der Stadt auf dem Bildschirm? (in Bildpunkten)
  aufBild(x, y, z, ziel = {}) {
    const v = this._v || (this._v = new THREE.Vector3()); v.set(x, y, z).project(this.kamera);
    ziel.x = (v.x * 0.5 + 0.5) * this.w; ziel.y = (0.5 - v.y * 0.5) * this.h; ziel.vorn = v.z < 1; return ziel;
  }
  // Ausschnitt der Stadt als Bild (Fotos für die Zeitung)
  foto(lage, w, h, stunde) {
    const r = this.renderer, k = new THREE.PerspectiveCamera(30, w / h, 2, 1500), alt = this.licht.stunde, n = THREE.MathUtils.degToRad(lage.neig), d = THREE.MathUtils.degToRad(lage.dreh || 0);
    k.position.set(lage.x + Math.sin(d) * Math.cos(n) * lage.weit, (lage.y || 0) + Math.sin(n) * lage.weit, lage.z + Math.cos(d) * Math.cos(n) * lage.weit); k.lookAt(lage.x, lage.y || 0, lage.z);
    k.layers.set(0); k.layers.enable(2); this.licht.setzen(stunde ?? alt); r.shadowMap.needsUpdate = true; this.licht.himmel.position.copy(k.position);
    const rt = this.zwischenbild(w, h, 4), px = new Uint8Array(w * h * 4);
    r.setRenderTarget(rt); r.clear(); r.render(this.szene, k); r.readRenderTargetPixels(rt, 0, 0, w, h, px); r.setRenderTarget(null); rt.dispose(); rt.depthTexture.dispose();
    this.licht.setzen(alt); this.stand = '';
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), b = g.createImageData(w, h);
    for (let y = 0; y < h; y++) b.data.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);
    g.putImageData(b, 0, 0); return c;
  }
}
export { PLATZ };
