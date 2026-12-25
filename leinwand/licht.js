// Tageszeiten: Sonne, Mond, Himmel, Nebel. Die „Stunde“ läuft stufenlos:
//   12 Mittag · 18,5 Abendsonne · 24 Mitternacht · 29,5 Morgenrot · 36 wieder Mittag
import * as THREE from '../vendor/three.min.js';
import { welt } from './bauer.js?v=47b709c2ad';

const V = (x, y, z) => new THREE.Vector3(x, y, z).normalize(), F = (h) => new THREE.Color(h);
const STUFEN = [
  { h: 12,   sonne: V(-0.62, 0.72, 0.58), farbe: F(0xfff0d2), kraft: 3.1, oben: F(0xcfe0ee), unten: F(0xb98a5c), hemi: 1.25, himmel: F(0x5f9fcf), horizont: F(0xe9d9b8), nacht: 0, licht: 1.22 },
  { h: 17,   sonne: V(-0.85, 0.46, 0.52), farbe: F(0xffd49a), kraft: 3.1, oben: F(0xc4cfe0), unten: F(0xb07a4c), hemi: 1.05, himmel: F(0x5f8fc0), horizont: F(0xf3cd92), nacht: 0, licht: 1.22 },
  { h: 19,   sonne: V(-0.93, 0.2, 0.42), farbe: F(0xff9a52), kraft: 3.0, oben: F(0xa79cc4), unten: F(0x9a5a3c), hemi: 0.85, himmel: F(0x5a5f9a), horizont: F(0xff9a5a), nacht: 0.32, licht: 1.25 },
  { h: 20.6, sonne: V(-0.9, 0.2, 0.42), farbe: F(0xc06a5a), kraft: 0.5, oben: F(0x6a70b0), unten: F(0x5a4658), hemi: 1.15, himmel: F(0x2c3468), horizont: F(0xa85a5c), nacht: 0.75, licht: 1.3 },
  { h: 22,   sonne: V(0.55, 0.72, 0.5), farbe: F(0x9ab4ff), kraft: 1.15, oben: F(0x5a6eb8), unten: F(0x3c3a5c), hemi: 1.35, himmel: F(0x0f1738), horizont: F(0x2c3766), nacht: 1, licht: 1.32 },
  { h: 27,   sonne: V(0.45, 0.72, 0.55), farbe: F(0x9ab4ff), kraft: 1.15, oben: F(0x5a6eb8), unten: F(0x3c3a5c), hemi: 1.35, himmel: F(0x0f1738), horizont: F(0x2c3766), nacht: 1, licht: 1.32 },
  { h: 28.6, sonne: V(0.9, 0.22, 0.42), farbe: F(0xd08a8a), kraft: 0.5, oben: F(0x8a90c4), unten: F(0x6a5460), hemi: 1.1, himmel: F(0x3a4a86), horizont: F(0xe08a78), nacht: 0.7, licht: 1.3 },
  { h: 30,   sonne: V(0.88, 0.3, 0.46), farbe: F(0xffb080), kraft: 2.7, oben: F(0xb8bcdc), unten: F(0xa06a50), hemi: 0.95, himmel: F(0x6f9ccc), horizont: F(0xffc79a), nacht: 0.15, licht: 1.25 },
  { h: 32,   sonne: V(0.5, 0.6, 0.6), farbe: F(0xffdcae), kraft: 3.0, oben: F(0xc8d6ea), unten: F(0xb4825a), hemi: 1.15, himmel: F(0x62a0d0), horizont: F(0xf0d8b0), nacht: 0, licht: 1.22 },
  { h: 36,   sonne: V(-0.62, 0.72, 0.58), farbe: F(0xfff0d2), kraft: 3.1, oben: F(0xcfe0ee), unten: F(0xb98a5c), hemi: 1.25, himmel: F(0x5f9fcf), horizont: F(0xe9d9b8), nacht: 0, licht: 1.22 },
];

export class Licht {
  constructor(szene, renderer) {
    this.szene = szene; this.renderer = renderer; this.stunde = 12;
    this.sonne = new THREE.DirectionalLight(0xffffff, 3);
    const s = this.sonne.shadow; s.mapSize.set(2048, 2048); s.camera.left = -108; s.camera.right = 108; s.camera.top = 100; s.camera.bottom = -88; s.camera.near = 60; s.camera.far = 420; s.bias = -0.0006; s.normalBias = 0.22; s.radius = 2.2;
    this.sonne.castShadow = true; this.sonne.layers.enableAll(); szene.add(this.sonne, this.sonne.target); this.sonne.target.position.set(6, 0, 4);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1); this.hemi.layers.enableAll(); szene.add(this.hemi);
    szene.fog = new THREE.Fog(0xe9d9b8, 330, 1150);
    this.himmel = new THREE.Mesh(new THREE.SphereGeometry(1500, 24, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { uOben: { value: new THREE.Color() }, uRand: { value: new THREE.Color() }, uSonne: { value: new THREE.Vector3() }, uFarbe: { value: new THREE.Color() }, uNacht: welt.uNacht, uZeit: welt.uZeit },
      vertexShader: 'varying vec3 vR; void main(){ vR = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: /* glsl */`
        uniform vec3 uOben, uRand, uSonne, uFarbe; uniform float uNacht, uZeit; varying vec3 vR;
        float z2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float ra(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(z2(i), z2(i+vec2(1.,0.)), f.x), mix(z2(i+vec2(0.,1.)), z2(i+vec2(1.,1.)), f.x), f.y); }
        void main(){
          vec3 r = normalize(vR); float h = max(r.y, 0.);
          vec3 c = mix(uRand, uOben, pow(smoothstep(0., .55, h), .62));
          float s = max(dot(r, uSonne), 0.);
          c += uFarbe * (pow(s, 900.) * 5. * (1. - uNacht * .55) + pow(s, 24.) * .28 + pow(s, 5.) * .16) * (1. - uNacht * .6);
          vec2 w = r.xz / (h + .12) * 1.4 + uZeit * .006; float wo = ra(w) * .5 + ra(w * 2.3) * .3 + ra(w * 5.1) * .2;
          c = mix(c, mix(uRand * 1.12, vec3(1.) * (uFarbe * .5 + .5), .45) * (1. - uNacht * .8), smoothstep(.52, .86, wo) * smoothstep(.02, .2, h) * .75);
          vec2 st = vec2(atan(r.x, r.z) * 90., r.y * 150.); float f = z2(floor(st)); vec2 q = fract(st) - .5;
          c += step(.986, f) * smoothstep(.16, .0, length(q)) * uNacht * (.6 + .4 * sin(uZeit * 2. + f * 900.)) * smoothstep(.03, .2, h) * 1.4;
          gl_FragColor = vec4(c, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
    this.himmel.renderOrder = -10; this.himmel.frustumCulled = false; szene.add(this.himmel);
    this.setzen(12);
  }

  setzen(stunde) {
    let h = stunde; while (h < 12) h += 24; while (h > 36) h -= 24;
    this.stunde = h;
    let i = 0; while (i < STUFEN.length - 2 && STUFEN[i + 1].h < h) i++;
    const a = STUFEN[i], b = STUFEN[i + 1], t = (h - a.h) / (b.h - a.h), z = (x, y) => x + (y - x) * t, c = (x, y) => x.clone().lerp(y, t);
    const r = a.sonne.clone().lerp(b.sonne, t).normalize();
    this.sonne.position.copy(r).multiplyScalar(230).add(this.sonne.target.position);
    this.sonne.color.copy(c(a.farbe, b.farbe)); this.sonne.intensity = z(a.kraft, b.kraft);
    this.hemi.color.copy(c(a.oben, b.oben)); this.hemi.groundColor.copy(c(a.unten, b.unten)); this.hemi.intensity = z(a.hemi, b.hemi);
    const rand = c(a.horizont, b.horizont); this.szene.fog.color.copy(rand);
    const u = this.himmel.material.uniforms; u.uOben.value.copy(c(a.himmel, b.himmel)); u.uRand.value.copy(rand); u.uSonne.value.copy(r); u.uFarbe.value.copy(this.sonne.color);
    welt.uNacht.value = z(a.nacht, b.nacht);
    this.renderer.toneMappingExposure = z(a.licht, b.licht);
    if (this.fluss) { const f = this.fluss.material.uniforms; f.uSonne.value.copy(this.sonne.color).multiplyScalar(this.sonne.intensity / 3.1); f.uHimmel.value.copy(c(a.himmel, b.himmel)).lerp(rand, 0.35); f.uSonnenrichtung.value.copy(r); }
    this.schatten = true; this.neu = true;
  }
}
