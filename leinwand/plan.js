// Der Stadtplan: wo liegt was? Maße in Metern, x nach rechts, z zum Betrachter hin (Süden = unten im Bild).
import * as THREE from '../vendor/three.min.js';
import { WEGE } from '../gemeinsam/karte.js?v=2f1eda70fa';

// Plätze der 13 Orte (hier stehen die Figuren)
export const PLATZ = {
  canyon:   { x: -70, z: -47, r: 8.5 },
  schmiede: { x: 19, z: -59, r: 8 },
  pass:     { x: 87, z: -66, r: 8.5 },
  telegraf: { x: -9, z: -34, r: 8 },
  mine:     { x: -48, z: -15, r: 8.5 },
  bahnhof:  { x: 43, z: -22, r: 8.5 },
  markt:    { x: 0, z: 0, r: 13 },
  saloon:   { x: -35, z: 21, r: 8.5 },
  sheriff:  { x: 38, z: 19, r: 8.5 },
  bank:     { x: 3, z: 41, r: 8.5 },
  stall:    { x: -71, z: 44, r: 8.5 },
  kirche:   { x: 78, z: 42, r: 8.5 },
  faehre:   { x: 3, z: 74, r: 8.5 },
};

// Zwischenpunkte, damit sich die Wege schön schlängeln
const UEBER = {
  'bank-saloon': [[-16, 35]], 'saloon-mine': [[-45, 4]], 'mine-telegraf': [[-30, -28]], 'telegraf-bahnhof': [[16, -33]],
  'bahnhof-sheriff': [[44, -2]], 'sheriff-bank': [[22, 35]], 'markt-saloon': [[-18, 11]], 'markt-telegraf': [[-7, -18]], 'markt-sheriff': [[19, 7]],
  'saloon-stall': [[-53, 36]], 'telegraf-schmiede': [[4, -49]], 'sheriff-kirche': [[58, 34]],
  'stall-faehre': [[-50, 63], [-22, 73]], 'faehre-kirche': [[29, 73], [58, 62]], 'kirche-pass': [[93, 20], [96, -22]],
  'pass-schmiede': [[54, -66]], 'schmiede-canyon': [[-13, -69], [-43, -64]], 'canyon-stall': [[-88, -24], [-90, 15]],
};
const STADTWEGE = new Set(['bank-saloon', 'saloon-mine', 'mine-telegraf', 'telegraf-bahnhof', 'bahnhof-sheriff', 'sheriff-bank', 'markt-saloon', 'markt-telegraf', 'markt-sheriff']);

// Jeder Weg als Punktliste (alle ~1 m), mit Breite
export const STRASSEN = WEGE.map(([a, b]) => {
  const name = a + '-' + b, p = [PLATZ[a], ...UEBER[name].map(([x, z]) => ({ x, z })), PLATZ[b]].map((q) => new THREE.Vector3(q.x, 0, q.z));
  const kurve = new THREE.CatmullRomCurve3(p, false, 'centripetal'), l = kurve.getLength(), n = Math.round(l);
  return { a, b, name, laenge: l, stadt: STADTWEGE.has(name), breite: STADTWEGE.has(name) ? 7.5 : 5, punkte: kurve.getSpacedPoints(n).map((q) => ({ x: q.x, z: q.z })) };
});

// Weg von einem Ort zum Nachbarort (für laufende Figuren)
export function wegZwischen(a, b) {
  const s = STRASSEN.find((w) => (w.a === a && w.b === b) || (w.a === b && w.b === a));
  if (!s) return [PLATZ[a], PLATZ[b]];
  return s.a === a ? s.punkte : s.punkte.slice().reverse();
}

// Fluss am unteren Rand: Mittellinie und Breite
export const FLUSS = {
  punkte: new THREE.CatmullRomCurve3([[-420, 150], [-260, 118], [-170, 104], [-120, 108], [-70, 98], [-30, 101], [8, 96], [45, 100], [90, 92], [130, 100], [190, 92], [280, 110], [430, 96]].map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal').getSpacedPoints(220).map((p) => ({ x: p.x, z: p.z })),
  breite: 20,
};

// Eisenbahn: kommt aus dem Tunnel im Gebirge und endet am Bahnhof
export const GLEIS = { z: -26.5, von: 53, bis: 122 };

export function abstandZuLinie(x, z, punkte, schritt = 1) {
  let m = Infinity;
  for (let i = 0; i < punkte.length - 1; i += schritt) {
    const a = punkte[i], b = punkte[Math.min(punkte.length - 1, i + schritt)], dx = b.x - a.x, dz = b.z - a.z, l = dx * dx + dz * dz || 1e-9;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l)), ex = a.x + dx * t - x, ez = a.z + dz * t - z;
    m = Math.min(m, ex * ex + ez * ez);
  }
  return Math.sqrt(m);
}
const flussGrob = FLUSS.punkte.filter((p) => p.x > -230 && p.x < 260);
export const flussAbstand = (x, z) => abstandZuLinie(x, z, flussGrob);

/* ------------------------------------------------------------------
   Belegte Grundstücke
------------------------------------------------------------------ */
export class Kataster {
  constructor() { this.rechtecke = []; this.kreise = []; }
  // Rechteck w × d, Mitte x/z, gedreht um dreh
  belege(x, z, w, d, dreh = 0) { this.rechtecke.push({ x, z, w, d, dreh, r: Math.hypot(w, d) / 2 }); }
  kreis(x, z, r) { this.kreise.push({ x, z, r }); }
  static ecken({ x, z, w, d, dreh }) {
    const c = Math.cos(dreh), s = Math.sin(dreh);
    return [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([a, b]) => ({ x: x + c * a + s * b, z: z - s * a + c * b }));
  }
  static ueberlappt(p, q) {
    for (const [a, b] of [[p, q], [q, p]]) {
      const c = Math.cos(a.dreh), s = Math.sin(a.dreh), e = Kataster.ecken(b);
      for (const [ux, uz, halb] of [[c, -s, a.w / 2], [s, c, a.d / 2]]) {
        const pr = e.map((k) => (k.x - a.x) * ux + (k.z - a.z) * uz);
        if (Math.min(...pr) > halb || Math.max(...pr) < -halb) return false;
      }
    }
    return true;
  }
  frei(x, z, w, d, dreh, { strasse = 0.8, luft = 0.3 } = {}) {
    const p = { x, z, w: w + 2 * luft, d: d + 2 * luft, dreh, r: Math.hypot(w, d) / 2 + luft };
    for (const q of this.rechtecke) if (Math.hypot(q.x - x, q.z - z) < q.r + p.r && Kataster.ueberlappt(p, q)) return false;
    const rand = Kataster.ecken(p), pkt = [{ x, z }];
    for (let i = 0; i < 4; i++) for (const t of [0, 0.33, 0.66]) pkt.push({ x: rand[i].x + (rand[(i + 1) % 4].x - rand[i].x) * t, z: rand[i].z + (rand[(i + 1) % 4].z - rand[i].z) * t });
    for (const k of this.kreise) if (pkt.some((e) => Math.hypot(e.x - k.x, e.z - k.z) < k.r)) return false;
    for (const s of STRASSEN) {
      const ab = s.breite / 2 + strasse;
      for (const q of s.punkte) if (pkt.some((e) => Math.hypot(e.x - q.x, e.z - q.z) < ab)) return false;
    }
    return true;
  }
}
