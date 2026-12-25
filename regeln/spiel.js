// Die Spielregeln von Rostwasser – ohne Netzwerk, ohne Uhr, ohne Bildschirm.
// Eine Partie ist ein einfaches Objekt (lässt sich als JSON speichern). Von außen gibt es nur:
//
//   neuePartie(…)          Partie anlegen, Rollen verteilen
//   wartetAuf(p)           Wer muss in dieser Phase noch etwas tippen?
//   eingabe(p, id, d)      Wahl eines Spielers prüfen und merken
//   weiter(p)              Phase auswerten und in die nächste wechseln
//   oeffentlich(p)         was alle sehen dürfen (Leinwand)
//   privat(p, id)          was nur dieser Spieler sehen darf (Handy)
//
// Ablauf (phase):
//   rollen → [ tag → bewegung → haft → (verhaftung) → nacht → daemmerung → morgen → (anzeigen) ] × Runden
//          → ankunft → showdown → durchsuchung → ende
// bewegung, verhaftung, daemmerung, anzeigen, ankunft und durchsuchung sind Szenen: da tippt niemand,
// die Leinwand zeigt etwas, danach geht es mit weiter() von selbst weiter.
import { ORTE, LAGER, FLUCHT, START, GEFAENGNIS, REICHWEITE, inReichweite } from '../gemeinsam/karte.js?v=47b709c2ad';

export const SZENEN = ['bewegung', 'verhaftung', 'daemmerung', 'anzeigen', 'ankunft', 'durchsuchung'];
export const MIN_SPIELER = 4, MAX_SPIELER = 8;
export const TASCHE = 3;            // mehr Gold passt nicht in eine Satteltasche
export const FREMDER_BRAUCHT = 3;   // so viel Gold braucht der Fremde am Ende

// Wer spielt mit? (die Reihenfolge ist egal, sie wird gemischt)
export const BESETZUNG = {
  4: ['sheriff', 'ganove', 'ganove', 'fremder'],
  5: ['sheriff', 'hilfssheriff', 'ganove', 'ganove', 'fremder'],
  6: ['sheriff', 'hilfssheriff', 'ganove', 'ganove', 'ganove', 'fremder'],
  7: ['sheriff', 'hilfssheriff', 'hilfssheriff', 'ganove', 'ganove', 'ganove', 'fremder'],
  8: ['sheriff', 'hilfssheriff', 'hilfssheriff', 'ganove', 'ganove', 'ganove', 'ganove', 'fremder'],
};

// Startwerte je Spielerzahl, ausgezählt mit tests/simulation.js (Computer-Mitspieler)
//   ziel         so viel Gold muss die Bande aus der Stadt schaffen
//   haftbefehle  so oft darf der Sheriff verhaften
//   gold         Vorrat in Bank, Minenkontor und Bahnhof
export const VORGABEN = {
  4: { ziel: 7, haftbefehle: 3, gold: { bank: 6, mine: 3, bahnhof: 3 } },
  5: { ziel: 6, haftbefehle: 3, gold: { bank: 6, mine: 3, bahnhof: 3 } },
  6: { ziel: 10, haftbefehle: 4, gold: { bank: 6, mine: 5, bahnhof: 5 } },
  7: { ziel: 10, haftbefehle: 4, gold: { bank: 6, mine: 5, bahnhof: 5 } },
  8: { ziel: 12, haftbefehle: 5, gold: { bank: 8, mine: 6, bahnhof: 6 } },
};
export const LAENGEN = { kurz: { runden: 6, ziel: -1 }, normal: { runden: 8, ziel: 0 } };

export const istGesetz = (rolle) => rolle === 'sheriff' || rolle === 'hilfssheriff';

function mischen(liste, zufall) {
  const a = liste.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(zufall() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// leute: [{ id, name, figur, bot }]
// optionen: { laenge: 'kurz'|'normal', schwierig: -1|0|1 (Goldziel der Bande), sheriff: id|null, vorgabe: {…} }
export function neuePartie(leute, optionen = {}, zufall = Math.random) {
  const n = leute.length;
  if (n < MIN_SPIELER || n > MAX_SPIELER) throw new Error('Rostwasser geht mit ' + MIN_SPIELER + ' bis ' + MAX_SPIELER + ' Spielern');
  const v = { ...VORGABEN[n], ...(optionen.vorgabe || {}) };
  const l = LAENGEN[optionen.laenge] || LAENGEN.normal;

  let rollen = mischen(BESETZUNG[n], zufall);
  const wunsch = leute.findIndex((s) => s.id === optionen.sheriff);
  if (wunsch >= 0) {
    const jetzt = rollen.indexOf('sheriff');
    [rollen[wunsch], rollen[jetzt]] = [rollen[jetzt], rollen[wunsch]];
  }
  return {
    fassung: 1,
    phase: 'rollen',
    nr: 1,                       // zählt bei jedem Phasenwechsel hoch (alte Eingaben erkennen)
    runde: 0,
    runden: l.runden,
    ziel: Math.max(2, v.ziel + l.ziel + (optionen.schwierig || 0)),
    fremderBraucht: FREMDER_BRAUCHT,
    haftbefehle: v.haftbefehle,
    haftbefehleStart: v.haftbefehle,
    gold: { ...v.gold },
    goldStart: { ...v.gold },
    draussen: 0,
    spieler: leute.map((s, i) => ({
      id: s.id, name: s.name, figur: s.figur, rolle: rollen[i],
      ort: rollen[i] === 'sheriff' ? GEFAENGNIS : START,
      tasche: 0,
      haft: false,               // sitzt heute Nacht im Gefängnis
      schutz: false,             // heute Morgen erst freigekommen: kann heute nicht verhaftet werden
      marken: [],                // was alle über ihn wissen: { runde, art: 'gold'|'leer'|'raub'|'schmuggel' }
    })),
    eingaben: {},                // id → Wahl in der laufenden Phase
    chronik: [],                 // je Runde ein Eintrag, siehe rundeBeginnen()
    ergebnis: null,
    wuerfel: Math.floor(zufall() * 1e6),   // öffentlich, sorgt nur für Abwechslung in der Zeitung
  };
}

export const spielerVon = (p, id) => p.spieler.find((s) => s.id === id);
export const sheriffVon = (p) => p.spieler.find((s) => s.rolle === 'sheriff');
const heute = (p) => p.chronik[p.chronik.length - 1];

function wechsel(p, phase) { p.phase = phase; p.nr++; p.eingaben = {}; }

function rundeBeginnen(p) {
  p.runde++;
  p.chronik.push({
    nr: p.runde,
    zuege: {},          // id → { von, nach }
    haft: null,         // { von, wen, gold, ort } oder { von, wen: null }, null: ging nicht
    orte: {},           // wer stand in der Nacht wo (id → Ort)
    gefangen: [],       // wer saß in der Nacht im Gefängnis
    taten: {},          // geheim: id → { art, ziel, menge, folge }
    ereignisse: [],     // öffentlich: { ort, art, erfolg, menge, verdacht: [ids], ertappt: [{ id, gold }] }
    briefe: {},         // geheim: id → [{ art, … }]
    anzeigen: null,     // öffentlich nach dem Aufdecken: [{ von, wen, ort, art, dort }]
    draussen: 0,        // Gold außerhalb der Stadt nach dieser Nacht
  });
  wechsel(p, 'tag');
}

/* ------------------------------------------------------------------
   Wer darf was?
------------------------------------------------------------------ */
// Wen könnte der Sheriff jetzt verhaften?
export function verhaftbar(p) {
  const sh = sheriffVon(p);
  return p.spieler.filter((s) => s !== sh && !s.haft && !s.schutz && inReichweite(sh.ort, s.ort)).map((s) => s.id);
}

// Taten der letzten Nacht, die id anzeigen kann: [{ ort, art, erfolg, wen: [ids] }]
export function anzeigbar(p, id) {
  if (!heute(p)) return [];
  return heute(p).ereignisse
    .filter((e) => !e.ertappt.length)
    .map((e) => ({ ort: e.ort, art: e.art, erfolg: e.erfolg, wen: e.verdacht.filter((v) => v !== id) }))
    .filter((e) => e.wen.length);
}

// Was kann id heute Nacht tun? Gesperrtes bleibt sichtbar, mit Grund – so sehen alle Handys gleich aus.
export function nachtWahl(p, id) {
  const s = spielerVon(p, id), nah = REICHWEITE[s.ort];
  const lager = nah.filter((o) => LAGER.includes(o)), flucht = nah.filter((o) => FLUCHT.includes(o));
  const wahl = { raub: { ziele: [], grund: '' }, schmuggel: { ziele: [], grund: '' }, wache: { ziele: [], grund: '' }, schlaf: { ziele: [], grund: '' } };

  if (istGesetz(s.rolle)) wahl.raub.grund = 'Der Stern verbietet es dir.';
  else if (!lager.length) wahl.raub.grund = 'Kein Goldlager in Reichweite.';
  else if (s.tasche >= TASCHE) wahl.raub.grund = 'Deine Satteltasche ist voll.';
  else if (!lager.some((o) => p.gold[o] > 0)) wahl.raub.grund = 'Hier ist kein Gold mehr.';
  else wahl.raub.ziele = lager.filter((o) => p.gold[o] > 0);

  if (istGesetz(s.rolle)) wahl.schmuggel.grund = 'Der Stern verbietet es dir.';
  else if (s.rolle === 'fremder') wahl.schmuggel.grund = 'Das hilft nur der Bande. Du behältst dein Gold.';
  else if (!flucht.length) wahl.schmuggel.grund = 'Kein Fluchtweg in Reichweite.';
  else if (!s.tasche) wahl.schmuggel.grund = 'Du hast kein Gold dabei.';
  else wahl.schmuggel.ziele = flucht;

  if (ORTE[s.ort].art === 'ort') wahl.wache.grund = 'Hier gibt es nichts zu bewachen.';
  else wahl.wache.ziele = [s.ort];
  return wahl;
}

export function mussTippen(p, s) {
  switch (p.phase) {
    case 'rollen': case 'tag': case 'morgen': return true;
    case 'haft': case 'showdown': return s.rolle === 'sheriff';
    case 'nacht': return !s.haft;
    default: return false;
  }
}
export const wartetAuf = (p) => p.spieler.filter((s) => mussTippen(p, s) && !p.eingaben[s.id]).map((s) => s.id);
export const istSzene = (p) => SZENEN.includes(p.phase);

/* ------------------------------------------------------------------
   Eingaben
------------------------------------------------------------------ */
// Gibt '' zurück, wenn die Wahl gilt, sonst den Grund.
export function eingabe(p, id, d) {
  const s = spielerVon(p, id);
  if (!s || !d || typeof d !== 'object') return 'Unbekannte Eingabe.';
  if (!mussTippen(p, s)) return 'Du bist gerade nicht dran.';
  switch (p.phase) {
    case 'rollen':
      p.eingaben[id] = { gesehen: true };
      return '';
    case 'tag':
      if (typeof d.ort !== 'string' || !ORTE[d.ort] || !inReichweite(s.ort, d.ort)) return 'Dieser Ort ist zu weit weg.';
      p.eingaben[id] = { ort: d.ort };
      return '';
    case 'haft':
      if (d.wen !== null && !verhaftbar(p).includes(d.wen)) return 'Diese Person kannst du heute nicht verhaften.';
      p.eingaben[id] = { wen: d.wen };
      return '';
    case 'nacht': {
      const wahl = typeof d.art === 'string' && Object.hasOwn(nachtWahl(p, id), d.art) ? nachtWahl(p, id)[d.art] : null;
      if (!wahl) return 'Unbekannte Aktion.';
      if (d.art === 'schlaf') { p.eingaben[id] = { art: 'schlaf', ziel: null }; return ''; }
      if (!wahl.ziele.length) return wahl.grund;
      const ziel = d.art === 'wache' ? s.ort : d.ziel;
      if (!wahl.ziele.includes(ziel)) return 'Das geht von hier aus nicht.';
      p.eingaben[id] = { art: d.art, ziel };
      return '';
    }
    case 'morgen': {
      if (s.rolle === 'sheriff' || !d.anzeige) { p.eingaben[id] = { anzeige: null }; return ''; }
      const tat = anzeigbar(p, id).find((t) => t.ort === d.anzeige.ort);
      if (!tat || !tat.wen.includes(d.anzeige.wen)) return 'Diese Anzeige geht nicht.';
      p.eingaben[id] = { anzeige: { ort: tat.ort, wen: d.anzeige.wen } };
      return '';
    }
    case 'showdown':
      if (!p.spieler.some((x) => x.id === d.wen && x !== s)) return 'Wähle eine Person.';
      p.eingaben[id] = { wen: d.wen };
      return '';
  }
  return 'Gerade gibt es nichts zu tippen.';
}

// Wahl zurücknehmen („Ändern“)
export function zuruecknehmen(p, id) {
  if (p.phase === 'rollen' || istSzene(p)) return false;
  if (!p.eingaben[id]) return false;
  delete p.eingaben[id];
  return true;
}

/* ------------------------------------------------------------------
   Phase auswerten und weiter. Wer nichts getippt hat, tut nichts
   (bleibt stehen, verhaftet niemanden, schläft, zeigt niemanden an).
------------------------------------------------------------------ */
export function weiter(p, zufall = Math.random) {
  switch (p.phase) {
    case 'rollen': rundeBeginnen(p); break;
    case 'tag': ziehen(p); break;
    case 'bewegung':
      if (p.haftbefehle > 0 && verhaftbar(p).length) wechsel(p, 'haft');
      else nachtBeginnen(p);
      break;
    case 'haft': verhaften(p); break;
    case 'verhaftung': nachtBeginnen(p); break;
    case 'nacht': nachtAufloesen(p, zufall); break;
    case 'daemmerung':
      if (p.draussen >= p.ziel) beenden(p, 'bande');
      else wechsel(p, 'morgen');
      break;
    case 'morgen': anzeigenAufdecken(p); break;
    case 'anzeigen': tagOderSchluss(p); break;
    case 'ankunft': wechsel(p, 'showdown'); break;
    case 'showdown': durchsuchen(p, zufall); break;
    case 'durchsuchung': beenden(p, p.ergebnis.sieger); break;
  }
  return p;
}

function ziehen(p) {
  for (const s of p.spieler) {
    const nach = p.eingaben[s.id] ? p.eingaben[s.id].ort : s.ort;
    heute(p).zuege[s.id] = { von: s.ort, nach };
    s.ort = nach;
  }
  wechsel(p, 'bewegung');
}

function verhaften(p) {
  const sh = sheriffVon(p), wahl = p.eingaben[sh.id], wen = wahl ? wahl.wen : null;
  if (!wen) { heute(p).haft = { von: sh.id, wen: null }; nachtBeginnen(p); return; }
  const s = spielerVon(p, wen), gold = s.tasche;
  p.haftbefehle--;
  p.gold.bank += gold;
  s.tasche = 0;
  s.marken.push({ runde: p.runde, art: gold ? 'gold' : 'leer', menge: gold });
  heute(p).haft = { von: sh.id, wen, gold, ort: s.ort };
  s.haft = true;
  s.ort = GEFAENGNIS;
  wechsel(p, 'verhaftung');
}

function nachtBeginnen(p) {
  const h = heute(p);
  h.orte = Object.fromEntries(p.spieler.map((s) => [s.id, s.ort]));
  h.gefangen = p.spieler.filter((s) => s.haft).map((s) => s.id);
  wechsel(p, 'nacht');
}

function nachtAufloesen(p, zufall) {
  const h = heute(p), sh = sheriffVon(p);
  const brief = (id, b) => { (h.briefe[id] = h.briefe[id] || []).push(b); };
  const orte = {};   // Ort → { wache: [], raub: [], schmuggel: [] }

  for (const s of p.spieler) {
    if (s.haft) { h.taten[s.id] = { art: 'haft', ziel: GEFAENGNIS, menge: 0, folge: '' }; brief(s.id, { art: 'haft' }); continue; }
    const a = p.eingaben[s.id] || { art: 'schlaf', ziel: null };
    h.taten[s.id] = { art: a.art, ziel: a.ziel, menge: 0, folge: '' };
    if (a.art === 'schlaf') { brief(s.id, { art: 'schlaf' }); continue; }
    (orte[a.ziel] = orte[a.ziel] || { wache: [], raub: [], schmuggel: [] })[a.art].push(s);
  }

  // Wer war nah genug dran? (ohne Sheriff und ohne Gefangene)
  const verdacht = (ort) => p.spieler.filter((s) => s !== sh && !h.gefangen.includes(s.id) && inReichweite(h.orte[s.id], ort)).map((s) => s.id);
  const ertapptHeute = [];

  // Reihenfolge der Orte wie auf der Karte – verrät nichts über die Täter
  for (const ort of Object.keys(ORTE)) {
    const o = orte[ort];
    if (!o) continue;
    const art = LAGER.includes(ort) ? 'raub' : 'schmuggel';
    const taeter = mischen(o[art], zufall);
    const andere = (s) => taeter.filter((t) => t !== s).map((t) => t.id);

    if (o.wache.length) {
      const sheriffDa = o.wache.includes(sh);
      for (const w of o.wache) {
        brief(w.id, { art: 'wache', ort, tat: art, gesehen: taeter.map((t) => t.id), mit: o.wache.filter((x) => x !== w).map((x) => x.id) });
        h.taten[w.id].folge = taeter.length ? 'gesehen' : 'ruhig';
      }
      if (!taeter.length) continue;
      const e = { ort, art, erfolg: false, menge: 0, verdacht: verdacht(ort), ertappt: [] };
      for (const t of taeter) {
        if (sheriffDa) {
          // Der Sheriff selbst: Tasche leer, Name in der Zeitung, Aufwachen vor dem Sheriffbüro
          e.ertappt.push({ id: t.id, gold: t.tasche });
          brief(t.id, { art: 'ertappt', ort, tat: art, menge: t.tasche, partner: andere(t) });
          h.taten[t.id].folge = 'ertappt';
          t.marken.push({ runde: p.runde, art, menge: t.tasche });
          p.gold.bank += t.tasche;
          t.tasche = 0;
          ertapptHeute.push(t);
        } else {
          brief(t.id, { art: art + 'Wache', ort, partner: andere(t) });
          h.taten[t.id].folge = 'vereitelt';
        }
      }
      e.ertappt.sort((a, b) => p.spieler.findIndex((s) => s.id === a.id) - p.spieler.findIndex((s) => s.id === b.id));
      h.ereignisse.push(e);
    } else if (art === 'raub') {
      const griff = taeter.length > 1 ? 2 : 1;   // zu zweit geht mehr
      let weg = 0;
      for (const t of taeter) {
        const menge = Math.min(griff, p.gold[ort], TASCHE - t.tasche);
        t.tasche += menge; p.gold[ort] -= menge; weg += menge;
        h.taten[t.id].menge = menge; h.taten[t.id].folge = 'ok';
        brief(t.id, { art: 'raub', ort, menge, partner: andere(t) });
      }
      h.ereignisse.push({ ort, art, erfolg: true, menge: weg, verdacht: verdacht(ort), ertappt: [] });
    } else {
      let weg = 0;
      for (const t of taeter) {
        h.taten[t.id].menge = t.tasche; h.taten[t.id].folge = 'ok';
        brief(t.id, { art: 'schmuggel', ort, menge: t.tasche, partner: andere(t) });
        weg += t.tasche; t.tasche = 0;
      }
      p.draussen += weg;
      h.ereignisse.push({ ort, art, erfolg: true, menge: weg, verdacht: verdacht(ort), ertappt: [] });
    }
  }
  h.draussen = p.draussen;

  // Der neue Morgen: Gefangene kommen frei, Ertappte wachen vor dem Sheriffbüro auf
  for (const s of p.spieler) {
    s.schutz = s.haft;
    s.haft = false;
  }
  for (const s of ertapptHeute) { s.ort = GEFAENGNIS; s.schutz = true; }
  wechsel(p, 'daemmerung');
}

function anzeigenAufdecken(p) {
  const h = heute(p);
  h.anzeigen = p.spieler
    .filter((s) => p.eingaben[s.id] && p.eingaben[s.id].anzeige)
    .map((s) => {
      const a = p.eingaben[s.id].anzeige;
      return { von: s.id, wen: a.wen, ort: a.ort, art: h.ereignisse.find((e) => e.ort === a.ort).art, dort: h.orte[s.id] === a.ort && !h.gefangen.includes(s.id) };
    });
  if (h.anzeigen.length) wechsel(p, 'anzeigen');
  else tagOderSchluss(p);
}

function tagOderSchluss(p) {
  if (p.runde < p.runden) rundeBeginnen(p);
  else wechsel(p, 'ankunft');
}

function durchsuchen(p, zufall) {
  const sh = sheriffVon(p), wahl = p.eingaben[sh.id];
  const andere = p.spieler.filter((s) => s !== sh);
  const wen = wahl ? wahl.wen : andere[Math.floor(zufall() * andere.length)].id;   // Uhr abgelaufen: der Zufall entscheidet
  const s = spielerVon(p, wen);
  const fremder = p.spieler.find((x) => x.rolle === 'fremder');
  const entkommt = fremder && fremder.id !== wen && fremder.tasche >= p.fremderBraucht;
  p.ergebnis = { sieger: entkommt ? 'fremder' : 'gesetz', durchsucht: { id: wen, gold: s.tasche } };
  wechsel(p, 'durchsuchung');
}

function beenden(p, sieger) {
  p.ergebnis = { durchsucht: null, ...(p.ergebnis || {}), sieger };
  p.ergebnis.gewinner = p.spieler.filter((s) => (sieger === 'bande' ? s.rolle === 'ganove' : sieger === 'fremder' ? s.rolle === 'fremder' : istGesetz(s.rolle))).map((s) => s.id);
  p.ergebnis.orden = orden(p);
  wechsel(p, 'ende');
}

/* ------------------------------------------------------------------
   Orden am Schluss: für jeden möglichst einer
------------------------------------------------------------------ */
function orden(p) {
  const werte = Object.fromEntries(p.spieler.map((s) => [s.id, { raub: 0, schmuggel: 0, auge: 0, richtig: 0, falsch: 0, haft: 0, schlaf: 0, wache: 0, weg: 0, coup: 0 }]));
  for (const h of p.chronik) {
    for (const s of p.spieler) {
      const t = h.taten[s.id], w = werte[s.id], z = h.zuege[s.id];
      if (z && z.von !== z.nach) w.weg++;
      if (!t) continue;
      if (t.art === 'raub') w.raub += t.menge;
      if (t.art === 'schmuggel') w.schmuggel += t.menge;
      if (t.art === 'schlaf') w.schlaf++;
      if (t.art === 'wache') { w.wache++; for (const b of h.briefe[s.id] || []) w.auge += (b.gesehen || []).length; }
      if (t.art === 'raub' && (h.briefe[s.id] || []).some((b) => b.art === 'raub' && b.partner.length)) w.coup++;
      if (t.folge === 'ertappt') w.haft++;
    }
    if (h.haft && h.haft.wen) werte[h.haft.wen].haft++;
    for (const a of h.anzeigen || []) {
      const t = h.taten[a.wen];
      if (t && t.art === a.art && t.ziel === a.ort) werte[a.von].richtig++; else werte[a.von].falsch++;
    }
  }
  const ARTEN = [
    ['schmuggel', 'Schmugglerkrone', (n) => n + ' Gold aus der Stadt gebracht', 1],
    ['auge', 'Adlerauge', (n) => (n === 1 ? 'einen Täter' : n + ' Täter') + ' auf der Wache gesehen', 1],
    ['raub', 'Goldene Finger', (n) => n + ' Gold gestohlen', 1],
    ['falsch', 'Falsche Fährte', (n) => (n === 1 ? 'eine falsche Anzeige' : n + ' falsche Anzeigen'), 1],
    ['richtig', 'Spürnase', (n) => (n === 1 ? 'eine richtige Anzeige' : n + ' richtige Anzeigen'), 1],
    ['haft', 'Stammgast im Gefängnis', (n) => n + '-mal geschnappt', 2],
    ['wache', 'Treue Laterne', (n) => (n === 1 ? 'eine Nacht' : n + ' Nächte') + ' Wache gehalten', 1],
    ['schlaf', 'Schlafmütze', (n) => (n === 1 ? 'eine Nacht' : n + ' Nächte') + ' verschlafen', 1],
    ['weg', 'Wanderstiefel', (n) => n + '-mal den Ort gewechselt', 1],
    ['wache', 'Nachteule', (n) => (n === 1 ? 'eine Nacht' : n + ' Nächte') + ' Wache gehalten', 1],
    ['raub', 'Lange Finger', (n) => n + ' Gold gestohlen', 1],
    ['schlaf', 'Murmeltier', (n) => (n === 1 ? 'eine Nacht' : n + ' Nächte') + ' verschlafen', 1],
    ['weg', 'Staubige Stiefel', (n) => n + '-mal den Ort gewechselt', 1],
    ['weg', 'Fels in der Brandung', () => 'hat sich nicht vom Fleck gerührt', 0],
  ];
  const liste = [], hat = new Set();
  for (const [art, titel, text, ab] of ARTEN) {
    const best = p.spieler.filter((s) => !hat.has(s.id) && werte[s.id][art] >= ab).sort((a, b) => werte[b.id][art] - werte[a.id][art])[0];
    if (best) { hat.add(best.id); liste.push({ id: best.id, titel, text: text(werte[best.id][art]) }); }
  }
  return liste;
}

/* ------------------------------------------------------------------
   Was darf wer sehen?
------------------------------------------------------------------ */
// Eine Runde so, wie sie in der Zeitung steht (ohne Taten und Briefe)
function rundeOeffentlich(p, h) {
  const laeuft = h === heute(p);
  const nachtVorbei = !laeuft || !['tag', 'bewegung', 'haft', 'verhaftung', 'nacht'].includes(p.phase);
  return {
    nr: h.nr,
    zuege: laeuft && p.phase === 'tag' ? {} : h.zuege,
    haft: h.haft,
    orte: laeuft && ['tag', 'bewegung', 'haft', 'verhaftung'].includes(p.phase) ? {} : h.orte,
    gefangen: h.gefangen,
    ereignisse: nachtVorbei ? h.ereignisse : [],
    anzeigen: h.anzeigen,
    draussen: nachtVorbei ? h.draussen : null,
    fertig: nachtVorbei,
  };
}

export function oeffentlich(p) {
  const ende = p.phase === 'ende', sh = sheriffVon(p);
  return {
    phase: p.phase, nr: p.nr, runde: p.runde, runden: p.runden,
    ziel: p.ziel, draussen: p.draussen, fremderBraucht: p.fremderBraucht,
    haftbefehle: p.haftbefehle, haftbefehleStart: p.haftbefehleStart,
    gold: { ...p.gold }, goldStart: { ...p.goldStart },
    besetzung: BESETZUNG[p.spieler.length].slice(),
    sheriff: sh.id, wuerfel: p.wuerfel || 0,
    spieler: p.spieler.map((s) => ({
      id: s.id, name: s.name, figur: s.figur, ort: s.ort, haft: s.haft, schutz: s.schutz, marken: s.marken,
      dran: mussTippen(p, s), fertig: !!p.eingaben[s.id],
      ...(ende ? { rolle: s.rolle, tasche: s.tasche } : {}),
    })),
    verhaftbar: p.phase === 'haft' ? verhaftbar(p) : [],
    chronik: p.chronik.map((h) => ({ ...rundeOeffentlich(p, h), ...(ende ? { taten: h.taten } : {}) })),
    ergebnis: ende ? p.ergebnis : p.phase === 'durchsuchung' ? { durchsucht: p.ergebnis.durchsucht } : null,
  };
}

export function privat(p, id) {
  const s = spielerVon(p, id);
  if (!s) return null;
  // Wen kennt er sicher? (zusammen geraubt/geschmuggelt oder auf der Wache gesehen)
  const kennt = [];
  const briefe = [];
  for (const h of p.chronik) {
    const b = h.briefe[id];
    if (!b) continue;
    briefe.push({ runde: h.nr, ort: h.orte[id], eintraege: b });
    for (const e of b) {
      for (const x of e.partner || []) kennt.push({ id: x, runde: h.nr, wie: 'partner', tat: e.art.startsWith('schmuggel') || e.tat === 'schmuggel' ? 'schmuggel' : 'raub', ort: e.ort });
      for (const x of e.gesehen || []) kennt.push({ id: x, runde: h.nr, wie: 'gesehen', tat: e.tat, ort: e.ort });
    }
  }
  return {
    id, rolle: s.rolle, tasche: s.tasche, ort: s.ort, haft: s.haft,
    dran: mussTippen(p, s), wahl: p.eingaben[id] || null,
    briefe, kennt,
    ziele: p.phase === 'tag' ? REICHWEITE[s.ort].slice() : [],
    nacht: p.phase === 'nacht' && !s.haft ? nachtWahl(p, id) : null,
    anzeigbar: p.phase === 'morgen' && s.rolle !== 'sheriff' ? anzeigbar(p, id) : [],
    verhaftbar: p.phase === 'haft' && s.rolle === 'sheriff' ? verhaftbar(p) : [],
    gewonnen: p.phase === 'ende' ? p.ergebnis.gewinner.includes(id) : null,
  };
}
