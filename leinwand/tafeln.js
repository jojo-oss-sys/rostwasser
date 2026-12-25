// Die großen Tafeln der Leinwand als HTML: Anmeldung, Rollen, Zeitung, Anzeigen, Satteltasche, Regeln, Schluss.
import { ORTE } from '../gemeinsam/karte.js?v=2f1eda70fa';
import { h } from '../gemeinsam/verbindung.js?v=2f1eda70fa';
import { FIGUREN, portraet, ROLLENBILD } from '../gemeinsam/figuren.js?v=2f1eda70fa';
import { Z } from '../gemeinsam/zeichen.js?v=2f1eda70fa';
import * as T from '../gemeinsam/texte.js?v=2f1eda70fa';
import { kleinanzeigenFuer } from '../gemeinsam/kleinanzeigen.js?v=2f1eda70fa';
import qrcode from '../vendor/qrcode.js';

// QR-Code als Bild. Er entsteht hier im Browser, dafür braucht es kein Internet.
const codes = {};
export function qr(text) {
  if (!codes[text]) { const q = qrcode(0, 'M'); q.addData(text); q.make(); codes[text] = q.createSvgTag({ cellSize: 8, margin: 16, scalable: true, title: 'QR-Code zum Mitspielen' }); }
  return codes[text];
}
export const kurz = (adresse) => h(adresse.replace(/^https?:\/\//, '').replace(/handy\.html.*$/, '').replace(/\/$/, ''));
export const tischcode = (code) => `<div class="tischcode" aria-label="Tischcode ${[...code].join(' ')}">${[...code].map((b) => `<span>${b}</span>`).join('')}</div>`;

// Name mit farbigem Punkt
export const wer = (p) => `<span class="n" style="--f:${FIGUREN[p.figur].farbe}">${h(p.name)}</span>`;
export const kopf = (p, o) => `<span class="kopfchen"><span>${portraet(p.figur, o)}</span>${h(p.name)}</span>`;
const zahlwort = ['Keine', 'Noch ein', 'Zwei', 'Drei', 'Vier'];

/* ---------------- Anmeldung ---------------- */
export function steckbrief(m, adresse) {
  const n = m.leute.length, fehlen = Math.max(0, m.grenzen.min - n), titel = fehlen ? `${zahlwort[fehlen]} Mitspieler für ein Spiel um Gold` : n < m.grenzen.max ? 'Noch mehr Mitspieler' : 'Der Tisch ist voll';
  return `<div class="steckbrief papier"><h1>Gesucht</h1><h2>${titel}</h2>
    <div class="qr">${qr(adresse)}</div>
    ${m.netz ? `<ol><li>Code mit der <b>Handykamera</b> scannen.</li><li>Namen eintippen, Figur aussuchen, fertig.</li></ol>
    <p class="ohne">Ohne Kamera: <b>${kurz(adresse)}</b> öffnen und den Tischcode eingeben:</p>${tischcode(m.netz.code)}${m.netz.da ? '' : '<p class="stoerung">Die Leitung wird aufgebaut … Klappt es nicht, prüfe das Internet.</p>'}`
    : `<ol><li>Handy ins <b>gleiche WLAN</b> wie dieser Laptop bringen.</li><li>Code mit der <b>Handykamera</b> scannen.</li><li>Namen eintippen, Figur aussuchen, fertig.</li></ol>
    <div class="adresse">${kurz(adresse)}</div>`}
    ${!m.netz && m.adressen.length > 1 && /^http:\/\/\d/.test(adresse) ? `<select id="adresswahl" aria-label="Andere Netzwerkadresse">${m.adressen.map((a) => `<option value="${h(a.ip)}"${adresse.includes('//' + a.ip + ':') ? ' selected' : ''}>${h(a.netz)}: ${h(a.ip)}</option>`).join('')}</select>` : ''}</div>`;
}

const reihe = (name, werte, jetzt) => `<div class="wahlreihe">${werte.map(([w, t]) => `<button data-befehl="option" data-name="${name}" data-wert='${JSON.stringify(w)}' class="${w === jetzt ? 'an' : ''}">${t}</button>`).join('')}</div>`;
export function einstellungen(m, offen) {
  const o = m.optionen, v = m.vorschau;
  return `<details class="einstellungen holz" ${offen ? 'open' : ''}><summary>Einstellungen</summary>
    <div class="feld"><span>Bedenkzeit</span>${reihe('tempo', [['gemuetlich', 'Gemütlich'], ['normal', 'Normal'], ['flott', 'Flott'], ['ohne', 'Ohne Uhr']], o.tempo)}</div>
    <div class="feld"><span>Länge des Spiels</span>${reihe('laenge', [['kurz', 'Kurz: 6 Tage'], ['normal', 'Normal: 8 Tage']], o.laenge)}</div>
    <div class="feld"><span>Die Bande hat es …</span>${reihe('schwierig', [[-1, 'leichter'], [0, 'normal'], [1, 'schwerer']], o.schwierig)}</div>
    <div class="feld"><span>Wer ist Sheriff?</span><select data-option="sheriff"><option value="">Der Zufall entscheidet</option>${m.leute.map((s) => `<option value="${s.id}"${o.sheriff === s.id ? ' selected' : ''}>${h(s.name)}</option>`).join('')}</select></div>
    <p class="info">Mit ${v.fuer} Spielern: Die Bande braucht ${v.ziel} Gold in ${v.runden} Tagen, der Sheriff hat ${v.haftbefehle} Haftbefehle.</p></details>`;
}
export function plaetze(m) {
  const leer = Math.max(0, 5 - m.leute.length);
  return m.leute.map((s) => `<div class="platz holz ${s.da ? '' : 'weg'}" data-id="${s.id}"><button class="raus" data-befehl="entfernen" data-id="${s.id}" title="${h(s.name)} entfernen">${Z.zu}</button><div class="bild">${portraet(s.figur)}</div><b>${h(s.name)}</b><small>${s.bot ? 'Computer' : !s.da ? 'Handy getrennt' : s.leitung ? 'Spielleitung' : ''}</small></div>`).join('')
    + Array.from({ length: leer }, () => '<div class="platz holz frei">noch frei</div>').join('');
}

/* ---------------- Rollen ---------------- */
export function rollen(s, name) {
  const g = s.besetzung.filter((r) => r === 'ganove').length, arten = [...new Set(s.besetzung)].sort((a, b) => ['sheriff', 'hilfssheriff', 'ganove', 'fremder'].indexOf(a) - ['sheriff', 'hilfssheriff', 'ganove', 'fremder'].indexOf(b));
  return `<div class="rollen"><h1>Diese Leute sind in der Stadt</h1><div class="rollenreihe">${arten.map((r, i) => { const R = T.ROLLEN[r], n = s.besetzung.filter((x) => x === r).length; return `<div class="rollenkarte papier" style="--f:${R.farbe};animation-delay:${i * 0.18}s"><div class="bild">${ROLLENBILD[r]()}</div><h2>${n > 1 ? n + ' ' + R.mehrzahl : R.name}</h2><div class="viel">${r === 'sheriff' ? h(name(s.sheriff)) : 'geheim'}</div><p>${R.kurz}</p><p>${R.ziel({ ...s, ganoven: g })}</p></div>`; }).join('')}</div></div>`;
}

/* ---------------- Zeitung ---------------- */
export function zeitung(s, runde, finde) {
  const name = (id) => finde(id).name, e = runde.ereignisse, klein = kleinanzeigenFuer(`${s.wuerfel}-${s.sheriff}-${runde.nr}`);
  const nahe = (x) => (x.ertappt.length ? '' : `<div class="nahe"><em>In der Nähe ${x.verdacht.length === 1 ? 'war nur' : 'waren'}:</em>${x.verdacht.map((id) => kopf(finde(id))).join('')}</div>`);
  const artikel = e.length ? e.map((x, i) => { const m = T.meldung(x, runde.nr, s, name); return `<article><canvas data-foto="${x.ort}" width="640" height="300"></canvas><h2>${m.titel}</h2><p>${h(m.text)}</p>${nahe(x)}</article>`; }).join('') : (() => { const m = T.ruhigeNacht(runde.nr, s); return `<article><canvas data-foto="markt" width="640" height="300"></canvas><h2>${m.titel}</h2><p>${m.text}</p></article>`; })();
  return `<div class="zeitung papier"><header><span>Ausgabe Nr. ${runde.nr} · Preis: 5 Cent</span><h1>Rostwasser-Bote</h1><span>${runde.nr < s.runden ? 'Morgen von Tag ' + (runde.nr + 1) : 'Der Zug kommt heute!'}</span></header>
    <div class="artikel ${e.length <= 1 ? 'eins' : e.length > 2 ? 'viele' : ''}">${artikel}</div>
    <footer>${klein.map(([a, b]) => `<div><b>${a}</b>${b}</div>`).join('')}</footer></div>`;
}

/* ---------------- Anzeigen ---------------- */
export function klage(a, finde, i) {
  const o = ORTE[a.ort], v = finde(a.von), w = finde(a.wen);
  return `<div class="eine" style="animation-delay:${i}ms"><div class="bild">${portraet(v.figur)}</div><div class="pfeil">${Z.finger}</div><div class="bild">${portraet(w.figur)}</div><p><b>${h(v.name)}</b> zeigt <b>${h(w.name)}</b> an:<br>${a.art === 'raub' ? 'Stehlen' : 'Schmuggeln'} ${o.wo}.<br><small class="${a.dort ? 'dort' : 'fern'}">${h(v.name)} ${a.dort ? 'stand selbst dort' : 'stand nicht dort'}</small></p></div>`;
}

/* ---------------- Satteltasche ---------------- */
export function beutel(titel, unter) {
  return `<div class="beutel holz bebt"><h1>${h(titel)}</h1><div class="leder"><svg viewBox="0 0 260 170"><path d="M22 44C22 28 40 22 60 22h140c20 0 38 6 38 22v92c0 14-10 24-26 24H48c-16 0-26-10-26-24z" fill="#8a5228" stroke="#3a1d0c" stroke-width="5"/><path d="M32 60h196v72c0 12-8 18-20 18H52c-12 0-20-6-20-18z" fill="#70401d"/><g stroke="#e3b36a" stroke-width="2.500" stroke-dasharray="7 5" fill="none"><path d="M34 62v68c0 11 7 18 18 18h156c11 0 18-7 18-18V62"/></g></svg><div class="barren"></div><svg class="klapp" viewBox="0 0 260 170" style="position:absolute;inset:0"><path d="M18 40c0-14 18-22 40-22h144c22 0 40 8 40 22 0 34-50 64-112 64S18 74 18 40z" fill="#9c6233" stroke="#3a1d0c" stroke-width="5"/><path d="M28 42c0 26 44 52 102 52s102-26 102-52" stroke="#e3b36a" stroke-width="2.500" stroke-dasharray="7 5" fill="none"/><rect x="112" y="78" width="36" height="42" rx="6" fill="#e6b84a" stroke="#6a4310" stroke-width="4"/><circle cx="130" cy="99" r="5" fill="#6a4310"/></svg></div><p>${unter || ''}</p></div>`;
}

/* ---------------- Spielregeln ---------------- */
export function regelbuch(v, offen) {
  return `<div class="regelbuch papier"><header><h1>Spielregeln</h1><button class="knopf leise" data-regeln="alle">Alles auf- oder zuklappen</button><button class="knopf leise" data-befehl="regeln" style="margin-left:0">Schließen (R)</button></header><div class="spalten">${T.regeln(v).map((r) => `<details data-r="${r.id}" ${offen.has(r.id) ? 'open' : ''}><summary>${r.titel}</summary>${(r.text || []).map((t) => `<p>${t}</p>`).join('')}${r.punkte ? '<ul>' + r.punkte.map((t) => `<li>${t}</li>`).join('') + '</ul>' : ''}</details>`).join('')}</div></div>`;
}

/* ---------------- Schluss ---------------- */
export function schluss(s) {
  const g = s.ergebnis, S = T.SIEG[g.sieger], zeichen = { raub: Z.maske, schmuggel: Z.wagen, wache: Z.laterne, schlaf: Z.schlaf, haft: Z.gitter };
  const zelle = (t) => {
    if (!t) return '<td></td>';
    const kurz = ORTE[t.ziel]?.name || '', ok = t.folge === 'ok' && t.menge > 0;
    if (t.art === 'schlaf') return `<td class="leise">${Z.schlaf} schläft</td>`; if (t.art === 'haft') return `<td class="leise">${Z.gitter} sitzt ein</td>`;
    if (t.art === 'wache') return `<td class="${t.folge === 'gesehen' ? 'ok' : ''}">${Z.laterne} ${kurz}${t.folge === 'gesehen' ? ' <b>sah alles</b>' : ''}</td>`;
    return `<td class="${ok ? 'ok' : 'nein'}">${zeichen[t.art]} ${kurz} <b>${ok ? (t.art === 'raub' ? '+' : '→ ') + t.menge : t.folge === 'ertappt' ? 'ertappt' : t.folge === 'vereitelt' ? 'gesehen' : 'leer'}</b></td>`;
  };
  return `<div class="schluss ${s.spieler.length > 6 ? 'viele' : ''}"><h1>${S.titel}</h1><p class="satz">${S.text(s)}</p>
    <div style="display:grid;gap:1rem;min-height:0;grid-template-rows:auto minmax(0,1fr)"><div class="alle">${s.spieler.map((p, i) => { const o = g.orden.find((x) => x.id === p.id), R = T.ROLLEN[p.rolle]; return `<div class="einer holz ${g.gewinner.includes(p.id) ? 'sieg' : ''} erscheint" style="animation-delay:${0.3 + i * 0.25}s"><div class="bild">${portraet(p.figur, { stern: p.rolle === 'sheriff' ? 'sheriff' : p.rolle === 'hilfssheriff' ? 'hilfe' : null })}</div><b>${h(p.name)}</b><span class="rolle" style="--f:${R.farbe}">${R.name}</span>${o ? `<div class="orden"><em>${o.titel}</em>${o.text}</div>` : ''}</div>`; }).join('')}</div>
    <div class="protokoll papier erscheint" style="animation-delay:${0.5 + s.spieler.length * 0.25}s"><h2>So war es wirklich</h2><table><tr><th></th>${s.chronik.map((r) => `<th>Nacht ${r.nr}</th>`).join('')}</tr>${s.spieler.map((p) => `<tr><th>${wer(p)}</th>${s.chronik.map((r) => zelle(r.taten[p.id])).join('')}</tr>`).join('')}</table></div></div>
    <div class="knoepfe"><button class="knopf" data-befehl="nochmal">Zurück an den Tisch: noch eine Partie</button></div></div>`;
}
