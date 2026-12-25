// Die 13 Spielorte und die Stadt dazwischen.
import { M } from './bauer.js?v=47b709c2ad';
import { PLATZ, STRASSEN, GLEIS, Kataster, flussAbstand } from './plan.js?v=47b709c2ad';
import * as H from './haeuser.js?v=47b709c2ad';
import { hoehe } from './natur.js?v=47b709c2ad';

const { HOLZ, HELLHOLZ, DUNKELHOLZ, CREME, EISEN } = H;

// Haus auf ein Grundstück stellen und das Grundstück als belegt eintragen
function stelle(b, k, x, z, w, d, dreh, f, luft = 0.6) {
  k.belege(x, z, w + luft, d + luft, dreh);
  b.wo(x, 0, z, dreh, f);
}

export function orteBauen(b, k, teile) {
  for (const p of Object.values(PLATZ)) k.kreis(p.x, p.z, p.r + 1.2);
  k.belege((GLEIS.von + GLEIS.bis) / 2, GLEIS.z, GLEIS.bis - GLEIS.von + 6, 6); k.belege(74, GLEIS.z + 6.5, 40, 7);   // Blick auf den Zug freihalten

  saloon(b, k); bank(b, k); mine(b, k, teile); telegraf(b, k, teile); bahnhof(b, k, teile); sheriff(b, k, teile);
  markt(b, k); stall(b, k); schmiede(b, k); kirche(b, k, teile); canyon(b, k); pass(b, k, teile); faehre(b, k, teile);
}

/* ---------------- Saloon ---------------- */
function saloon(b, k) {
  const p = PLATZ.saloon, w = 17, d = 12, rot = 0x9a2f22;
  stelle(b, k, p.x + 6, p.z - 18, w, d + 5, 0, () => b.wo(0, 0, -2.5, 0, () => {
    const h = 7.3, v = d / 2;
    b.kasten(0, 0, 0, w, h, d, rot, { m: M.bretter, schmutz: 0.25, ohne: 'uo' });
    b.satteldach(0, h, 0, w, d, 3.2, 0x5b4a41, { first: 'z', giebel: rot, vorn: 0.1 });
    // Fassade mit großem Bogen und Schild
    b.scheibe([[-8.7, h], [8.7, h], [8.7, h + 1.6], [6.2, h + 1.6], [5.4, h + 2.7], [3.2, h + 3.7], [0, h + 4.1], [-3.2, h + 3.7], [-5.4, h + 2.7], [-6.2, h + 1.6], [-8.7, h + 1.6]], v, v + 0.4, rot, { m: M.bretter, kante: CREME });
    for (const s of [-1, 1]) { b.kasten(s * 7.45, h + 1.6, v + 0.2, 2.8, 0.26, 0.9, CREME, { ohne: '' }); b.kasten(s * 8.45, h + 1.86, v + 0.2, 0.5, 1.1, 0.5, CREME); b.klumpen(s * 8.45, h + 3.2, v + 0.2, 0.38, 0xe0b04a, { unruhe: 0.02 }); }
    b.balken([-3.2, h + 3.8, v + 0.2], [0, h + 4.2, v + 0.2], 0.34, CREME); b.balken([0, h + 4.2, v + 0.2], [3.2, h + 3.8, v + 0.2], 0.34, CREME);
    for (const s of [-1, 1]) { b.balken([s * 3.2, h + 3.8, v + 0.2], [s * 5.4, h + 2.8, v + 0.2], 0.34, CREME); b.balken([s * 5.4, h + 2.8, v + 0.2], [s * 6.2, h + 1.65, v + 0.2], 0.34, CREME); }
    b.schild('SALOON', 0, h + 0.25, v + 0.55, 10.4, 2.35, { grund: 0x2a1410, schrift: 0xffd87a, rahmen: 0xe0b04a, zier: true });
    // Balkon über Eck
    const t = 2.9, tr = CREME, y = 3.6;
    b.kasten(0, 0, v + t / 2 + 0.2, w + 5.4, 0.35, t + 0.4, HELLHOLZ, { deckelMuster: M.latten }); b.kasten(w / 2 + 1.35, 0, -0.2, 2.7, 0.35, d, HELLHOLZ, { deckelMuster: M.latten }); b.kasten(-w / 2 - 1.35, 0, -0.2, 2.7, 0.35, d, HELLHOLZ, { deckelMuster: M.latten });
    b.kasten(0, y, v + t / 2 + 0.2, w + 5.6, 0.26, t + 0.5, HELLHOLZ, { deckelMuster: M.latten, ohne: '' });
    for (const s of [-1, 1]) b.kasten(s * (w / 2 + 1.4), y, -0.2, 2.8, 0.26, d, HELLHOLZ, { deckelMuster: M.latten, ohne: '' });
    const X = w / 2 + 2.6, Z = v + t + 0.25;
    for (const x of [-X, -X * 0.66, -X * 0.33, X * 0.33, X * 0.66, X]) { b.kasten(x, 0.35, Z, 0.22, y - 0.35, 0.22, tr); b.kasten(x, y + 0.26, Z, 0.18, 2.9, 0.18, tr); for (const s of [-1, 1]) b.balken([x, y - 0.75, Z], [x + s * 0.7, y - 0.05, Z], 0.12, tr); }
    for (const s of [-1, 1]) for (const zz of [-d / 2 + 0.2, 0]) { b.kasten(s * X, 0.35, zz, 0.22, y - 0.35, 0.22, tr); b.kasten(s * X, y + 0.26, zz, 0.18, 2.9, 0.18, tr); }
    H.gelaender(b, [-X, y + 0.26, Z], [X, y + 0.26, Z], tr);
    for (const s of [-1, 1]) H.gelaender(b, [s * X, y + 0.26, -d / 2], [s * X, y + 0.26, Z], tr);
    b.platte([-X - 0.3, y + 3.05, Z + 0.3], [X + 0.3, y + 3.05, Z + 0.3], [X + 0.3, y + 3.65, v + 0.3], [-X - 0.3, y + 3.65, v + 0.3], 0.14, 0x6b3a2a, { m: M.schindeln });
    b.platte([X + 0.3, y + 3.05, Z + 0.3], [X + 0.3, y + 3.05, -d / 2 - 0.2], [w / 2, y + 3.65, -d / 2 - 0.2], [w / 2, y + 3.65, v], 0.14, 0x6b3a2a, { m: M.schindeln });
    b.platte([-X - 0.3, y + 3.05, -d / 2 - 0.2], [-X - 0.3, y + 3.05, Z + 0.3], [-w / 2, y + 3.65, v], [-w / 2, y + 3.65, -d / 2 - 0.2], 0.14, 0x6b3a2a, { m: M.schindeln });
    b.schild('LIMONADE · TANZ · MUSIK', 0, y - 0.95, Z + 0.16, 8.6, 0.9, { grund: 0xe9d6a6, schrift: 0x7a2416 });
    // Pendeltür, dahinter Licht
    b.kasten(0, 0.35, v + 0.06, 2.6, 2.9, 0.12, CREME, { ohne: 'uh' });
    b.viereck([-1.1, 0.4, v + 0.14], [1.1, 0.4, v + 0.14], [1.1, 3, v + 0.14], [-1.1, 3, v + 0.14], 0x4a2410, { glut: 0.9, phase: 0.03 });
    for (const s of [-1, 1]) b.wo(s * 1.05, 0.95, v + 0.25, s * -0.35, () => b.kasten(-s * 0.5, 0, 0, 1, 1.45, 0.09, 0xa8743c, { m: M.bretter, ohne: '' }));
    for (const s of [-1, 1]) { b.fenster(s * 3.3, 1.15, v, 2.2, 1.9, { nx: 3, rahmen: tr, an: true }); b.fenster(s * 6.5, 1.15, v, 2, 1.9, { nx: 3, rahmen: tr, an: true }); H.haengelampe(b, s * 1.7, 2.6, v + 0.5, { kraft: 1.3, r: 11 }); H.haengelampe(b, s * 6.4, 2.9, Z - 0.3, { kraft: 1, r: 10 }); }
    for (const x of [-6.6, -3.9, -1.3, 1.3, 3.9, 6.6]) b.fenster(x, y + 0.9, v, 1.05, 1.75, { rahmen: tr, sturz: true, laden: 0x2f5a4c });
    for (const s of ['links', 'rechts']) b.aufSeite(s, w, d, () => { for (const x of [-3.6, 0, 3.6]) { b.fenster(x, 1.2, 0, 1.1, 1.6, { rahmen: tr }); b.fenster(x, y + 0.9, 0, 1.05, 1.6, { rahmen: tr }); } });
    b.aufSeite('hinten', w, d, () => { b.tuer(2, 0, 0, 1.2, 2.2, 0x5a3f2b); for (const x of [-5, -2, 5]) b.fenster(x, 1.2, 0, 1, 1.4, {}); for (const x of [-5, 0, 5]) b.fenster(x, 4.6, 0, 1, 1.4, {}); });
    for (const s of [-1, 1]) { b.kasten(s * 5.4, h, -3, 0.9, 3.6, 0.9, 0x8d5a44, { m: M.ziegel }); b.schornsteinrauch(s * 5.4, h + 3.8, -3, 1.2); }
    for (const [x, zz] of [[-4.9, Z - 1], [-5.7, Z - 0.7], [4.9, Z - 1]]) H.fass(b, x, 0.35, zz, 1.05);
    H.sitzbank(b, 3.4, 0.35, v + 0.9);
  }));
  H.anbinder(b, p.x - 1, p.z - 8.8, 5); H.trog(b, p.x + 4.6, p.z - 8.9);
  for (const [x, f] of [[-3, 0x7a4a2c], [-1, 0x3b2a22], [1.2, 0xa8784a]]) H.pferd(b, p.x + x, p.z - 8.9 + 1.2, Math.PI / 2, { farbe: f, sattel: 0x6d2718 });
}

/* ---------------- Bank ---------------- */
function bank(b, k) {
  const p = PLATZ.bank, w = 15, d = 11, st = 0xd9c9a2;
  stelle(b, k, p.x, p.z - 17, w, d + 4.5, 0, () => b.wo(0, 0, -2.2, 0, () => {
    const h = 6.4, v = d / 2;
    b.kasten(0, 0, 1.4, w + 1.4, 0.5, d + 3.6, 0xb8a884, { m: M.stein }); for (let i = 0; i < 3; i++) b.kasten(0, 0, v + 3.4 + i * 0.5, 8.5 - i * 0.2, 0.5 - i * 0.16, 0.6, 0xc9ba96);
    b.kasten(0, 0.5, 0, w, h - 0.5, d, st, { m: M.stein, schmutz: 0.12, ohne: 'uo' });
    // Säulenhalle mit Giebel
    for (const x of [-5.6, -2.5, 2.5, 5.6]) { b.kasten(x, 0.5, v + 2.1, 1.3, 0.35, 1.3, 0xeadfc2); b.zylinder(x, 0.85, v + 2.1, 0.48, 0.4, 4.4, 12, 0xefe5ca, { oben: false }); b.kasten(x, 5.25, v + 2.1, 1.2, 0.35, 1.2, 0xeadfc2, { ohne: '' }); }
    b.kasten(0, 5.6, v + 1.35, w - 1.6, 1.15, 2.9, 0xe4d7b4, { ohne: '' });
    b.schild('BANK', 0, 5.72, v + 2.88, 6.4, 0.95, { grund: 0xe4d7b4, schrift: 0x5a3a10, kasten: false, linie: false, schatten: false });
    b.scheibe([[-7.1, 6.75], [7.1, 6.75], [0, 9.5]], v - 0.2, v + 2.9, 0xe9dfc2, { kante: 0x5f8f7f });
    b.balken([-7.3, 6.78, v + 2.95], [0, 9.62, v + 2.95], 0.42, 0xf2ead2); b.balken([0, 9.62, v + 2.95], [7.3, 6.78, v + 2.95], 0.42, 0xf2ead2);
    // Goldmünze im Giebel
    b.wo(0, 7.75, v + 2.95, 0, () => b.neig(0, 0, 0, 'x', Math.PI / 2, () => { b.zylinder(0, 0, 0, 0.92, 0.86, 0.22, 16, 0xf0b830, { deckel: 0xffd45a }); b.zylinder(0, 0.22, 0, 0.62, 0.6, 0.06, 16, 0xd99a1c, { deckel: 0xf6c23c }); }));
    b.walmdach(0, h, -0.4, w, d - 1, 2.4, 6, 0x5f8f7f, { m: M.blech, rand: 0xe9dfc2 });
    // Kuppel mit Laterne
    b.zylinder(0, h + 1.6, -1, 2, 2, 1.5, 12, 0xe9dfc2); b.zylinder(0, h + 3.1, -1, 2.2, 1.35, 1.1, 12, 0x5f8f7f, { oben: false }); b.zylinder(0, h + 4.2, -1, 1.35, 0.2, 0.7, 12, 0x6fa08f); b.zylinder(0, h + 4.9, -1, 0.12, 0.05, 1.5, 6, 0xf0b830);
    for (let i = 0; i < 6; i++) { const a = i * 1.047; b.wo(Math.sin(a) * 1.98, h + 1.85, -1 + Math.cos(a) * 1.98, a, () => b.fenster(0, 0, -0.08, 0.6, 0.9, { nx: 1, an: true, rahmen: 0xf2ead2 })); }
    b.tuer(0, 0.5, v, 2, 3.4, 0x2f5a4c, { rahmen: 0xf2ead2, fenster: true });
    for (const s of [-1, 1]) {
      b.fenster(s * 4.1, 1.7, v, 1.7, 2.7, { nx: 3, ny: 4, rahmen: 0xf2ead2, an: true, sturz: true });
      for (let i = -2; i <= 2; i++) b.kasten(s * 4.1 + i * 0.32, 1.7, v + 0.2, 0.07, 2.7, 0.07, 0xc9992e);
      b.kasten(s * 7.4, 0, v + 3.7, 1, 1.4, 1, 0xc9ba96); b.zylinder(s * 7.4, 1.4, v + 3.7, 0.12, 0.09, 1.3, 6, EISEN); b.klumpen(s * 7.4, 3, v + 3.7, 0.36, 0xfff0c0, { unruhe: 0, unten: 1, oben: 1 }); b.lampe(s * 7.4, 3, v + 3.7, { r: 12, kraft: 1.2, gross: 1.3 });
    }
    for (const s of ['links', 'rechts']) b.aufSeite(s, w, d, () => { for (const x of [-3, 0, 3]) b.fenster(x, 1.8, 0, 1.2, 2.3, { ny: 3, rahmen: 0xf2ead2 }); });
    b.aufSeite('hinten', w, d, () => { b.tuer(0, 0.5, 0, 1.4, 2.4, EISEN); for (const x of [-4.5, 4.5]) b.fenster(x, 2.2, 0, 1, 1.2, { rahmen: 0xf2ead2 }); });
  }));
}

/* ---------------- Minenkontor mit Förderturm ---------------- */
function mine(b, k, teile) {
  const p = PLATZ.mine;
  stelle(b, k, p.x - 2, p.z - 16, 12, 11, 0.04, () => b.wo(0, 0, -1.2, 0, () => H.laden(b, { w: 12, d: 8.6, farbe: 0x8a6440, front: 0x9a7048, trim: 0xe0c48a, dach: 0x8c5a40, dachMuster: M.blech, krone: 'giebel', schild: 'MINENKONTOR', schildHoehe: 1.45, hoch: 1.9, schildStil: { grund: 0x2c3a2e, schrift: 0xffd87a, rahmen: 0xe0b04a } })));
  // Förderturm
  const fx = p.x - 17, fz = p.z - 13;
  k.belege(fx, fz, 8, 8);
  b.wo(fx, 0, fz, 0.15, () => {
    const h = 15;
    for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.balken([s * 3, 0, t * 2.6], [s * 1.1, h, t * 1.1], 0.42, 0x7c5a3c);
    for (let i = 1; i < 6; i++) { const f = i / 6, X = 3 - 1.9 * f, Z = 2.6 - 1.5 * f, y = h * f, f2 = (i - 1) / 6, X2 = 3 - 1.9 * f2, Z2 = 2.6 - 1.5 * f2, y2 = h * f2; for (const [s, t, u, v] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) { b.balken([s * X, y, t * Z], [u * X, y, v * Z], 0.2, 0x7c5a3c, { enden: false }); b.balken([s * X2, y2, t * Z2], [u * X, y, v * Z], 0.14, 0x8d6a48, { enden: false }); } }
    b.kasten(0, h, 0, 3.4, 0.3, 3.4, HOLZ, { ohne: '' }); H.gelaender(b, [-1.6, h + 0.3, 1.6], [1.6, h + 0.3, 1.6], HOLZ);
    for (const s of [-1, 1]) b.balken([s * 0.6, h, 0], [s * 0.6, h + 2, 0], 0.26, HOLZ);
    b.platte([-2.2, h + 3.4, 2.2], [2.2, h + 3.4, 2.2], [2.2, h + 4.6, 0], [-2.2, h + 4.6, 0], 0.12, 0x8c5a40, { m: M.blech }); b.platte([2.2, h + 3.4, -2.2], [-2.2, h + 3.4, -2.2], [-2.2, h + 4.6, 0], [2.2, h + 4.6, 0], 0.12, 0x8c5a40, { m: M.blech });
    for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.kasten(s * 1.9, h + 0.3, t * 1.9, 0.16, 3.1, 0.16, HOLZ);
    teile.foerderrad = b.welt(0, h + 1.9, 0);
    b.balken([0, h + 3.4, 0], [0, 1, 0], 0.06, 0x2a2624, { enden: false });
    b.kasten(0, 0, 0, 3, 2.4, 3, 0x6f523a, { m: M.latten }); H.haengelampe(b, 0, 1.9, 1.7);
  });
  // Stollen im Fels, Schienen und Loren
  const mx = p.x - 29, mz = p.z - 7;
  k.belege(mx + 5, mz + 1, 13, 5);
  b.wo(mx - 2, 0, mz, Math.PI / 2, () => {
    b.kasten(0, 0, 0, 4.6, 4.6, 1, 0x2a1b12); for (const s of [-1, 1]) b.kasten(s * 2, 0, 0.5, 0.55, 4, 0.6, HOLZ); b.kasten(0, 4, 0.5, 5.4, 0.6, 0.7, HOLZ, { ohne: '' });
    b.viereck([-1.7, 0, 0.56], [1.7, 0, 0.56], [1.7, 4, 0.56], [-1.7, 4, 0.56], 0x140c08); b.schild('STOLLEN 1', 0, 4.05, 0.92, 3.6, 0.62, { grund: 0xe6d3a4, schrift: 0x3a2418 });
    H.haengelampe(b, 1.4, 3, 0.9); H.haengelampe(b, -1.4, 3, 0.9);
  });
  const lore = (x, z, gold) => b.wo(x, 0, z, 0, () => {
    b.scheibe([[-0.8, 0.55], [0.8, 0.55], [1.1, 1.5], [-1.1, 1.5]], -0.65, 0.65, 0x6b5a50, { m: M.blech }); for (const s of [-0.55, 0.55]) for (const t of [-0.72, 0.72]) b.wo(s, 0.32, t, 0, () => b.neig(0, 0, 0, 'x', Math.PI / 2, () => b.zylinder(0, -0.06, 0, 0.3, 0.3, 0.12, 8, EISEN)));
    for (let i = 0; i < 5; i++) b.klumpen(-0.6 + i * 0.3, 1.5, (i % 2) * 0.4 - 0.2, 0.34, gold && i % 2 ? 0xf0b830 : 0x7d6a5a, { unruhe: 0.25 });
  });
  for (const s of [-0.5, 0.5]) b.kasten(mx + 5.5, 0.12, mz + s * 1.3, 15, 0.12, 0.12, 0x5d5650, { ohne: '' });
  for (let i = 0; i < 17; i++) b.kasten(mx - 1.5 + i * 0.9, 0, mz, 0.3, 0.12, 2, 0x6b4c34);
  lore(mx + 4, mz, true); lore(mx + 6.6, mz, false); lore(mx + 11, mz, true);
  // Abraumhalden und Fels über dem Stollen
  for (const [x, z, r] of [[mx - 8, mz, 7], [mx - 6, mz - 7, 6], [mx - 7, mz + 6.5, 5.5], [mx - 13, mz - 3, 8], [mx - 1.5, mz - 8.5, 3.5]]) { b.klumpen(x, r * 0.35, z, r, 0xa9623f, { fein: true, sy: 0.95, unruhe: 0.16, unten: 0.7, m: M.fels }); k.kreis(x, z, r * 0.8); }
  for (const [x, z, r] of [[p.x - 8.5, p.z - 9.5, 1.5], [p.x - 11.4, p.z - 8.4, 1.1]]) b.zylinder(x, 0, z, r * 1.5, 0.1, r * 1.1, 9, 0x8a7360, { m: M.fels });
  H.holzstapel(b, p.x + 6.8, p.z - 11.2, 0.3); H.leiterwagen(b, p.x - 11.5, p.z - 3.2, 1.2, 'kisten');
}

/* ---------------- Telegraf ---------------- */
function telegraf(b, k, teile) {
  const p = PLATZ.telegraf, x = p.x - 4, z = p.z - 15.5;
  stelle(b, k, x, z, 9.6, 10, 0.12, () => b.wo(0, 0, -1, 0, () => {
    H.laden(b, { w: 9.4, d: 8, stock: 2, farbe: 0xc0903c, trim: 0x4b3020, dach: 0x5b4a41, krone: 'gerade', schild: 'TELEGRAF', schildHoehe: 1.35, hoch: 1.7, schildStil: { grund: 0x24423c, schrift: 0xffe2a0, rahmen: 0xe0b04a } });
    const y = 8.6; b.kasten(2.6, 7, -1, 0.3, 9, 0.3, 0x6f523a);
    for (const q of [y + 3.2, y + 4.6, y + 6]) { b.kasten(2.6, q, -1, 2.8, 0.18, 0.18, 0x6f523a, { ohne: '' }); for (const s of [-1.2, -0.7, 0.7, 1.2]) b.zylinder(2.6 + s, q + 0.18, -1, 0.1, 0.07, 0.24, 6, 0x9fd0c8); }
    teile.telegrafSpitze = b.welt(2.6, y + 6.2, -1);
  }));
  // Telegrafenmasten zum Bahnhof, zur Schmiede und am Gleis entlang nach Osten
  const masten = [[2, -27], [14, -38.2], [27, -37.5], [38, -33.5]].map(([mx, mz]) => { H.mast(b, mx, mz, 8.4); k.kreis(mx, mz, 0.7); return [mx, 7.9, mz]; });
  const spitze = teile.telegrafSpitze;
  let vor = [spitze[0], spitze[1] - 0.6, spitze[2]];
  for (const q of masten.slice(1)) { for (const s of [-0.7, 0.7]) H.draht(b, [vor[0], vor[1], vor[2] + s], [q[0], q[1], q[2] + s], 1); vor = q; }
  const amGleis = [55, 71, 87, 103, 119].map((mx) => { const mz = GLEIS.z + 4.6; if (Math.abs(mx - 92) > 4) { H.mast(b, mx, mz, 8); k.kreis(mx, mz, 0.7); } return [mx, 7.5, mz]; });
  for (const q of amGleis) { for (const s of [-0.7, 0.7]) H.draht(b, [vor[0], vor[1], vor[2] + s], [q[0], q[1], q[2] + s], 1.1); vor = q; }
}

/* ---------------- Bahnhof ---------------- */
function bahnhof(b, k, teile) {
  const gz = GLEIS.z, x = 71, z = gz - 12.5, w = 25, d = 8.5, gelb = 0xcf9f52, braun = 0x5a3322;
  stelle(b, k, x, z + 2.2, 32, 14, 0, () => b.wo(0, 0, -2.2, 0, () => {
    const h = 4.3, v = d / 2, bs = 1;
    b.kasten(2.5, 0, v + 2.9, 37, bs, 5.9, 0x9a8a74, { m: M.stein, deckel: HELLHOLZ, deckelMuster: M.latten });
    b.wo(0, bs * 0.5, 0, 0, () => {
      b.kasten(0, 0, 0, w, h, d, gelb, { m: M.bretter, schmutz: 0.2, ohne: 'uo' });
      for (const y of [0.05, 1, h - 0.3]) b.kasten(0, y, 0, w + 0.12, 0.2, d + 0.12, braun, { ohne: 'uo' });
      for (const s of [-1, 1]) for (const t of [-1, 1]) b.kasten(s * (w / 2 - 0.1), 0, t * (v - 0.1), 0.4, h, 0.4, braun);
      b.walmdach(0, h, 0, w, d, 3, 15, 0x7a3b2c, { ueber: 1.1, rand: braun });
      // Uhrturm
      b.kasten(0, h + 0.4, 1.2, 3.4, 4.6, 3.4, gelb, { m: M.bretter, ohne: 'uo' }); b.kasten(0, h + 4.7, 1.2, 4, 0.3, 4, braun, { ohne: '' }); b.zylinder(0, h + 5, 1.2, 2.9, 0, 2.6, 4, 0x7a3b2c, { m: M.schindeln, start: Math.PI / 4 }); b.zylinder(0, h + 7.4, 1.2, 0.08, 0.04, 1.4, 5, 0xf0b830);
      b.wo(0, h + 3.2, 2.92, 0, () => uhr(b, 1.05)); b.wo(1.72, h + 3.2, 1.2, Math.PI / 2, () => uhr(b, 0.95)); b.wo(-1.72, h + 3.2, 1.2, -Math.PI / 2, () => uhr(b, 0.95));
      b.schild('ROSTWASSER', 0, h - 0.05, v + 1.42, 9, 1.25, { grund: 0xf0e2ba, schrift: 0x7a2416, rahmen: braun, zier: true });
      b.tuer(0, 0.5, v, 1.9, 2.9, 0x3f6b5c, { fenster: true, rahmen: braun });
      for (const s of [-1, 1]) for (const q of [3.4, 6.6, 9.8]) b.fenster(s * q, 1.35, v, 1.7, 2, { nx: 2, ny: 3, rahmen: braun, an: true });
      b.aufSeite('links', w, d, () => { for (const q of [-2, 2]) b.fenster(q, 1.35, 0, 1.4, 1.9, { rahmen: braun }); }); b.aufSeite('rechts', w, d, () => { for (const q of [-2, 2]) b.fenster(q, 1.35, 0, 1.4, 1.9, { rahmen: braun }); });
      b.aufSeite('hinten', w, d, () => { for (const q of [-9, -5, 5, 9]) b.fenster(q, 1.35, 0, 1.4, 1.9, { rahmen: braun }); b.tuer(0, 0, 0, 1.6, 2.6, braun); });
      for (const s of [-1, 1]) { b.kasten(s * 8, h, -1.5, 0.9, 3.7, 0.9, 0x8d5a44, { m: M.ziegel }); if (s > 0) b.schornsteinrauch(s * 8, h + 3.9, -1.5, 1); }
    });
    // Bahnsteigdach
    for (let i = 0; i < 8; i++) { const q = -13.5 + i * 4.4; b.kasten(q, bs, v + 4.2, 0.22, 3.1, 0.22, braun); for (const s of [-1, 1]) b.balken([q, bs + 2.4, v + 4.2], [q + s * 0.7, bs + 3.05, v + 4.2], 0.13, braun); }
    b.platte([-14.5, bs + 3.1, v + 5.4], [18.5, bs + 3.1, v + 5.4], [18.5, bs + 3.75, v + 0.9], [-14.5, bs + 3.75, v + 0.9], 0.14, 0x7a3b2c, { m: M.blech, rand: 0xf0e2ba });
    for (const q of [-9, 0.2, 9, 16]) H.haengelampe(b, q, bs + 2.5, v + 4.6, { r: 10, kraft: 1.1 });
    H.sitzbank(b, -6, bs, v + 1.3); H.sitzbank(b, 5, bs, v + 1.3);
    for (const [q, r, g] of [[11, 1.6, 1.1], [12, 2, 1.3], [11.6, 3, 0.9], [-11, 1.6, 1.1], [17.2, 2, 1.3], [18.3, 1.6, 1]]) H.kiste(b, q, bs, v + r, g);
    H.fass(b, 14.4, bs, v + 1.4); H.fass(b, 15.3, bs, v + 1.7);
  }));
  // Gleis mit Schwellen, Prellbock, Bahnübergang
  for (const s of [-1, 1]) b.kasten((GLEIS.von + GLEIS.bis + 8) / 2, 0.16, gz + s * 0.85, GLEIS.bis - GLEIS.von + 8, 0.2, 0.16, 0x8a8078, { ohne: 'u', deckel: 0xb8aea4 });
  for (let q = GLEIS.von + 0.6; q < GLEIS.bis + 6; q += 1.05) b.kasten(q, 0, gz, 0.42, 0.16, 2.9, 0x5a4030, { hell: 0.9 + b.z() * 0.2 });
  b.wo(GLEIS.von, 0, gz, 0, () => { for (const s of [-1, 1]) { b.balken([0, 0, s * 0.85], [0, 1.5, s * 0.85], 0.32, braun); b.balken([-1.6, 0, s * 0.85], [0, 1.3, s * 0.85], 0.24, braun); } b.kasten(0.1, 1, 0, 0.4, 0.55, 2.8, 0xa03020, { ohne: '', m: M.streifen }); });
  const ux = 92.6; b.kasten(ux, 0.05, gz, 6.4, 0.24, 1.5, HELLHOLZ, { deckelMuster: M.latten }); for (const s of [-1, 1]) b.kasten(ux, 0.05, gz + s * 1.7, 6.4, 0.24, 1.2, HELLHOLZ, { deckelMuster: M.latten });
  for (const s of [-1, 1]) b.wo(ux + s * 4.6, 0, gz + s * 4.4, 0, () => { b.kasten(0, 0, 0, 0.2, 3.4, 0.2, 0xf0e8d8); b.balken([-1.2, 2.6, 0.12], [1.2, 3.7, 0.12], 0.26, 0xf0e8d8); b.balken([-1.2, 3.7, 0.14], [1.2, 2.6, 0.14], 0.26, 0xb03a28); });
  // Signal, Wasserturm, Kohle
  b.wo(60, 0, gz + 3.4, 0, () => { b.kasten(0, 0, 0, 0.26, 6.6, 0.26, 0xe8dcc4); b.kasten(0.95, 5.7, 0.1, 1.9, 0.42, 0.1, 0xb8382a, { ohne: '' }); b.klumpen(0, 5.9, 0.25, 0.26, 0xff7050, { glut: 1, unruhe: 0 }); b.lampe(0, 5.9, 0.5, { r: 5, kraft: 0.5, farbe: 0xff5030 }); });
  k.belege(98.5, gz - 8, 7, 7); H.wasserturm(b, 98.5, gz - 8, { h: 6.4, r: 2.6, schild: 'ROSTWASSER' });
  b.balken([98.5, 6.2, gz - 5.4], [98.5, 5.2, gz - 1.6], 0.34, EISEN);
  // Tunnel
  b.wo(GLEIS.bis - 3.4, 0, gz, -Math.PI / 2, () => {
    const bogen = []; for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI; bogen.push([Math.cos(a) * 2.9, 3 + Math.sin(a) * 2.6]); }
    b.kasten(-4.4, 0, 0, 3, 8.6, 2.2, 0xa09080, { m: M.stein }); b.kasten(4.4, 0, 0, 3, 8.6, 2.2, 0xa09080, { m: M.stein }); b.kasten(0, 5.7, 0, 6, 2.9, 2.2, 0xa09080, { m: M.stein, ohne: '' });
    for (let i = 0; i < 8; i++) { const [ax, ay] = bogen[i], [bx, by] = bogen[i + 1]; b.balken([ax, ay, 1.12], [bx, by, 1.12], 0.75, 0xc2b29c); }
    b.scheibe([[2.9, 0], [2.9, 3], ...bogen.slice(1, 8), [-2.9, 3], [-2.9, 0]], -1.5, -0.9, 0x0d0907); b.kasten(0, 8.6, 0, 12.6, 0.6, 2.8, 0xc2b29c, { ohne: '' });
    b.schild('1876', 0, 6.6, 1.14, 2.6, 1.1, { grund: 0xa09080, schrift: 0x3a2a20, kasten: false, linie: false });
  });
  teile.bahnhofUhr = true;
}
function uhr(b, r) { b.neig(0, 0, 0, 'x', Math.PI / 2, () => { b.zylinder(0, -0.05, 0, r * 1.12, r * 1.12, 0.12, 16, 0x5a3322, { deckel: 0x5a3322 }); b.zylinder(0, 0.07, 0, r, r, 0.05, 16, 0xfaf2dc, { glut: 0, deckel: 0xfaf2dc }); }); b.balken([0, 0, 0.16], [0, r * 0.78, 0.16], 0.09, 0x2a1c16); b.balken([0, 0, 0.17], [r * 0.5, r * 0.22, 0.17], 0.11, 0x2a1c16); }

/* ---------------- Sheriffbüro mit Gefängnis ---------------- */
function sheriff(b, k, teile) {
  const p = PLATZ.sheriff;
  stelle(b, k, p.x - 5.8, p.z - 15.8, 15, 11, 0, () => b.wo(0, 0, -1.2, 0, () => {
    b.wo(-2.2, 0, 0, 0, () => {
      H.laden(b, { w: 10, d: 8.6, farbe: 0xa86a48, muster: M.ziegel, front: 0xb5764f, trim: 0xe9dcc0, dach: 0x5b4a41, krone: 'stufe', schild: 'SHERIFF', schildHoehe: 1.5, hoch: 1.75, schildStil: { grund: 0x1f3448, schrift: 0xffe2a0, rahmen: 0xe0b04a, zier: true } });
      // Stern über dem Schild
      const s = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.42 : 1.02, a = Math.PI / 2 + i * Math.PI / 5; s.push([Math.cos(a) * r, 6.75 + Math.sin(a) * r]); }
      b.scheibe(s, 4.6, 4.85, 0xf2bd34, { kante: 0xb8801c });
    });
    // Zelle aus Bruchstein mit Gitterfenstern
    b.wo(5.3, 0, -0.6, 0, () => {
      b.kasten(0, 0, 0, 5, 3.7, 7.2, 0x9a9084, { m: M.stein, schmutz: 0.2, ohne: 'uo' }); b.kasten(0, 3.6, 0, 5.4, 0.45, 7.6, 0x7d746a, { ohne: '', deckel: 0x8a7d6c });
      b.fenster(0, 1.5, 3.6, 2, 1.3, { nx: 1, ny: 1, rahmen: 0x6f665c, an: true }); for (let i = -3; i <= 3; i++) b.kasten(i * 0.29, 1.45, 3.82, 0.1, 1.4, 0.1, EISEN);
      b.schild('GEFÄNGNIS', 0, 2.98, 3.78, 3.9, 0.58, { grund: 0x3a3634, schrift: 0xe8dcc0 });
      b.aufSeite('rechts', 5, 7.2, () => { b.fenster(0, 1.6, 0, 1.5, 1.1, { nx: 1, ny: 1, rahmen: 0x6f665c, an: true }); for (let i = -2; i <= 2; i++) b.kasten(i * 0.3, 1.55, 0.22, 0.1, 1.2, 0.1, EISEN); });
    });
    // Fahnenmast, Steckbriefe
    b.zylinder(-7.7, 0, 5.4, 0.12, 0.07, 9.5, 6, 0xe8dcc4); teile.fahnen.push({ p: b.welt(-7.62, 8.1, 5.4), farbe: 0xb8382a });
    b.wo(3.6, 0, 6.4, 0, () => { for (const s of [-1, 1]) b.kasten(s * 1.3, 0, 0, 0.14, 2.3, 0.14, HOLZ); b.kasten(0, 0.75, 0, 2.8, 1.4, 0.12, HOLZ, { m: M.bretter, ohne: '' }); b.schild('GESUCHT', -0.68, 0.85, 0.12, 1.05, 1.2, { grund: 0xf0dfb0, schrift: 0x3a2010, kasten: false }); b.schild('BELOHNUNG', 0.68, 0.85, 0.12, 1.05, 1.2, { grund: 0xe8d39c, schrift: 0x3a2010, kasten: false }); });
  }));
  H.anbinder(b, p.x - 9, p.z - 8.6, 2.6); H.pferd(b, p.x - 9, p.z - 7.4, Math.PI / 2, { farbe: 0xc9b08a, sattel: 0x1f3448 });
}

/* ---------------- Marktplatz mit Rathaus ---------------- */
function markt(b, k) {
  const p = PLATZ.markt;
  stelle(b, k, 13.5, -20, 14, 12, -0.12, () => b.wo(0, 0, -0.6, 0, () => {
    const w = 13, d = 9.5, h = 7, v = d / 2, f = 0xe2d3ae, t = 0x3f6b7c;
    b.kasten(0, 0, 0, w, 0.5, d + 0.4, 0xa89a84, { m: M.stein }); b.kasten(0, 0.5, 0, w, h - 0.5, d, f, { m: M.bretter, schmutz: 0.12, ohne: 'uo' });
    for (const s of [-1, 1]) for (const q of [-1, 1]) b.kasten(s * w / 2, 0.5, q * v, 0.5, h - 0.5, 0.5, 0xf4ecd8);
    b.kasten(0, 3.7, 0, w + 0.2, 0.25, d + 0.2, t, { ohne: 'uo' }); b.walmdach(0, h, 0, w, d, 2.6, 6, 0x4f6a72, { rand: 0xf4ecd8 });
    // Uhrturm
    b.kasten(0, h + 0.8, 0.8, 3.6, 4.4, 3.6, f, { m: M.bretter, ohne: 'uo' }); b.kasten(0, h + 5.2, 0.8, 4.2, 0.3, 4.2, 0xf4ecd8, { ohne: '' });
    for (const s of [-1, 1]) for (const q of [-1, 1]) b.kasten(s * 1.55, h + 5.5, 0.8 + q * 1.55, 0.3, 1.7, 0.3, 0xf4ecd8);
    b.zylinder(0, h + 5.7, 0.8, 0.62, 0.3, 0.8, 8, 0xc9992e); b.kasten(0, h + 7.2, 0.8, 4, 0.22, 4, 0xf4ecd8, { ohne: '' }); b.zylinder(0, h + 7.42, 0.8, 2.85, 0, 3, 4, 0x4f6a72, { m: M.schindeln, start: Math.PI / 4 }); b.zylinder(0, h + 10.2, 0.8, 0.09, 0.04, 1.6, 5, 0xf0b830);
    b.wo(0, h + 3.4, 2.62, 0, () => uhr(b, 1.25)); b.wo(1.82, h + 3.4, 0.8, Math.PI / 2, () => uhr(b, 1.1)); b.wo(-1.82, h + 3.4, 0.8, -Math.PI / 2, () => uhr(b, 1.1));
    b.scheibe([[-2.8, 4], [2.8, 4], [0, 5.5]], v, v + 1.9, 0xf4ecd8, { kante: t }); for (const s of [-1, 1]) { b.zylinder(s * 2.3, 0.4, v + 1.6, 0.26, 0.22, 3.6, 8, 0xf4ecd8); }
    b.kasten(0, 0, v + 1.2, 6, 0.4, 2.6, 0xb8a884);
    b.tuer(0, 0.5, v, 1.8, 2.8, t, { fenster: true, rahmen: 0xf4ecd8 }); b.schild('RATHAUS', 0, 5.6, v + 0.12, 5.4, 1, { grund: 0x3f6b7c, schrift: 0xfff0cc, rahmen: 0xf4ecd8 });
    for (const s of [-1, 1]) { for (const q of [3.4, 5.2]) b.fenster(s * q, 1.3, v, 1.05, 1.8, { ny: 3, rahmen: 0xf4ecd8, an: true }); for (const q of [3.8, 5.4]) b.fenster(s * q, 4.5, v, 1, 1.7, { rahmen: 0xf4ecd8 }); H.haengelampe(b, s * 1.35, 2.5, v + 0.4); }
    for (const s of ['links', 'rechts']) b.aufSeite(s, w, d, () => { for (const q of [-2.8, 0, 2.8]) { b.fenster(q, 1.3, 0, 1, 1.7, { rahmen: 0xf4ecd8 }); b.fenster(q, 4.5, 0, 1, 1.6, { rahmen: 0xf4ecd8 }); } });
    b.aufSeite('hinten', w, d, () => { for (const q of [-4, 0, 4]) { b.fenster(q, 1.3, 0, 1, 1.7, { rahmen: 0xf4ecd8 }); b.fenster(q, 4.5, 0, 1, 1.6, { rahmen: 0xf4ecd8 }); } });
  }));
  // Marktstände rundum, wo keine Straße ankommt
  const stoff = [0xb8382a, 0x3f7f7a, 0xc9892c, 0x4f6f9a, 0x7a8f3a, 0xb8382a, 0x8a4a7a];
  [[-0.62, 15], [-1.05, 15.2], [2.52, 15], [2.98, 15.2], [3.42, 15.4], [0.42, 15.6], [-2.35, 15]].forEach(([a, r], i) => {
    const x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r;
    if (!k.frei(x, z, 3.4, 2, a + Math.PI, { strasse: 0.3, luft: 0 })) return;
    k.belege(x, z, 4.2, 2.8, a + Math.PI); H.marktstand(b, x, z, a + Math.PI, stoff[i], i);
  });
  H.brunnen(b, p.x - 8.4, p.z - 6.8); H.laterne(b, p.x + 9.6, p.z - 7.4); H.laterne(b, p.x - 10.8, p.z + 1.4); H.laterne(b, p.x + 9.4, p.z + 8.4);
}

/* ---------------- Mietstall ---------------- */
function stall(b, k) {
  const p = PLATZ.stall;
  stelle(b, k, p.x + 1, p.z - 19.5, 13, 15, 0.05, () => H.scheune(b, { w: 12.5, d: 14, schild: 'MIETSTALL' }));
  // Koppel links
  const kx = p.x - 17, kz = p.z + 1;
  k.belege(kx, kz, 15, 15);
  H.zaun(b, [[kx - 7, kz - 7], [kx + 5.5, kz - 7], [kx + 7, kz - 3], [kx + 7, kz + 4], [kx + 4, kz + 7], [kx - 7, kz + 7], [kx - 7, kz - 7]], HELLHOLZ, 1.35);
  for (const [x, z, r] of [[-3, -3, 0.6], [2, 1, 2.4], [-1.5, 4, -0.7], [3.6, -4, 3.6]]) H.pferd(b, kx + x, kz + z, r);
  H.trog(b, kx - 3, kz - 5.6); H.heuballen(b, kx + 4.4, 0, kz + 4.6);
  for (const [x, z, y] of [[10.4, -12, 0], [10.6, -10.8, 0], [10.5, -11.4, 0.75], [-8.6, -13, 0], [-8.4, -11.6, 0]]) H.heuballen(b, p.x + x, y, p.z + z);
  H.leiterwagen(b, p.x + 11.5, p.z - 6, 0.5, 'heu'); k.kreis(p.x + 11.5, p.z - 6, 2.4); H.rad(b, p.x + 7.7, 0.75, p.z - 12.3, 0.75, 'z');
  H.laterne(b, p.x - 7.4, p.z - 7.6);
}

/* ---------------- Schmiede ---------------- */
function schmiede(b, k) {
  const p = PLATZ.schmiede;
  stelle(b, k, p.x + 1, p.z - 15.5, 15, 10, 0, () => {
    const w = 9.5, d = 8, h = 4;
    b.wo(-2.4, 0, 0, 0, () => {
      for (const s of [-1, 0, 1]) for (const t of [-1, 1]) b.kasten(s * w / 2, 0, t * d / 2, 0.36, h, 0.36, HOLZ);
      b.kasten(0, 0, -d / 2, w, h, 0.25, 0x6b5a4c, { m: M.latten, ohne: 'u' }); b.kasten(-w / 2, 0, -1.4, 0.25, h, d * 0.6, 0x6b5a4c, { m: M.latten, ohne: 'u' });
      b.satteldach(0, h, 0, w, d, 2.8, 0x5b4a41, { first: 'x', giebel: 0x7a604a, giebelMuster: M.latten, ueber: 0.8 });
      // Esse mit Glut
      b.kasten(1.8, 0, -2, 2.6, 1.15, 2, 0x8d5a44, { m: M.ziegel, deckel: 0x2a1c16 }); b.klumpen(1.8, 1.2, -2, 0.72, 0xff7a20, { sy: 0.4, unruhe: 0.2 });
      b.viereck([0.9, 1.25, -1.2], [2.7, 1.25, -1.2], [2.7, 1.25, -2.8], [0.9, 1.25, -2.8], 0xff7a20, { glut: 1, immer: true, phase: 0.2 }); b.viereck([0.7, 0.35, -0.98], [2.9, 0.35, -0.98], [2.9, 0.95, -0.98], [0.7, 0.95, -0.98], 0xff8a30, { glut: 0.9, immer: true, phase: 0.4 });
      b.lampe(1.8, 1.6, -0.6, { r: 13, kraft: 1.5, farbe: 0xff8a30, immer: true, gross: 1.6 });
      b.kasten(1.8, 1.9, -2.6, 2.4, 1.6, 1.5, 0x8d5a44, { m: M.ziegel, ohne: '' }); b.kasten(1.8, 3.5, -2.8, 1.3, 5.6, 1.3, 0x8d5a44, { m: M.ziegel }); b.kasten(1.8, 9.1, -2.8, 1.6, 0.3, 1.6, 0x6b4636, { ohne: '', deckel: 0x1d1512 }); b.schornsteinrauch(1.8, 9.5, -2.8, 2.4);
      // Amboss, Fass, Räder
      b.zylinder(-0.9, 0, 0.4, 0.5, 0.45, 0.7, 8, 0x6f4b30); b.kasten(-0.9, 0.7, 0.4, 1.1, 0.34, 0.42, 0x4a4a50); b.zylinder(-0.2, 0.86, 0.4, 0.16, 0.02, 0.1, 6, 0x4a4a50);
      H.fass(b, -3.4, 0, 1.2); H.rad(b, -3.6, 0.8, 3.7, 0.8, 'z'); H.rad(b, -2.6, 0.62, 4.1, 0.62, 'z');
      b.schild('SCHMIEDE', 0, h - 0.15, d / 2 + 0.95, 6.4, 1.2, { grund: 0x2a2624, schrift: 0xffb25a, rahmen: 0x8a5a30 });
      H.haengelampe(b, -3, 2.9, d / 2 + 0.4); H.haengelampe(b, 3.4, 2.9, d / 2 + 0.4);
    });
    b.wo(5.6, 0, -0.6, 0, () => H.schuppen(b, { w: 4.4, d: 5.6, farbe: 0x86674a }));
  });
  H.leiterwagen(b, p.x + 10.6, p.z - 6.4, 1.9, 'fass'); H.holzstapel(b, p.x - 9.6, p.z - 9.5, 0.4);
}

/* ---------------- Kirche mit Friedhof ---------------- */
function kirche(b, k, teile) {
  const p = PLATZ.kirche, x = p.x + 9, z = p.z - 19.5, dreh = -0.32, ws = 0xf2ebda;
  stelle(b, k, x, z, 9, 19, dreh, () => b.wo(0, 0, -1.4, 0, () => {
    const w = 8.4, d = 13.5, h = 5, v = d / 2;
    b.kasten(0, 0, 0, w, h, d, ws, { m: M.bretter, schmutz: 0.16, ohne: 'uo' }); b.satteldach(0, h, 0, w, d, 4.6, 0x5a626a, { first: 'z', giebel: ws, ueber: 0.5 });
    b.wo(0, 0, v + 1.5, 0, () => {
      b.kasten(0, 0, 0, 3.9, 10.5, 3.6, ws, { m: M.bretter, schmutz: 0.12, ohne: 'uo' }); b.kasten(0, 10.4, 0, 4.5, 0.32, 4.2, 0xffffff, { ohne: '' });
      for (const s of [-1, 1]) for (const q of [-1, 1]) b.kasten(s * 1.6, 10.7, q * 1.5, 0.42, 2.5, 0.42, ws); b.zylinder(0, 11.2, 0, 0.78, 0.36, 1.05, 8, 0xc9992e); b.kasten(0, 13.2, 0, 4.4, 0.3, 4.1, 0xffffff, { ohne: '' });
      b.zylinder(0, 13.5, 0, 2.9, 0, 7.4, 4, 0x5a626a, { m: M.schindeln, start: Math.PI / 4 }); b.kasten(0, 20.6, 0, 0.17, 2.1, 0.17, 0xf0b830, { ohne: '' }); b.kasten(0, 21.7, 0, 1.15, 0.17, 0.17, 0xf0b830, { ohne: '' });
      teile.glocke = b.welt(0, 12, 0);
      b.tuer(0, 0.3, 1.8, 1.9, 2.8, 0x7a3b2c, { rahmen: 0xffffff }); b.scheibe([[-1.1, 3.25], [1.1, 3.25], [0, 4.5]], 1.8, 1.95, 0xffffff); b.fenster(0, 6, 1.8, 1.2, 2, { nx: 2, ny: 3, rahmen: 0xffffff, an: true, glas: 0x7a5a8a });
      b.kasten(0, 0, 2.7, 3.6, 0.3, 1.8, 0xb8a884); H.haengelampe(b, 1.5, 2.6, 2.05);
    });
    for (const s of ['links', 'rechts']) b.aufSeite(s, w, d, () => { for (const q of [-4.4, -1.5, 1.5, 4.4]) { b.fenster(q, 1.4, 0, 1.05, 2.3, { nx: 2, ny: 3, rahmen: 0xffffff, an: true, glas: 0x6a5a8a }); b.scheibe([[q - 0.62, 3.75], [q + 0.62, 3.75], [q, 4.5]], 0, 0.1, 0xffffff); } });
  }));
  // Friedhof daneben
  const fx = p.x + 26, fz = p.z - 14; k.belege(fx, fz, 15, 15);
  H.lattenzaun(b, [[fx - 7, fz + 7], [fx - 7, fz - 7], [fx + 7, fz - 7], [fx + 7, fz + 7], [fx - 1.4, fz + 7]]);
  for (let i = 0; i < 15; i++) H.grabkreuz(b, fx - 5 + (i % 5) * 2.5 + b.z() * 0.5, fz - 4.6 + Math.floor(i / 5) * 3.6, i + Math.floor(b.z() * 2));
  H.pappel(b, fx - 9.5, 0, fz + 9, 1); H.laterne(b, p.x - 6.4, p.z - 8.2);
}

/* ---------------- Fluchtwege ---------------- */
const WEGWEISER = { grund: 0x1f6f69, schrift: 0xfff0cc, rahmen: 0xe9dcc0 };
function wegweiser(b, x, z, text, dreh = 0, w = 5.4) { b.wo(x, 0, z, dreh, () => { for (const s of [-1, 1]) b.kasten(s * (w / 2 - 0.35), 0, 0, 0.34, 4.5, 0.34, HOLZ); b.schild(text, 0, 2.7, 0.24, w, 1.5, WEGWEISER); b.kasten(0, 4.5, 0, w + 0.7, 0.28, 0.6, HOLZ, { ohne: '' }); H.haengelampe(b, w / 2 + 0.25, 3.3, 0.35); H.haengelampe(b, -w / 2 - 0.25, 3.3, 0.35); }); }

function canyon(b, k) {
  const p = PLATZ.canyon;
  k.belege(p.x - 1, p.z - 13, 14, 12);
  wegweiser(b, p.x + 0.5, p.z - 10.4, 'CANYON');
  // Hängebrücke über einen Spalt zwischen den Felsen
  b.wo(p.x - 8, 0, p.z - 17, 0.35, () => { for (let i = 0; i < 14; i++) { const t = i / 13; b.kasten(0, 1.4 - Math.sin(t * Math.PI) * 0.8, 3 - i * 0.95, 2.6, 0.12, 0.7, HELLHOLZ, { ohne: '' }); } for (const s of [-1.3, 1.3]) { H.draht(b, [s, 2.7, 3.4], [s, 2.7, -9.8], 0.7, 0x8a7350, 0.1); for (const q of [3.4, -9.8]) b.kasten(s, 0, q, 0.3, 3, 0.3, HOLZ); } });
  H.planwagen(b, p.x + 11, p.z - 8.6, -0.7); H.pferd(b, p.x + 14.6, p.z - 10, 0.9); H.feuerstelle(b, p.x - 11, p.z - 4.5); H.kaktus(b, p.x - 11, 0, p.z + 5, 5); H.kaktus(b, p.x + 9.8, 0, p.z + 7, 4); H.kaktus(b, p.x + 6, 0, p.z - 11.6, 3.4);
  for (const [x, z, r] of [[-13, 1, 1.6], [10.5, -3, 1.3], [-6, -11, 1.8], [8.8, -12, 1.5]]) H.stein(b, p.x + x, 0, p.z + z, r, 0xb0684a);
}

function pass(b, k, teile) {
  const p = PLATZ.pass;
  k.belege(p.x, p.z - 13, 14, 12);
  wegweiser(b, p.x - 1, p.z - 10.4, 'BERGPASS', 0, 6);
  // Felsentor
  for (const [x, z, r, h] of [[-10, -17, 4.4, 1.7], [11, -18, 5.4, 1.9], [15, -9, 4.4, 1.5], [-15, -11, 3.2, 1.2]]) { b.klumpen(p.x + x, r * 0.5, p.z + z, r, 0x8d8478, { fein: true, sy: h, unruhe: 0.2, unten: 0.62 }); k.kreis(p.x + x, p.z + z, r); if (h > 1.6) b.klumpen(p.x + x, r * 0.5 + r * h * 0.78, p.z + z, r * 0.56, 0xf1f4f6, { sy: 0.6, unruhe: 0.2, unten: 0.9 }); }
  // Berghütte
  stelle(b, k, p.x + 13, p.z + 5.5, 7, 6, -0.7, () => { b.kasten(0, 0, 0, 6, 2.7, 5, 0x7a5638, { m: M.bretter, schmutz: 0.2, ohne: 'uo' }); b.satteldach(0, 2.7, 0, 6, 5, 2.6, 0x5a4a3e, { first: 'x', giebel: 0x7a5638, ueber: 0.7 }); b.tuer(-1.2, 0, 2.5, 1.1, 2, 0x4b3020); b.fenster(1.4, 1, 2.5, 1.1, 1.1, { an: true }); b.kasten(2.4, 0, -1.4, 1, 6.4, 1, 0x8d8478, { m: M.stein }); b.schornsteinrauch(2.4, 6.6, -1.4, 1.1); H.haengelampe(b, 0, 2, 2.7); });
  H.feuerstelle(b, p.x - 10.5, p.z - 4); H.holzstapel(b, p.x + 9.6, p.z + 9.4, 1);
  for (const [x, z, s] of [[-12, 4, 1.25], [-14, -4, 1.1], [18, 1, 1.3], [7, -14, 1.1], [-6, -15, 1.2]]) H.kiefer(b, p.x + x, 0, p.z + z, s, 0);
}

function faehre(b, k, teile) {
  const p = PLATZ.faehre;
  k.belege(p.x, p.z + 13, 9, 16);
  // Steg
  b.kasten(p.x, 0.35, p.z + 13.2, 4.6, 0.26, 11, HELLHOLZ, { deckelMuster: M.latten, ohne: '' }); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) b.kasten(p.x + s * 2.1, -3, p.z + 8.6 + i * 2.4, 0.36, 4.6 + (i % 2) * 0.5, 0.36, HOLZ);
  b.balken([p.x - 2.1, 1.5, p.z + 8.6], [p.x - 2.1, 1.5, p.z + 18.2], 0.12, 0xb8a070); b.balken([p.x + 2.1, 1.5, p.z + 8.6], [p.x + 2.1, 1.5, p.z + 18.2], 0.12, 0xb8a070);
  H.laterne(b, p.x - 3.4, p.z + 9.4, 3); H.laterne(b, p.x + 3.4, p.z + 9.4, 3);
  wegweiser(b, p.x - 9.2, p.z + 5.4, 'FLUSSFÄHRE', 0.12, 6.6);
  // Fährhaus
  stelle(b, k, p.x + 14.5, p.z + 3.5, 8, 7, -0.25, () => { H.wohnhaus(b, { w: 7, d: 5.4, farbe: 0x4c7f7a, trim: 0xf2ead6, dach: 0x6c4833 }); });
  // Boote und Fässer am Ufer
  for (const [x, z, r] of [[-8, 13.5, 0.5], [9.8, 14, -0.4]]) b.wo(p.x + x, 0, p.z + z, r, () => { b.scheibe([[-0.55, 0.1], [0.55, 0.1], [0.95, 0.85], [-0.95, 0.85]], -1.7, 1.5, 0x8c4a32, { m: M.bretter }); b.dreieck([-0.95, 0.85, 1.5], [0.95, 0.85, 1.5], [0, 0.95, 2.8], 0x8c4a32); b.dreieck([-0.55, 0.1, 1.5], [0.95, 0.85, 1.5], [0, 0.95, 2.8], 0x7a3e2a); b.kasten(0, 0.62, -0.2, 1.7, 0.09, 0.4, HELLHOLZ, { ohne: '' }); });
  H.fass(b, p.x + 6.4, 0, p.z + 8.6, 1.1); H.fass(b, p.x + 7.4, 0, p.z + 8.2, 1.1); H.kiste(b, p.x + 6.8, 0, p.z + 10, 1.2);
  teile.faehre = { x: p.x, z: p.z + 23.5 };
  // Seil über den Fluss
  const y2 = hoehe(p.x + 1, 112) + 2; b.kasten(p.x, -0.5, p.z + 18.8, 0.4, 4, 0.4, HOLZ); b.kasten(p.x + 1, y2 - 3, 112, 0.4, 4, 0.4, HOLZ); H.draht(b, [p.x, 3.2, p.z + 18.8], [p.x + 1, y2 + 0.6, 112], 1.2, 0x8a7350, 0.1);
}

/* ------------------------------------------------------------------
   Die Stadt dazwischen
------------------------------------------------------------------ */
const NAMEN = ['HOTEL', 'KRÄMER', 'BARBIER', 'APOTHEKE', 'BOTE', 'BÄCKEREI', 'SCHNEIDER', 'SATTLER', 'BADEHAUS', 'THEATER', 'SCHULE', 'FOTOGRAF', 'SCHUSTER', 'METZGER', 'UHREN', 'WÄSCHEREI', 'POST', 'EISENWAREN', 'HÜTE', 'PENSION', 'TISCHLER', 'SAATGUT', 'KAFFEE', 'DOKTOR', 'ZAHNARZT', 'STOFFE', 'KERZEN', 'SEILER', 'NOTAR', 'KUCHEN', 'SEIFE', 'WAFFELN', 'KLAVIERE', 'BÜCHER', 'ANGELN', 'WERKZEUG', 'KÜFER', 'HONIG', 'TEE', 'LADEN'];

export function stadtFuellen(b, k) {
  const z = b.z, namen = NAMEN.slice();
  let haeuser = 0;
  // 1. Reihe: Läden und Häuser an den Straßen, Front zur Straße
  const reihe = [...STRASSEN].sort((a, c) => (c.stadt ? 1 : 0) - (a.stadt ? 1 : 0));
  for (const s of reihe) {
    const p = s.punkte, n = p.length;
    for (const seite of [1, -1]) {
      let i = 6;
      while (i < n - 5) {
        const a = p[Math.max(0, i - 3)], c = p[Math.min(n - 1, i + 3)], l = Math.hypot(c.x - a.x, c.z - a.z), tx = (c.x - a.x) / l, tz = (c.z - a.z) / l, nx = -tz * seite, nz = tx * seite;
        if (!s.stadt && (Math.hypot(p[i].x - 4, (p[i].z - 4) * 1.15) > 84 || z() < 0.12)) { i += 3; continue; }
        let gebaut = 0;
        for (const [w, d] of [[8 + z() * 3, 9 + z() * 2], [7 + z() * 1.5, 8], [6, 7], [5, 5.6]]) {
          const vor = 2.9, ab = s.breite / 2 + 0.9 + vor + d / 2, x = p[i].x + nx * ab, y = p[i].z + nz * ab, dreh = Math.atan2(-nx, -nz) + (z() - 0.5) * 0.05;
          // Grundstück samt Veranda
          const mx = x - nx * vor / 2, mz = y - nz * vor / 2;
          if (!k.frei(mx, mz, w + 0.5, d + vor, dreh, { strasse: 0.45, luft: 0.12 })) continue;
          k.belege(mx, mz, w + 0.5, d + vor, dreh);
          b.wo(x, 0, y, dreh, () => {
            const t = z(), laden = s.stadt ? t < 0.74 : t < 0.35;
            if (laden && w > 5.5) { const stock = w > 8.6 && z() < 0.6 ? 2 : z() < 0.25 ? 2 : 1; H.laden(b, { w: w - 0.4, d, stock, schild: namen.length ? namen.shift() : undefined, balkon: z() < 0.6, markise: z() < 0.4 ? [0xb8382a, 0x3f7f7a, 0xc9892c, 0x4f6f9a, 0x7a8f3a][Math.floor(z() * 5)] : undefined }); }
            else if (t < 0.84 && w > 6.5) H.lehmhaus(b, { w: Math.min(w - 0.5, 8.6), d: d - 1.2 });
            else if (w > 6) H.wohnhaus(b, { w: Math.min(w - 0.7, 8.6), d: Math.min(d, 7.2) });
            else H.schuppen(b, { w: w - 0.6, d: d - 0.6 });
          });
          haeuser++; gebaut = w; break;
        }
        i += gebaut ? Math.round(gebaut + 0.6) : 2;
      }
    }
  }
  // 2. Reihe: Hinterhöfe füllen – Häuser, Schuppen, Wäscheleinen, Bäume, Wagen
  const strassenRichtung = (x, y) => { let m = 1e9, r = 0; for (const s of STRASSEN) for (let i = 1; i < s.punkte.length; i += 2) { const q = s.punkte[i], e = Math.hypot(q.x - x, q.z - y); if (e < m) { m = e; r = Math.atan2(s.punkte[i].x - s.punkte[i - 1].x, s.punkte[i].z - s.punkte[i - 1].z); } } return r; };
  const drin = (x, y) => Math.hypot((x - 3) / 84, (y - 5) / 64) < 1 && flussAbstand(x, y) > 17;
  for (const [vers, w0, d0, art] of [[2600, 7.6, 7.4, 'haus'], [2600, 6.4, 6, 'haus'], [2000, 3.8, 3.4, 'schuppen'], [900, 6.4, 1.6, 'leine'], [900, 1.8, 1.8, 'klo'], [900, 2.4, 4, 'wagen'], [2600, 2, 2, 'gruen'], [2400, 1.2, 1.2, 'kram']]) {
    let gesetzt = 0; const max = { haus: 34, schuppen: 34, leine: 18, klo: 14, wagen: 14, gruen: 110, kram: 150 }[art];
    for (let v = 0; v < vers && gesetzt < max; v++) {
      const x = 3 + (z() * 2 - 1) * 84, y = 5 + (z() * 2 - 1) * 64; if (!drin(x, y)) continue;
      const r = strassenRichtung(x, y) + (z() < 0.5 ? Math.PI / 2 : -Math.PI / 2) + (z() - 0.5) * 0.16, tiefe = art === 'haus' ? 2.2 : 0;
      let dreh = r; if (Math.cos(dreh) < -0.2) dreh += Math.PI;   // Vorderseite möglichst zum Betrachter
      if (!k.frei(x, y, w0 + 0.4, d0 + tiefe, dreh, { strasse: art === 'kram' ? 0.5 : 0.9, luft: 0.15 })) continue;
      k.belege(x, y, w0 + 0.4, d0 + tiefe, dreh); gesetzt++;
      if (art === 'haus') { b.wo(x, 0, y, dreh, () => b.wo(0, 0, -tiefe / 2, 0, () => (z() < 0.3 ? H.lehmhaus(b, { w: w0, d: d0 }) : H.wohnhaus(b, { w: w0, d: d0 })))); haeuser++; }
      else if (art === 'schuppen') b.wo(x, 0, y, dreh, () => H.schuppen(b, { w: w0, d: d0 }));
      else if (art === 'leine') H.waescheleine(b, x, y, dreh);
      else if (art === 'klo') b.wo(x, 0, y, dreh, () => H.plumpsklo(b));
      else if (art === 'wagen') { if (z() < 0.3) H.planwagen(b, x, y, dreh); else H.leiterwagen(b, x, y, dreh, ['heu', 'fass', 'kisten'][Math.floor(z() * 3)]); }
      else if (art === 'gruen') { const q = z(); if (q < 0.5) H.pappel(b, x, 0, y, 0.6 + z() * 0.35); else if (q < 0.6) H.kaktus(b, x, 0, y, 2.4 + z() * 1.4); else H.busch(b, x, 0, y, 0.6 + z() * 0.5); }
      else { const q = z(); if (q < 0.35) { H.fass(b, x, 0, y); if (z() < 0.5) H.fass(b, x + 0.8, 0, y + 0.3); } else if (q < 0.65) { H.kiste(b, x, 0, y); if (z() < 0.4) H.kiste(b, x, 0.8, y, 0.8); } else if (q < 0.8) H.heuballen(b, x, 0, y); else if (q < 0.9) H.holzstapel(b, x, y, dreh); else H.stein(b, x, 0, y, 0.7); }
    }
  }
  // Laternen an den Stadtstraßen
  for (const s of STRASSEN) {
    const p = s.punkte, ab = s.stadt ? 13 : 19;
    for (let i = 9, seite = 1; i < p.length - 7; i += ab, seite = -seite) {
      const a = p[i - 1], c = p[i + 1], l = Math.hypot(c.x - a.x, c.z - a.z), x = p[i].x - ((c.z - a.z) / l) * seite * (s.breite / 2 + 0.75), y = p[i].z + ((c.x - a.x) / l) * seite * (s.breite / 2 + 0.75);
      if (!s.stadt && Math.hypot(x, y) > 74) continue;
      if (k.rechtecke.some((r) => Math.hypot(r.x - x, r.z - y) < r.r + 1 && Kataster.ueberlappt(r, { x, z: y, w: 0.6, d: 0.6, dreh: 0 }))) continue;
      if (b.lampen.some((l) => l.punkt && Math.hypot(l.x - x, l.z - y) < 7)) continue;
      H.laterne(b, x, y);
    }
  }
  return haeuser;
}

// Farm mit Feldern und Windrad am Stadtrand
export function farmBauen(b, k, teile) {
  const plaetze = [[-108, 72, 0.2], [58, -86, -0.1], [126, 66, 0.3]];
  for (const [fx, fz, dreh] of plaetze) {
    const y = hoehe(fx, fz);
    b.wo(fx, y, fz, dreh, () => { H.wohnhaus(b, { w: 8, d: 6.4 }); b.wo(-13, 0, -2, 0.3, () => H.scheune(b, { w: 8, d: 9, h: 3.6 })); H.zaun(b, [[-6, 7], [14, 7], [14, -7], [6, -7]]); teile.windraeder.push(H.windradTurm(b, 9, -2, 8.5)); H.heuballen(b, -5, 0, 6); H.heuballen(b, 11, 0, 4); H.waescheleine(b, 9, 3.6, 0.2); });
    k.belege(fx, fz, 34, 20, dreh);
  }
}
