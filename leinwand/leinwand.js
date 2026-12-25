// Die Leinwand: zeigt die Stadt, führt durch die Phasen und spielt die Szenen.
//
// Tasten: R Spielregeln · Q QR-Code · Enter weiter / Szene überspringen · P Pause · A Partie abbrechen · M Ton · F Vollbild
import { Stadt } from './stadt.js?v=2f1eda70fa';
import { belebe } from './leben.js?v=2f1eda70fa';
import { Figuren } from './figuren3d.js?v=2f1eda70fa';
import { Klang } from './klang.js?v=2f1eda70fa';
import { PLATZ } from './plan.js?v=2f1eda70fa';
import { ORTE } from '../gemeinsam/karte.js?v=2f1eda70fa';
import { Verbindung, h, restzeit, uhrText } from '../gemeinsam/verbindung.js?v=2f1eda70fa';
import { NETZ } from '../gemeinsam/modus.js?v=2f1eda70fa';
import { FIGUREN, portraet } from '../gemeinsam/figuren.js?v=2f1eda70fa';
import { Z } from '../gemeinsam/zeichen.js?v=2f1eda70fa';
import * as T from '../gemeinsam/texte.js?v=2f1eda70fa';
import * as B from './tafeln.js?v=2f1eda70fa';

const $ = (id) => document.getElementById(id), body = document.body;
const SZENEN = ['bewegung', 'verhaftung', 'daemmerung', 'anzeigen', 'ankunft', 'durchsuchung'];
let M = null, S = null;          // letzter Stand, laufende Partie darin
let stadt, figuren, bereit = false;
const klang = new Klang();
let lauf = 0, schnell = false;   // laufende Szene; schnell = überspringen
const wartende = new Set();
let adresswahl = null, regelnAuf = new Set(), qrZu = true, einstellungenAuf = false, menueAuf = false;
const zu = { jetzt: false, letzteNacht: false };   // eingeklappte Karten rechts
const zeige = { gold: {}, draussen: 0 };           // was die Schilder gerade anzeigen (läuft in Szenen der Zeitung nach)

const finde = (id) => (S && S.spieler.find((p) => p.id === id)) || M.leute.find((p) => p.id === id) || { name: '?', figur: 0 };
const name = (id) => finde(id).name;
const senden = (m) => v.senden(m), befehl = (b, m = {}) => senden({ t: 'befehl', befehl: b, ...m });
const html = (el, t) => { if (el._t !== t) { el._t = t; el.innerHTML = t; return true; } return false; };

/* ------------------------------------------------------------------
   Warten und Szenen
------------------------------------------------------------------ */
class Abbruch extends Error {}
function warte(ms, t) {
  return new Promise((f, r) => {
    const ende = () => { clearTimeout(id); wartende.delete(ende); t === lauf ? f() : r(new Abbruch()); };
    const id = setTimeout(ende, schnell ? 60 : ms); wartende.add(ende);
  });
}
const mit = async (p, t) => { await p; if (t !== lauf) throw new Abbruch(); };
const fahre = (l, d, t) => mit(stadt.fahre(l, schnell ? 0.3 : d), t);
function ueberspringen() { if (!S || !SZENEN.includes(S.phase)) return false; schnell = true; for (const f of [...wartende]) f(); if (stadt.fahrt) stadt.fahrt.dauer = Math.min(stadt.fahrt.dauer, 0.3); return true; }

async function phaseBeginnt(erste) {
  const s = S, t = ++lauf; schnell = false;
  for (const f of [...wartende]) f();
  if (s && document.hidden && SZENEN.includes(s.phase)) { setTimeout(() => t === lauf && senden({ t: 'szeneFertig', nr: s.nr }), 2500); return; }   // Fenster verdeckt: nicht hängen bleiben
  try { await (s ? ABLAUF[s.phase] : vorraum)(s, t, erste); }
  catch (e) { if (e instanceof Abbruch) return; console.error('Szene:', e); }
  if (s && SZENEN.includes(s.phase) && t === lauf) senden({ t: 'szeneFertig', nr: s.nr });
}

/* ------------------------------------------------------------------
   Kamera
------------------------------------------------------------------ */
const UEBERSICHT = { x: 20.5, y: 0, z: 15.5, weit: 306, neig: 50, dreh: 0 };
// Blick auf einen Ort aus der Nähe
const NAH = {
  bank: [0, -7, 66, 24, -9], mine: [2, -8, 70, 26, 26], bahnhof: [10, -7, 74, 24, -20], saloon: [3, -8, 70, 24, 12], markt: [3, -6, 72, 26, 8], sheriff: [-4, -8, 62, 24, -12], telegraf: [-2, -8, 62, 26, 10],
  schmiede: [0, -9, 62, 24, 6], stall: [-3, -8, 72, 24, 14], kirche: [4, -9, 76, 22, -6], canyon: [0, -7, 66, 24, 42], pass: [0, -7, 66, 24, -10], faehre: [2, 5, 74, 27, 14],
};
const nah = (o) => { const [dx, dz, weit, neig, dreh] = NAH[o]; return { x: PLATZ[o].x + dx, y: 3, z: PLATZ[o].z + dz, weit, neig, dreh }; };
// Ausschnitt, in dem alle genannten Orte zu sehen sind (links der Tafel, über dem Banner)
function fassen(...orte) {
  const x = orte.map((o) => PLATZ[o].x), z = orte.map((o) => PLATZ[o].z), x0 = Math.min(...x), x1 = Math.max(...x), z0 = Math.min(...z), z1 = Math.max(...z);
  const weit = Math.min(300, Math.max(168, (x1 - x0 + 44) / 0.58, (z1 - z0 + 46) / 0.4));
  return { x: (x0 + x1) / 2 + weit * 0.058, y: 0, z: (z0 + z1) / 2 + weit * 0.082, weit, neig: 49, dreh: 0 };
}
const GLEISBLICK = { x: 71, y: 1.5, z: -28, weit: 46, neig: 19, dreh: -30 };
const VORRAUM = [
  { x: 14, y: 8, z: -4, weit: 150, neig: 15, dreh: -22 }, { x: -6, y: 7, z: 18, weit: 96, neig: 13, dreh: 24 }, { x: 66, y: 7, z: -26, weit: 92, neig: 13, dreh: -34 },
  { x: -44, y: 8, z: -22, weit: 104, neig: 13, dreh: 38 }, { x: 16, y: 5, z: 46, weit: 128, neig: 17, dreh: 12 }, { x: 58, y: 9, z: 16, weit: 112, neig: 15, dreh: -48 },
];

/* ------------------------------------------------------------------
   Anmeldung
------------------------------------------------------------------ */
function adresse() {
  if (M.netz) return new URL('handy.html#' + M.netz.code, location.origin + location.pathname).href;   // Spiel übers Internet
  // Über einen echten Namen geöffnet (z. B. im Internet)? Dann gilt diese Adresse auch für die Handys.
  if (!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return location.origin + '/';
  const a = M.adressen || [], ip = a.some((x) => x.ip === adresswahl) ? adresswahl : a[0]?.ip;
  return ip ? `http://${ip}:${M.port}/` : location.origin + '/';
}
async function vorraum(_, t, erste) {
  body.className = 'vorspiel ohneSchilder'; banner(null); figuren.leeren(); figuren.goldZeigen({ bank: 6, mine: 3, bahnhof: 3 }); stadt.zug.gruppe.visible = false; stadt.faehrenort = 0; klang.grillen(false); klang.wind(true); klang.musik('lobby');
  buehne(`<div class="vorraum"><div class="links"><div class="titel">Rostwasser</div><p class="unter">Eine Stadt voller Gold. Ein Sheriff, eine Bande, ein Fremder.<br>Und niemand weiß, wem er trauen kann.</p><div class="tisch"><h2 id="tischtitel"></h2><div class="plaetze" id="plaetze"></div><div id="zurueckholen"></div></div></div><div class="rechts"><div id="steckbrief"></div><div id="einst"></div><div class="knoepfe"><button class="knopf leise" data-befehl="botDazu">${Z.computer} Computer dazu</button><button class="knopf start" data-befehl="start" id="start">Los geht’s!</button></div></div></div>`, 'breit');
  vorraumFuellen();
  stadt.tageszeit(17.9, erste ? 0 : 2);
  let i = 0; await fahre(VORRAUM[0], erste ? 0 : 2.5, t);
  for (;;) { await warte(13000, t); i = (i + 1) % VORRAUM.length; await fahre(VORRAUM[i], 6, t); }
}
function vorraumFuellen() {
  if (!$('steckbrief')) return;
  const n = M.leute.length; html($('steckbrief'), B.steckbrief(M, adresse()));
  $('plaetze').classList.toggle('viele', n > 6); html($('plaetze'), B.plaetze(M)); html($('einst'), B.einstellungen(M, einstellungenAuf));
  html($('zurueckholen'), M.abgebrochen ? `<p>${M.abgebrochen.von ? h(M.abgebrochen.von) + ' hat die Partie abgebrochen' : 'Die Partie wurde abgebrochen'}${M.abgebrochen.runde ? ` (Tag ${M.abgebrochen.runde})` : ''}.</p><button class="knopf leise" data-befehl="fortsetzen">War ein Versehen: weiterspielen</button>` : '');
  html($('tischtitel'), n ? `Am Tisch: ${n} Spieler${n < M.grenzen.min ? ` <small style="font:italic 1.3rem var(--schrift)">Es fehlen noch ${M.grenzen.min - n}. Zu fünft ist es am schönsten.</small>` : ''}` : 'Noch sitzt niemand am Tisch');
  $('start').disabled = n < M.grenzen.min;
}

/* ------------------------------------------------------------------
   Die Phasen
------------------------------------------------------------------ */
const heute = (s) => s.chronik[s.chronik.length - 1];
const ABLAUF = {
  async rollen(s, t, erste) {
    body.className = 'aus ohneSchilder'; klang.musik(null); klang.wind(false); buehne(B.rollen(s, name), 'breit'); if (!erste) klang.alarm();
    stadt.tageszeit(18.6, erste ? 0 : 2); await fahre({ x: 4, y: 6, z: 6, weit: 120, neig: 17, dreh: 10 }, erste ? 0 : 3, t);
  },
  async tag(s, t, erste) {
    body.className = ''; buehne(null); banner(null); klang.grillen(false); klang.musik(null); klang.wind(true);
    if (!erste) klang.glocke(1);
    stadt.tageszeit(s.runde % 2 ? 36 : 33.2, erste ? 0 : 2.6); await fahre(UEBERSICHT, erste ? 0 : 2.6, t);
  },
  async bewegung(s, t) {
    buehne(null); klang.papier(); await fahre(UEBERSICHT, 0.8, t); klang.hufe(3.2); stadt.tageszeit(16.6, 3.4); await mit(figuren.ziehen(heute(s).zuege, schnell ? 0.4 : 3.4), t); await warte(700, t);
  },
  async haft(s, t, erste) {
    stadt.tageszeit(17.7, erste ? 0 : 1.6); klang.alarm(); figuren.ringe(s.verhaftbar, 0xff4326);
    const p = finde(s.sheriff).ort; await fahre(fassen(p, ...s.verhaftbar.map((id) => finde(id).ort)), erste ? 0 : 1.8, t);
  },
  async verhaftung(s, t) {
    const a = heute(s).haft, p = finde(a.wen); figuren.ringe([]);
    await fahre(nah(a.ort), 1.6, t); klang.spannung(); banner({ zeichen: Z.haftbefehl, titel: `Haftbefehl gegen ${p.name}!`, text: 'Im Namen des Gesetzes!' }); setTimeout(() => t === lauf && klang.kaefig(), 480); await mit(figuren.kaefigFallen(a.wen), t); await warte(900, t);
    await tascheOeffnen(`${p.name}s Satteltasche`, a.gold, t, a.gold ? 'zurück in die Bank!' : 'Da war kein Gold drin.');
    if (a.gold) { zeige.gold.bank = s.gold.bank; goldSchilder(); figuren.goldAendern('bank', s.gold.bank); }
    buehne(null); banner({ zeichen: Z.gitter, titel: `${p.name} muss ins Gefängnis`, text: a.gold ? `${T.goldText(a.gold)} in der Tasche: ${p.name} hat gestohlen! Ob für die Bande oder für sich allein?` : `Leere Tasche. Unschuldig? Oder nur vorsichtig? Morgen ist ${p.name} wieder frei.`, art: a.gold ? 'gut' : '' });
    stadt.fahre(fassen(a.ort, 'sheriff'), 1.8); await mit(figuren.abfuehren(a.wen), t); klang.kaefig(); await warte(2600, t); banner(null);
  },
  async nacht(s, t, erste) {
    body.className = ''; buehne(null); banner(null); figuren.ringe([]); klang.wind(false); klang.grillen(true); klang.musik('nacht'); if (!erste) setTimeout(() => t === lauf && klang.eule(), 2600);
    if (!erste && !heute(s).haft && s.haftbefehle > 0) banner({ zeichen: Z.haftbefehl, titel: 'Heute kein Haftbefehl', text: `Niemand steht nah genug bei Sheriff ${h(name(s.sheriff))}.` });
    stadt.tageszeit(24, erste ? 0 : 3.4); await fahre(UEBERSICHT, erste ? 0 : 2.4, t); await warte(900, t); banner(null);
  },
  async daemmerung(s, t) {
    const r = heute(s); klang.musik(null); klang.hahn(); klang.grillen(false); figuren.freilassen(); await mit(stadt.tageszeit(30, schnell ? 0.3 : 2.8), t);
    if (!r.ereignisse.length) { const m = T.ruhigeNacht(r.nr, s); banner({ zeichen: Z.schlaf, titel: m.titel, text: m.text }); await warte(4200, t); }
    for (const e of r.ereignisse) {
      const m = T.meldung(e, r.nr, s, name), o = ORTE[e.ort], gut = !e.erfolg;
      await fahre(nah(e.ort), 1.7, t); banner({ zeichen: e.ertappt.length ? Z.stern : gut ? Z.laterne : e.art === 'raub' ? Z.maske : Z.wagen, titel: o.name + ': ' + (e.ertappt.length ? 'ertappt!' : e.erfolg ? (e.art === 'raub' ? T.goldText(e.menge) + ' gestohlen!' : T.goldText(e.menge) + ' weg!') : e.art === 'raub' ? 'Raub vereitelt!' : 'Schmuggel vereitelt!'), text: h(m.text), art: gut ? 'gut' : e.art === 'raub' ? 'schlecht' : 'wasser' });
      if (e.erfolg) { klang.alarm(); klang.muenzen(e.menge); if (e.art === 'raub') { zeige.gold[e.ort] -= e.menge; figuren.goldAendern(e.ort, zeige.gold[e.ort]); } else { zeige.draussen += e.menge; if (e.ort === 'faehre') stadt.faehrenort = 1; stadt.teilchen.funken(PLATZ[e.ort].x, 3, PLATZ[e.ort].z - 6, 34); } goldSchilder(e.ort); tafel(); }
      else { klang.glocke(1); if (e.ertappt.some((x) => x.gold)) { zeige.gold.bank += e.ertappt.reduce((n, x) => n + x.gold, 0); goldSchilder('bank'); } }
      await warte(2300, t);
      if (e.ertappt.length) { klang.stempel(); figuren.ringe(e.ertappt.map((x) => x.id), 0xff4326); stadt.fahre(fassen(e.ort, 'sheriff', ...e.ertappt.map((x) => r.orte[x.id])), 1.5); await warte(3600, t); figuren.ringe([]); for (const x of e.ertappt) await mit(figuren.abfuehren(x.id), t); }
      else { figuren.ringe(e.verdacht); banner({ zeichen: Z.auge, titel: o.name + ': Wer war in der Nähe?', text: `<span class="nahe">${e.verdacht.map((id) => B.kopf(finde(id))).join('')}</span>`, art: '' }); await fahre(fassen(e.ort, ...e.verdacht.map((id) => r.orte[id])), 1.5, t); await warte(3400, t); figuren.ringe([]); }
      banner(null);
    }
    stadt.faehrenort = 0; Object.assign(zeige, { gold: { ...s.gold }, draussen: s.draussen }); goldSchilder(); await fahre(UEBERSICHT, 1.6, t);
  },
  async morgen(s, t, erste) {
    body.className = ''; stadt.tageszeit(31, erste ? 0 : 1); if (erste) stadt.blick(UEBERSICHT); banner(null); klang.papier(); klang.wind(true);
    buehne(B.zeitung(s, heute(s), finde)); fotosEntwickeln();
  },
  async anzeigen(s, t) {
    const a = heute(s).anzeigen, stumm = s.spieler.filter((p) => p.id !== s.sheriff && !a.some((x) => x.von === p.id));
    buehne(`<div class="klagen papier ${a.length > 4 ? 'voll' : ''} erscheint"><h1>Anzeigen beim Sheriff</h1><div id="klagen"></div><p class="keine"></p></div>`); await warte(700, t);
    for (const x of a) { $('klagen').insertAdjacentHTML('beforeend', B.klage(x, finde, 0)); klang.stempel(); await warte(a.length > 4 ? 1700 : 2400, t); }
    if (stumm.length) document.querySelector('.klagen .keine').innerHTML = `Keine Anzeige von ${T.liste(stumm.map((p) => B.wer(p)))}.`; await warte(3400 + a.length * 300, t); buehne(null);
  },
  async ankunft(s, t) {   // erst der Tunnel, dann der Bahnsteig
    body.className = 'nurNamen'; buehne(null); banner(null); klang.wind(true); stadt.tageszeit(17.9, 2); klang.pfiff();
    await fahre({ x: 112, y: 4, z: -27, weit: 46, neig: 11, dreh: -62 }, 2.6, t); klang.dampflok(8.5); const da = stadt.zug.einfahren(schnell ? 1 : 9);
    await warte(2400, t); banner({ zeichen: Z.zug, titel: 'Der Zug kommt!', text: 'Die Marshals sind da. Die Bande hat es nicht geschafft!' }); stadt.fahre(GLEISBLICK, schnell ? 0.3 : 4); await mit(da, t); klang.glocke(2); await warte(1200, t);
  },
  async showdown(s, t) {
    body.className = 'nurNamen'; buehne(null); klang.wind(true); if (!stadt.zug.lauf) { stadt.zug.gruppe.visible = true; stadt.zug.ort(stadt.zug.halt); }
    banner({ zeichen: Z.stern, titel: `Sheriff ${name(s.sheriff)} durchsucht eine Person`, text: 'Irgendwo unter euch steckt der Fremde. Wird er gefunden?' }); stadt.tageszeit(17.9, 1); await fahre(GLEISBLICK, 1, t);
  },
  async durchsuchung(s, t) {
    const d = s.ergebnis.durchsucht, p = finde(d.id); banner(null); klang.spannung(); await fahre({ ...nah(p.ort), weit: 58 }, 1.8, t); figuren.ringe([d.id], 0xffd040); await warte(700, t);
    await tascheOeffnen(`${name(s.sheriff)} durchsucht ${p.name}`, d.gold, t, d.gold ? '' : 'Nichts. Gar nichts.'); await warte(1400, t); figuren.ringe([]); buehne(null);
  },
  async ende(s, t, erste) {
    body.className = 'aus ohneSchilder'; banner(null); klang.wind(false); const g = s.ergebnis.sieger;
    if (!erste) { buehne(null); await warte(300, t); klang.sieg(g); stadt.tageszeit(g === 'gesetz' ? 12 : 18.8, 2); const b = g === 'bande' ? { ...nah('canyon'), weit: 120, neig: 14 } : g === 'fremder' ? GLEISBLICK : { x: 6, y: 6, z: 4, weit: 120, neig: 18, dreh: 12 }; stadt.fahre(b, 3.4); if (g === 'fremder' && stadt.zug.gruppe.visible) setTimeout(() => { klang.pfiff(); stadt.zug.abfahren(12); }, 2500); await warte(1500, t); }
    else { stadt.blick({ x: 6, y: 6, z: 4, weit: 120, neig: 18, dreh: 12 }); stadt.tageszeit(18.6, 0); }
    buehne(B.schluss(s), 'breit'); klang.musik('lobby');
  },
};

async function tascheOeffnen(titel, n, t, danach) {
  buehne(B.beutel(titel, 'Was ist drin?')); klang.spannung(); await warte(2100, t);
  const b = document.querySelector('.beutel'); if (!b) return; b.classList.remove('bebt'); b.classList.add('offen');
  b.querySelector('.barren').innerHTML = Array.from({ length: n }, (_, i) => Z.gold.replace('<svg', `<svg style="animation-delay:${i * 0.16}s"`)).join(''); b.querySelector('p').innerHTML = `<b>${n ? T.goldText(n) + '!' : 'Leer!'}</b> ${danach}`;
  if (n) klang.muenzen(n * 2); else klang.leer(); await warte(2700, t);
}

/* ---------------- Große Tafel, Banner, Fotos ---------------- */
function buehne(t, klasse = '') { const b = $('buehne'); b.className = klasse; if (t) { b._t = t; b.innerHTML = t; } else { b._t = ''; b.innerHTML = ''; } }
function banner(o) { html($('banner'), o ? `<div class="band holz ${o.art || ''}"><div class="gross">${o.zeichen}</div><div><h2>${h(o.titel)}</h2><p>${o.text}</p></div></div>` : ''); }
const FOTOS = {};
function fotosEntwickeln() {
  for (const c of document.querySelectorAll('canvas[data-foto]')) { const o = c.dataset.foto; if (!FOTOS[o]) { const l = nah(o); FOTOS[o] = stadt.foto({ ...l, weit: l.weit * 0.86, neig: 17 }, 640, 300, 17.2); } c.getContext('2d').drawImage(FOTOS[o], 0, 0); }
}

/* ------------------------------------------------------------------
   Tafel rechts, Kopfzeile, Leute
------------------------------------------------------------------ */
function tafel() {
  if (!S) return;
  const p = T.phase(S, (id) => h(name(id))), st = T.STATION[S.phase], nr = S.runde;
  // Zug
  const orte = (d) => ((d - 0.5) / S.runden) * 88, rest = S.runden - nr + (S.phase === 'morgen' || S.phase === 'anzeigen' ? 0 : 1);
  html($('zugleiste'), `<div class="gleis">${Array.from({ length: S.runden }, (_, i) => `<div class="tag ${i + 1 < nr ? 'vorbei' : i + 1 === nr ? 'jetzt' : ''}" style="left:${orte(i + 1)}%">${i + 1}</div>`).join('')}</div><div class="text">${['ankunft', 'showdown', 'durchsuchung', 'ende'].includes(S.phase) ? 'Der Zug<br>ist da!' : nr === 0 ? 'Der Zug kommt<br>nach Tag ' + S.runden : rest <= 1 ? 'Der Zug kommt<br>nach dieser Nacht' : `Noch ${rest} Nächte,<br>dann kommt der Zug`}</div>`);
  $('zugleiste').classList.add('holz');
  // Was ist dran?
  html($('jetzt'), `<div class="oben"><div><h2>${p.titel}</h2>${p.unter ? `<div class="unter">${p.unter}</div>` : ''}</div><div id="uhr"></div></div><div id="zeitbalken"><i></i></div>${st ? `<div class="ablauf">${T.ABLAUF.map(([k, n]) => `<span class="${k === st ? 'an' : ''}">${n}</span>`).join('')}</div>` : ''}
    <button class="klappe" data-klappe="jetzt" aria-expanded="${!zu.jetzt}" style="margin-top:.55rem"><span class="was" style="font:1.15rem/1 var(--holzschrift);color:#ffdf9a">Was ist zu tun?</span><span class="pfeil">${Z.auf}</span></button><div class="inhalt"><ol>${p.schritte.map((x) => `<li>${x}</li>`).join('')}</ol>${p.danach ? `<div class="danach">Danach: <b>${p.danach}</b></div>` : ''}</div>`);
  $('jetzt').classList.toggle('zu', zu.jetzt);
  html($('stand'), `<div class="zeile"><span class="was">Beute der Bande</span><span class="zahl">${zeige.draussen} von ${S.ziel}</span></div><div class="beute">${Array.from({ length: S.ziel }, (_, i) => `<i class="${i < zeige.draussen ? 'voll' : ''}"></i>`).join('')}</div><div class="zeile"><span class="was">Haftbefehle</span><span class="befehle">${Array.from({ length: S.haftbefehleStart }, (_, i) => `<span class="${i < S.haftbefehle ? '' : 'weg'}">${Z.haftbefehl}</span>`).join('')}</span></div>`);
  // Letzte Nacht
  const r = [...S.chronik].reverse().find((x) => x.fertig), k = $('letzteNacht');
  k.hidden = !r || ['daemmerung', 'morgen', 'anzeigen'].includes(S.phase);
  if (r) {
    html(k, `<button class="klappe" data-klappe="letzteNacht" aria-expanded="${!zu.letzteNacht}">${Z.zeitung} Letzte Nacht<span class="pfeil">${Z.auf}</span></button><div class="inhalt">${r.ereignisse.length ? r.ereignisse.map((e) => { const kl = (r.anzeigen || []).filter((a) => a.ort === e.ort); return `<div class="tat"><div class="t ${e.erfolg ? 'schlecht' : 'gut'}">${e.art === 'raub' ? Z.maske : Z.wagen} ${ORTE[e.ort].name}: ${e.ertappt.length ? 'ertappt' : e.erfolg ? T.goldText(e.menge) + (e.art === 'raub' ? ' gestohlen' : ' hinaus') : 'vereitelt'}</div><div class="nah">${e.ertappt.length ? e.ertappt.map((x) => B.wer(finde(x.id))).join(' ') + ' auf frischer Tat' : (e.art === 'raub' && e.menge > 1 ? 'Mindestens zwei Diebe. ' : '') + 'In der Nähe: ' + e.verdacht.map((id) => B.wer(finde(id))).join(' ')}</div>${kl.map((a) => `<div class="klage">${Z.finger}${B.wer(finde(a.von))} zeigt ${B.wer(finde(a.wen))} an <small>(${a.dort ? 'war dort' : 'war nicht dort'})</small></div>`).join('')}</div>`; }).join('') : '<div class="tat">Nichts ist passiert.</div>'}</div>`);
    k.classList.toggle('zu', zu.letzteNacht);
  }
  leute(); uhr();
}
function leute() {
  const f = $('leute'); f.classList.toggle('viele', S.spieler.length > 6);
  html(f, S.spieler.map((p) => {
    const m = M.leute.find((x) => x.id === p.id) || {}, dieb = [...p.marken].reverse().find((x) => x.art !== 'leer'), leer = [...p.marken].reverse().find((x) => x.art === 'leer');
    const text = p.haft ? 'im Gefängnis' : !m.da ? (S.spieler.length > 6 ? 'getrennt' : 'Handy getrennt') : p.id === S.sheriff ? 'Sheriff' : dieb ? `Tag ${dieb.runde}: ${dieb.art === 'gold' ? 'Gold in der Tasche' : 'ertappt'}` : leer ? `Tag ${leer.runde}: leere Tasche` : m.ersatz ? 'Computer spielt weiter' : ORTE[p.ort].name;
    const status = !m.da ? Z.wlan : p.haft && S.phase === 'nacht' ? Z.gitter : p.dran ? (p.fertig ? Z.haken : Z.uhr) : '';
    return `<div class="kopfkarte ${m.da ? '' : 'weg'}" style="--f:${FIGUREN[p.figur].farbe}"><div class="bild">${portraet(p.figur, { stern: p.id === S.sheriff ? 'sheriff' : null })}</div><div class="wer"><b>${h(p.name)}</b><small>${text}</small></div><div class="status ${p.dran && !p.fertig ? 'denkt' : ''}">${status}</div></div>`;
  }).join(''));
}
let letzteSekunde = null;
function uhr() {
  const u = $('uhr'); if (!u || !M) return;
  const r = restzeit(M.uhr, v.jetzt()), b = document.querySelector('#zeitbalken i'), ganz = M.uhr.gesamt / 1000;
  html(u, M.pause ? 'Pause' : r === null ? '' : uhrText(r) + (M.uhr.nachspiel ? '<small>letzte Chance!</small>' : ''));
  u.classList.toggle('eilig', r !== null && !M.pause && (r <= 10 || M.uhr.nachspiel));
  if (b) { b.parentElement.style.visibility = r === null ? 'hidden' : ''; if (r !== null) { b.style.transform = `scaleX(${Math.min(1, r / ganz)})`; b.style.background = r <= 10 || M.uhr.nachspiel ? '#ff7a4a' : ''; } }
  if (r !== null && r !== letzteSekunde && !M.pause && r > 0 && r <= 10) klang.tick(); letzteSekunde = r;
}
setInterval(uhr, 250);

/* ---------------- Schilder und Namen auf der Karte ---------------- */
const marken = [];
function schilderBauen() {
  for (const [id, o] of Object.entries(ORTE)) {
    const el = document.createElement('div'); el.className = 'ort ' + o.art; el.innerHTML = o.art === 'lager' ? `${o.name} <b>${Z.gold}<span></span></b>` : o.name; $('marken').append(el);
    const versatz = { faehre: [9.2, 0.4], canyon: [-1.5, 0] }[id];
    marken.push({ el, id, x: PLATZ[id].x + (versatz ? versatz[0] * 1.5 : 0), y: 0, z: PLATZ[id].z + (versatz ? versatz[1] : PLATZ[id].r + 0.8), oben: !!versatz && id === 'faehre' });
  }
  stadt.takte.push(schilderRuecken);
}
const punkt = {};
function schilderRuecken() {
  if (body.classList.contains('ohneSchilder')) return;
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  for (const m of marken) { stadt.aufBild(m.x, m.y, m.z, punkt); m.el.style.transform = `translate(${punkt.x.toFixed(1)}px, ${punkt.y.toFixed(1)}px) translate(${m.oben ? '0, -50%' : '-50%, 20%'})`; }
  const reihen = {}, neu = ++schildTakt % 20 === 0;
  for (const f of figuren.alle.values()) {
    if (!f.tag) { f.tag = document.createElement('div'); f.tag.className = 'name'; f.tag.style.setProperty('--f', FIGUREN[f.figur].farbe); f.tag.innerHTML = `${S && f.id === S.sheriff ? Z.stern : ''}${h(name(f.id))}`; $('marken').append(f.tag); f.hoch = f.hinten ? 1 : 0; f.st = 0; f.breit = f.tag.offsetWidth; }
    if (neu) f.breit = f.tag.offsetWidth;
    f.hoch += ((f.hinten ? 1 : 0) - f.hoch) * 0.2; const p = f.gruppe.position, y = f.koerper.position.y;
    stadt.aufBild(p.x, y + (figuren.hoehe() + 0.4) * f.hoch, p.z + 2.6 * (1 - f.hoch), punkt); f.px = punkt.x; f.py = punkt.y;
    if (!f.lauf) (reihen[f.ort + f.hinten] = reihen[f.ort + f.hinten] || []).push(f); else f.stufe = 0;
  }
  // Überlappende Namen weichen in die nächste Zeile aus (hintere nach oben, vordere nach unten)
  for (const r of Object.values(reihen)) { const ende = []; for (const f of r.sort((x, y) => x.px - y.px)) { let s = 0; while (ende[s] > f.px - f.breit / 2 + 9) s++; ende[s] = f.px + f.breit / 2 + 3; f.stufe = s; } }
  for (const f of figuren.alle.values()) { f.st += (f.stufe - f.st) * 0.2; f.tag.style.transform = `translate(${f.px.toFixed(1)}px, ${(f.py + (0.75 - 1.5 * f.hoch + f.st * 1.6 * (1 - 2 * f.hoch)) * rem).toFixed(1)}px) translate(-50%, -50%)`; }
}
let schildTakt = 0;
function namenWeg() { for (const el of document.querySelectorAll('#marken .name')) el.remove(); }
function goldSchilder(blinkt) { for (const m of marken) { const b = m.el.querySelector('b span'); if (b) { b.textContent = zeige.gold[m.id] ?? ''; if (blinkt === m.id) { m.el.classList.remove('blinkt'); void m.el.offsetWidth; m.el.classList.add('blinkt'); } } } }

/* ------------------------------------------------------------------
   Neuer Stand vom Server
------------------------------------------------------------------ */
// Wo standen die Figuren, bevor die Szene beginnt?
function stellung(s) {
  const r = heute(s);
  return Object.fromEntries(s.spieler.map((p) => [p.id, s.phase === 'bewegung' ? r.zuege[p.id].von : s.phase === 'verhaftung' && r.haft.wen === p.id ? r.haft.ort : s.phase === 'daemmerung' ? r.orte[p.id] : p.ort]));
}
function anzeigeVorher(s) {
  const g = { ...s.gold }, r = heute(s); let d = s.draussen;
  if (s.phase === 'daemmerung') for (const e of r.ereignisse) { if (e.erfolg && e.art === 'raub') g[e.ort] += e.menge; if (e.erfolg && e.art === 'schmuggel') d -= e.menge; for (const x of e.ertappt) g.bank -= x.gold; }
  if (s.phase === 'verhaftung') g.bank -= r.haft.gold;
  Object.assign(zeige, { gold: g, draussen: d });
}
let spielKennung = '';
function neuerStand(m) {
  const alt = M, altS = S, neuLeute = alt ? m.leute.filter((x) => !alt.leute.some((y) => y.id === x.id)) : [];
  M = m; S = m.spiel;
  if (!bereit) return;
  if (!S) {
    if (neuLeute.length) klang.beitritt();
    if (altS || !alt || !$('steckbrief')) { namenWeg(); spielKennung = ''; phaseBeginnt(!alt); } else vorraumFuellen();
  } else {
    const kennung = S.spieler.map((p) => p.id + p.figur).join(), neu = kennung !== spielKennung || (altS && S.nr < altS.nr), wechsel = neu || !altS || altS.nr !== S.nr;
    if (neu) { spielKennung = kennung; namenWeg(); const l = stellung(S); figuren.setzen(S.spieler.map((p) => ({ id: p.id, figur: p.figur, ort: l[p.id] })), S.sheriff); stadt.zug.gruppe.visible = false; }
    if (wechsel) {
      figuren.versetzen(stellung(S)); anzeigeVorher(S); goldSchilder(); figuren.goldZeigen(zeige.gold);
      const drin = S.spieler.find((p) => p.haft); if (S.phase !== 'verhaftung' && S.phase !== 'daemmerung') figuren.kaefigUeber(drin?.id); else if (S.phase === 'daemmerung') figuren.kaefigUeber(heute(S).gefangen[0]);
      phaseBeginnt(neu || !altS);
    } else if (altS) for (const p of S.spieler) if (p.fertig && !altS.spieler.find((q) => q.id === p.id)?.fertig) { klang.haken(); break; }
    tafel();
  }
  regeln(); fenster(); werkzeug(); abbruchKnopf();
}
// Die Partie lässt sich jederzeit abbrechen: Der Knopf liegt über allem, auch über Pause, Regeln und Rollenkarten
function abbruchKnopf() {
  const an = !!S && S.phase !== 'ende' && !M.wiederhergestellt && menueAuf !== 'abbruch';
  body.classList.toggle('partie', !!S && S.phase !== 'ende'); $('abbruch').hidden = !an;
}

/* ---------------- Spielregeln und kleine Fenster ---------------- */
const regelbuehne = document.createElement('div'); regelbuehne.id = 'regeln'; regelbuehne.style.cssText = 'position:fixed;inset:0;display:grid;place-items:center;pointer-events:none'; $('fenster').before(regelbuehne);
function regeln() {
  const v = S ? { ...S, haftbefehle: S.haftbefehleStart } : { ...M.vorschau, fremderBraucht: 3 };
  regelbuehne.style.padding = S && !['rollen', 'ende'].includes(S.phase) ? '5.6rem 26.4rem 5.8rem 1.2rem' : '2rem'; regelbuehne.style.background = M.regelnOffen ? '#0a060399' : '';
  if (!M.regelnOffen) { html(regelbuehne, ''); return; }
  if (!regelbuehne._t) regelnAuf = new Set(['worum', 'rollen', S && { tag: 'tag', bewegung: 'tag', haft: 'haft', verhaftung: 'haft', nacht: 'nacht', showdown: 'ende' }[S.phase] || (S ? 'morgen' : 'tag')]);   // aufgeklappt ist, was gerade dran ist
  if (html(regelbuehne, B.regelbuch(v, regelnAuf))) { regelbuehne.firstElementChild.style.pointerEvents = 'auto'; klang.papier(); }
}
function fenster() {
  const f = $('fenster'); let t = '', dunkel = true;
  if (M.wiederhergestellt) t = `<div class="dialog holz"><h1>Weiterspielen?</h1><p>Hier läuft noch eine Partie (Tag ${S.runde} von ${S.runden}) mit ${T.liste(S.spieler.map((p) => h(p.name)))}.<br>Die Handys verbinden sich von selbst wieder.</p><div class="knoepfe"><button class="knopf" data-befehl="weiterspielen">Weiterspielen</button><button class="knopf leise" data-befehl="abbrechen">Neue Partie, gleiche Leute</button><button class="knopf leise" data-befehl="allesNeu">Alles auf Anfang</button></div></div>`;
  else if (menueAuf) {
    const weg = S ? M.leute.filter((p) => !p.da) : [], fehlen = S ? S.spieler.filter((p) => p.dran && !p.fertig) : [];
    t = menueAuf === 'weiter' && fehlen.length ? `<div class="dialog holz"><h1>Ohne die anderen weiter?</h1><p>${T.liste(fehlen.map((p) => h(p.name)))} ${fehlen.length === 1 ? 'hat' : 'haben'} noch nicht gewählt.<br>Wer nichts wählt, tut nichts.</p><div class="knoepfe"><button class="knopf" data-befehl="weiter" data-zu>Ja, weiter</button><button class="knopf leise" data-zu>Noch warten</button></div></div>`
      : menueAuf === 'abbruch' ? '<div class="dialog holz"><h1>Partie abbrechen?</h1><p>Alle kommen zurück an den Tisch. Dort könnt ihr neu starten<br>oder die Partie doch noch fortsetzen.</p><div class="knoepfe"><button class="knopf" data-befehl="abbrechen" data-zu>Ja, abbrechen</button><button class="knopf leise" data-zu>Weiterspielen</button></div></div>'
        : menueAuf === 'neu' ? '<div class="dialog holz"><h1>Alles auf Anfang?</h1><p>Die laufende Partie geht verloren, und alle melden sich neu an.</p><div class="knoepfe"><button class="knopf" data-befehl="allesNeu" data-zu>Ja, alles neu</button><button class="knopf leise" data-zu>Lieber nicht</button></div></div>'
        : `<div class="dialog holz" style="min-width:42rem"><h1>Spielleitung</h1><p>Bedenkzeit</p><div style="margin:-.8rem 0 1.4rem;font-size:1.2rem">${B.einstellungen(M, true).match(/<div class="wahlreihe">.*?<\/div>/s)[0]}</div>${weg.map((p) => `<p style="margin-bottom:.6rem">${h(p.name)} ist nicht verbunden. <button class="knopf leise" style="font-size:1.15rem" data-befehl="computerUebernimmt" data-id="${p.id}">Computer spielt weiter</button></p>`).join('')}<div class="knoepfe"><button class="knopf leise" data-menue="neu">Alles auf Anfang</button><button class="knopf" data-zu>Schließen</button></div></div>`;
  } else if (M.pause) t = `<div class="dialog holz"><h1>Pause</h1><p>Der Saloon hat Limonade.</p><div class="knoepfe"><button class="knopf" data-befehl="pause">Weiter geht’s</button></div></div>`;
  else if (!qrZu && S) t = `<div class="dialog holz"><h1>Handy verloren?</h1><p>Code scannen und auf den <b>eigenen Namen</b> tippen.<br>Schon geht es auf dem neuen Handy weiter.</p><div class="qrklein">${B.qr(adresse())}</div><p>${B.kurz(adresse())}${M.netz ? `, Tischcode <b>${M.netz.code}</b>` : ''}</p><button class="knopf" data-qr>Schließen (Q)</button></div>`;
  html(f, t); f.className = t && dunkel ? 'dunkel' : '';
}
function werkzeug() {
  // Browser erlauben Ton erst nach einem Klick
  let tipp = $('tipp'); if (klang.wach || !klang.an || (S && performance.now() > 25000)) tipp?.remove(); else if (!tipp) { tipp = document.createElement('div'); tipp.id = 'tipp'; tipp.innerHTML = `${Z.ton} Einmal klicken schaltet den <b>Ton</b> ein. Taste <b>F</b>: Vollbild`; body.append(tipp); }
  html($('werkzeug'), `<button class="lang ${M.regelnOffen ? 'an' : ''}" data-befehl="regeln" title="Taste R">${Z.buch} Spielregeln</button><button data-qr title="QR-Code (Q)" aria-label="QR-Code">${Z.qr}</button><button data-befehl="pause" class="${M.pause ? 'an' : ''}" title="Pause (P)" aria-label="Pause">${M.pause ? Z.los : Z.pause}</button><button data-weiter title="Weiter (Enter)" aria-label="Weiter">${Z.weiter}</button><button data-ton title="Ton (M)" aria-label="Ton">${klang.an && klang.wach ? Z.ton : Z.stumm}</button><button data-voll title="Vollbild (F)" aria-label="Vollbild">${Z.voll}</button><button data-menue="auf" title="Mehr" aria-label="Mehr">${Z.menue}</button>`);
}
function weiterKnopf() { if (!S || S.phase === 'ende' || ueberspringen()) return; if (S.spieler.some((p) => p.dran && !p.fertig)) { menueAuf = 'weiter'; fenster(); } else befehl('weiter'); }
const vollbild = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); };
const ton = () => { if (!klang.wach) { klang.wecken(); klang.schalten(true); } else klang.schalten(!klang.an); setTimeout(() => M && werkzeug(), 150); };

document.addEventListener('click', (e) => {
  klang.wecken(); setTimeout(() => $('tipp')?.remove(), 60); setTimeout(() => M && werkzeug(), 200);
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.klappe) { zu[d.klappe] = !zu[d.klappe]; const k = $(d.klappe); k.classList.toggle('zu', zu[d.klappe]); b.setAttribute('aria-expanded', !zu[d.klappe]); }
  if (d.befehl === 'option') befehl('option', { name: d.name, wert: JSON.parse(d.wert) }); else if (d.befehl) befehl(d.befehl, d.id ? { id: d.id } : {});
  if ('zu' in d) menueAuf = false; if (d.menue) menueAuf = d.menue; if ('qr' in d) qrZu = !qrZu;
  if ('weiter' in d) weiterKnopf(); if ('ton' in d) ton(); if ('voll' in d) vollbild();
  if (d.regeln === 'alle') { const l = [...document.querySelectorAll('.regelbuch details')], auf = l.some((x) => !x.open); for (const x of l) x.open = auf; }
  if (M && ('zu' in d || d.menue || 'qr' in d)) { fenster(); abbruchKnopf(); }
});
document.addEventListener('change', (e) => { if (e.target.id === 'adresswahl') { adresswahl = e.target.value; vorraumFuellen(); } if (e.target.dataset.option === 'sheriff') befehl('option', { name: 'sheriff', wert: e.target.value || null }); });
document.addEventListener('toggle', (e) => { if (e.target.classList?.contains('einstellungen')) einstellungenAuf = e.target.open; const r = e.target.dataset?.r; if (r) { if (e.target.open) regelnAuf.add(r); else regelnAuf.delete(r); } }, true);
document.addEventListener('keydown', (e) => {
  if (e.target.matches?.('select, input') || e.ctrlKey || e.altKey || e.metaKey || !M) return; klang.wecken();
  const k = e.key.toLowerCase();
  if (k === 'r') befehl('regeln'); else if (k === 'q' && S) { qrZu = !qrZu; fenster(); } else if (k === 'p' && S) befehl('pause'); else if (k === 'a' && !$('abbruch').hidden) { menueAuf = 'abbruch'; fenster(); abbruchKnopf(); } else if (k === 'm') ton(); else if (k === 'f') vollbild();
  else if (k === 'escape') { menueAuf = false; qrZu = true; if (M.regelnOffen) befehl('regeln', { offen: false }); fenster(); abbruchKnopf(); }
  else if (k === 'enter' || k === 'arrowright') { if (e.target.closest?.('button') && k === 'enter') return; e.preventDefault(); if (S) weiterKnopf(); else if (M.leute.length >= M.grenzen.min) befehl('start'); }
});

let hinweisUhr; function hinweis(t, ms = 4000) { const n = $('hinweis'); n.textContent = t; n.classList.add('da'); clearTimeout(hinweisUhr); if (ms) hinweisUhr = setTimeout(() => n.classList.remove('da'), ms); }

/* ------------------------------------------------------------------
   Los geht's
------------------------------------------------------------------ */
// Ohne Spielserver (Internetseite) führt dieser Browser selbst den Tisch
const netz = NETZ ? await (await import('./gastgeber.js?v=2f1eda70fa')).eroeffnen() : null;
const v = new Verbindung(() => ({ t: 'leinwand' }), (m) => { if (m.t === 'stand') neuerStand(m); else if (m.t === 'fehler') hinweis(m.text); }, (da) => { if (da) $('hinweis').classList.remove('da'); else hinweis('Verbindung zum Spielserver verloren. Läuft das Fenster noch?', 0); }, netz?.oeffnen);
// Der Bildschirm der Leinwand soll beim Reden nicht ausgehen
let wach = null;
async function wachBleiben() { if (wach || document.hidden || !navigator.wakeLock) return; try { wach = await navigator.wakeLock.request('screen'); wach.addEventListener('release', () => { wach = null; }); } catch (e) {} }
wachBleiben(); document.addEventListener('visibilitychange', wachBleiben); document.addEventListener('click', wachBleiben);
window.ROSTWASSER = { get stadt() { return stadt; }, get figuren() { return figuren; }, klang, get stand() { return M; }, UEBERSICHT, NAH, nah, fassen };   // zum Nachsehen in der Konsole

async function start() {
  const balken = document.querySelector('#laden i'), text = document.querySelector('#laden p');
  try {
    await Promise.all([document.fonts.load('20px Rostwasser'), document.fonts.load('20px "Rostwasser Zier"')]);
    stadt = new Stadt($('stadt'));
    await stadt.bauen((a, t) => { balken.style.width = a * 100 + '%'; text.textContent = t; });
    belebe(stadt); figuren = new Figuren(stadt);
  } catch (e) {
    console.error(e); text.innerHTML = 'Die 3D-Stadt lässt sich hier nicht zeichnen.<br>Bitte Chrome oder Edge benutzen und in den Browser-Einstellungen die Grafikbeschleunigung einschalten.'; return;
  }
  const passen = () => stadt.groesse(innerWidth, innerHeight); passen(); addEventListener('resize', passen);
  schilderBauen(); stadt.blick(VORRAUM[0]);
  let alt = performance.now(), rest = 0;
  const lauf = (jetzt) => {
    requestAnimationFrame(lauf); const dt = (jetzt - alt) / 1000; alt = jetzt; rest += dt;
    // In Ruhe reichen 30 Bilder pro Sekunde, das schont den Laptop
    if (rest < 0.03 && !stadt.fahrt && !stadt.lichtfahrt) return; stadt.bild(rest); rest = 0;
  };
  requestAnimationFrame(lauf);
  bereit = true; body.classList.remove('laedt'); balken.style.width = '100%';
  if (M) { const m = M; M = null; S = null; neuerStand(m); }
  setTimeout(() => $('laden').classList.add('fertig'), 250); setTimeout(() => $('laden').remove(), 2000);
}
start();
