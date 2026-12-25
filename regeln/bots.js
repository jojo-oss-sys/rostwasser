// Computer-Mitspieler. Sie sehen nur, was auch ein Mensch sieht:
//   o    das Öffentliche (Leinwand)      → oeffentlich(p)
//   ich  das Private (eigenes Handy)     → privat(p, id)
// und geben eine Eingabe zurück, wie sie auch vom Handy käme.
import { LAGER, FLUCHT, REICHWEITE, ABSTAND } from '../gemeinsam/karte.js?v=2f1eda70fa';

const nah = (d) => (d <= 1 ? 1 : 0.5 ** (d - 1));
function bestes(liste, wert, zufall) {
  let b = null, bw = -Infinity;
  for (const x of liste) { const w = wert(x) + zufall() * 1e-3; if (w > bw) { bw = w; b = x; } }
  return b;
}
const eins = (liste, zufall) => liste[Math.floor(zufall() * liste.length)];

// Wie verdächtig ist jeder? dieb: hat wohl gestohlen, bande: hat wohl geschmuggelt (also sicher Ganove)
export function verdacht(o, ich) {
  const dieb = {}, bande = {}, leer = {};
  for (const s of o.spieler) { dieb[s.id] = 0; bande[s.id] = 0; leer[s.id] = 0; }
  const unschuldig = ich.rolle === 'sheriff' || ich.rolle === 'hilfssheriff';
  for (const h of o.chronik) {
    if (h.haft && h.haft.wen) {
      dieb[h.haft.wen] += h.haft.gold ? 6 : -0.5;
      leer[h.haft.wen] = h.nr;
    }
    if (!h.fertig) continue;
    const meine = ich.briefe.find((b) => b.runde === h.nr);
    const eigeneTat = meine && meine.eintraege.some((b) => ['raub', 'raubWache', 'schmuggel', 'schmuggelWache', 'ertappt'].includes(b.art));
    for (const e of h.ereignisse) {
      if (e.ertappt.length) {
        for (const t of e.ertappt) { dieb[t.id] += 10; leer[t.id] = h.nr; if (e.art === 'schmuggel') bande[t.id] += 10; }
        continue;
      }
      const wen = e.verdacht.filter((id) => id !== ich.id);
      for (const id of wen) {
        dieb[id] += (e.art === 'raub' ? 1 : 0.8) / wen.length;
        if (e.art === 'schmuggel') bande[id] += 1 / wen.length;
      }
    }
    for (const a of h.anzeigen || []) {
      if (a.von === ich.id) continue;
      // Wer mich zu Unrecht anzeigt, lügt
      if (a.wen === ich.id) { if (unschuldig || !eigeneTat) dieb[a.von] += a.dort ? 2.5 : 0.7; continue; }
      dieb[a.wen] += (a.dort ? 1.3 : 0.3) / (1 + Math.max(0, dieb[a.von]));
    }
    for (const b of meine ? meine.eintraege : []) {
      for (const id of b.gesehen || []) { dieb[id] += 10; if (b.tat === 'schmuggel') bande[id] += 10; }
      for (const id of b.partner || []) { dieb[id] += 10; if (b.art.startsWith('schmuggel') || b.tat === 'schmuggel') bande[id] += 10; }
      if (ich.rolle === 'sheriff') for (const id of b.mit || []) dieb[id] -= 1.5;
    }
  }
  return { dieb, bande, leer };
}

export function botWahl(o, ich, zufall = Math.random) {
  switch (o.phase) {
    case 'rollen': return { gesehen: true };
    case 'tag': return { ort: wohin(o, ich, zufall) };
    case 'haft': return { wen: wenVerhaften(o, ich, zufall) };
    case 'nacht': return nachts(o, ich, zufall);
    case 'morgen': return { anzeige: anzeige(o, ich, zufall) };
    case 'showdown': return { wen: werIstDerFremde(o, ich, zufall) };
  }
  return null;
}

/* ---------------- Tag: wohin? ---------------- */
function wohin(o, ich, zufall) {
  const hier = ich.ort, ziele = ich.ziele, rest = o.runden - o.runde + 1;
  const voll = LAGER.filter((l) => o.gold[l] > 0);
  const zumGold = (m) => (voll.length ? Math.min(...voll.map((g) => ABSTAND[m][g])) : 9);
  const hinaus = (m) => Math.min(...FLUCHT.map((f) => ABSTAND[m][f]));
  const goldNah = (m) => voll.some((g) => REICHWEITE[m].includes(g));
  const sheriff = o.spieler.find((s) => s.id === o.sheriff);
  const zone = REICHWEITE[sheriff.ort];
  const andere = o.spieler.filter((s) => s.id !== ich.id && s.id !== o.sheriff);

  if (ich.rolle === 'sheriff' || ich.rolle === 'hilfssheriff') {
    // Dahin, wo Verdächtige auf Gold oder Fluchtwege treffen
    const { dieb } = verdacht(o, ich);
    const heiss = [...voll, ...FLUCHT];
    const gefahr = Object.fromEntries(heiss.map((l) => [l, (FLUCHT.includes(l) ? 0.8 : 1) * andere.reduce((n, s) => n + (Math.max(0, dieb[s.id]) + 0.5) * nah(ABSTAND[s.ort][l]), 0)]));
    const lage = (m) => Math.max(...heiss.map((l) => gefahr[l] * 0.6 ** ABSTAND[m][l]));
    const fang = (m) => (ich.rolle === 'sheriff' && o.haftbefehle > 0
      ? andere.reduce((n, s) => n + (dieb[s.id] >= 1 ? dieb[s.id] * (REICHWEITE[m].includes(s.ort) ? 1 : 0.5 * nah(ABSTAND[m][s.ort])) : 0), 0) : 0);
    return bestes(ziele, (m) => lage(m) + fang(m) + zufall() * 0.4, zufall);
  }

  const deckung = (m) => 0.35 * andere.filter((s) => REICHWEITE[m].includes(s.ort)).length;
  if (ich.rolle === 'fremder') {
    if (o.runde < o.runden - 5) return bestes(ziele, (m) => (voll.includes(m) ? 2 : -zumGold(m)) + zufall(), zufall);
    if (ich.tasche < o.fremderBraucht) return bestes(ziele, (m) => (goldNah(m) ? 10 : -zumGold(m)) - (zone.includes(m) ? 3 : 0) + deckung(m) + zufall(), zufall);
    return bestes(ziele, (m) => ABSTAND[m][sheriff.ort] + zufall() * 0.5, zufall);
  }

  // Ganove: Gold holen, ab 2 Stück hinaus damit
  const weg = Math.max(0, hinaus(hier) - 1);
  const los = ich.tasche > 0 && (ich.tasche >= 2 || o.draussen + ich.tasche >= o.ziel || rest <= weg + 1 || !voll.length);
  if (los) return bestes(ziele, (m) => -5 * Math.max(0, hinaus(m) - 1) - (zone.includes(m) ? 1.5 : 0) + deckung(m) + zufall(), zufall);
  return bestes(ziele, (m) => (goldNah(m) ? 10 : -zumGold(m)) - (zone.includes(m) ? 3 : 0) + deckung(m) + zufall(), zufall);
}

/* ---------------- Haftbefehl ---------------- */
function wenVerhaften(o, ich, zufall) {
  const { dieb, leer } = verdacht(o, ich);
  const rest = o.runden - o.runde;
  const schwelle = o.haftbefehle > rest ? 0.8 : 1.1;
  const wer = bestes(o.verhaftbar.filter((id) => leer[id] < o.runde - 1), (id) => dieb[id], zufall);
  return wer && dieb[wer] >= schwelle ? wer : null;
}

/* ---------------- Nacht ---------------- */
function nachts(o, ich, zufall) {
  const n = ich.nacht;
  const steht = (ort) => o.spieler.some((s) => s.id !== ich.id && !s.haft && s.ort === ort);
  const traut = (ziele) => {
    const frei = ziele.filter((z) => !steht(z));
    if (frei.length) return eins(frei, zufall);
    const ohneSheriff = ziele.filter((z) => o.spieler.find((s) => s.id === o.sheriff).ort !== z);
    return ohneSheriff.length && zufall() < 0.5 ? eins(ohneSheriff, zufall) : null;
  };
  if (ich.rolle === 'sheriff' || ich.rolle === 'hilfssheriff' || (ich.rolle === 'fremder' && o.runde < o.runden - 5)) {
    const ort = n.wache.ziele[0];
    return ort && (FLUCHT.includes(ort) || o.gold[ort] > 0) ? { art: 'wache', ziel: ort } : { art: 'schlaf' };
  }
  if (n.schmuggel.ziele.length) {
    const z = traut(n.schmuggel.ziele);
    if (z) return { art: 'schmuggel', ziel: z };
  }
  if (n.raub.ziele.length && (ich.rolle === 'ganove' || ich.tasche < o.fremderBraucht)) {
    const z = traut(n.raub.ziele);
    if (z) return { art: 'raub', ziel: z };
  }
  return { art: 'schlaf' };
}

/* ---------------- Anzeige am Morgen ---------------- */
function anzeige(o, ich, zufall) {
  const h = o.chronik[o.chronik.length - 1], brief = ich.briefe.find((b) => b.runde === h.nr);
  if (!brief || !ich.anzeigbar.length) return null;
  const gesehen = brief.eintraege.filter((b) => (b.gesehen || []).length);
  const tat = (ort) => ich.anzeigbar.find((t) => t.ort === ort);

  // Selbst Wache gehalten und jemanden gesehen: die Wahrheit (ein Ganove deckt ihn meistens)
  if (gesehen.length && tat(gesehen[0].ort) && (ich.rolle !== 'ganove' || zufall() < 0.2)) return { ort: gesehen[0].ort, wen: eins(gesehen[0].gesehen, zufall) };
  if (ich.rolle === 'hilfssheriff') return null;

  // Selbst etwas getan: den Verdacht auf andere lenken – am liebsten auf die Wache, die einen gesehen hat
  const meine = brief.eintraege.find((b) => ['raub', 'raubWache', 'schmuggel', 'schmuggelWache'].includes(b.art));
  if (!meine || !tat(meine.ort)) return null;
  const partner = meine.partner || [];
  const wen = tat(meine.ort).wen.filter((id) => !partner.includes(id));
  if (!wen.length) return null;
  const erwischt = meine.art.endsWith('Wache');
  if (zufall() > (erwischt ? 0.75 : 0.35)) return null;
  const dort = wen.filter((id) => h.orte[id] === meine.ort);
  return { ort: meine.ort, wen: eins(erwischt && dort.length ? dort : wen, zufall) };
}

/* ---------------- Showdown ---------------- */
function werIstDerFremde(o, ich, zufall) {
  const { dieb, bande, leer } = verdacht(o, ich);
  const andere = o.spieler.filter((s) => s.id !== ich.id).map((s) => s.id);
  return bestes(andere, (id) => dieb[id] - 3 * bande[id] - (leer[id] >= o.runden - 1 ? 6 : 0), zufall);
}
