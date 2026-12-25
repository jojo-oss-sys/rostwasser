// Das Handy: anmelden, geheime Rolle, Auswahl in jeder Phase, Briefe, Notizbuch, Regeln.
// Alle Handys sehen gleich aus und jeder muss gleich oft tippen – so verrät das Handy nichts.
import { ORTE, WEGE, REICHWEITE } from '../gemeinsam/karte.js?v=2f1eda70fa';
import { Verbindung, h, restzeit, uhrText } from '../gemeinsam/verbindung.js?v=2f1eda70fa';
import { FIGUREN, portraet, ROLLENBILD } from '../gemeinsam/figuren.js?v=2f1eda70fa';
import { Z } from '../gemeinsam/zeichen.js?v=2f1eda70fa';
import * as T from '../gemeinsam/texte.js?v=2f1eda70fa';
import { NETZ, CODE } from '../gemeinsam/modus.js?v=2f1eda70fa';
import { FunkLeitung } from '../gemeinsam/funk.js?v=2f1eda70fa';

const $ = (id) => document.getElementById(id);
const html = (el, t) => { if (el._t === t) return false; el._t = t; el.innerHTML = t; return true; };
if (NETZ && !CODE) { location.replace('index.html'); await new Promise(() => {}); }   // ohne Tischcode zur Startseite
addEventListener('hashchange', () => location.reload());   // anderer QR-Code im selben Fenster

// Der eigene Platz, im Internet je Tisch einer
const SPEICHER = 'rostwasser-platz' + (NETZ ? '-' + CODE : '');
const merke = (k) => { try { if (NETZ) for (const x of Object.keys(localStorage)) if (x.startsWith('rostwasser-platz-') && x !== SPEICHER) localStorage.removeItem(x); if (k) localStorage.setItem(SPEICHER, k); else localStorage.removeItem(SPEICHER); } catch (e) {} };
let schluessel = null; try { schluessel = localStorage.getItem(SPEICHER); } catch (e) {}

let M = null, S = null, I = null;   // Stand vom Server, Partie, ich
let w = {}, phaseNr = null;         // meine Auswahl in dieser Phase
let anmeldung = { figur: null, name: '' }, verbunden = false, wechselt = false;

const finde = (id) => (S && S.spieler.find((p) => p.id === id)) || M.leute.find((p) => p.id === id) || { name: '?', figur: 0 };
const name = (id) => h(finde(id).name);
const wer = (id) => `<span class="n" style="--f:${FIGUREN[finde(id).figur].farbe}">${name(id)}</span>`;
const heute = () => S.chronik[S.chronik.length - 1];
const bild = (id, o) => `<div class="bild">${portraet(finde(id).figur, o)}</div>`;
const senden = (m) => { if (!v.senden(m)) melde('Keine Verbindung. Ich versuche es gleich noch einmal.'); };
const waehle = (wahl) => senden({ t: 'eingabe', nr: S.nr, wahl });
const befehl = (b, m = {}) => senden({ t: 'befehl', befehl: b, ...m });
const summt = (m) => { try { if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(m); } catch (e) {} };
const klapp = (el, titel, innen, zeichen = '') => {
  const d = el.querySelector('details'), offen = d ? d.open : false;
  if (html(el, innen ? `<details class="klapp"${offen ? ' open' : ''}><summary>${zeichen}${titel}</summary><div class="innen">${innen}</div></details>` : '') && offen && el.firstElementChild) el.firstElementChild.open = true;
};
const option = (an, daten, inhalt, aus = false) => `<button class="option ${an ? 'an' : ''}" ${daten} ${aus ? 'disabled' : ''} aria-pressed="${an}">${inhalt}<span class="punkt">${an ? Z.haken : ''}</span></button>`;

/* ------------------------------------------------------------------
   Zeichnen
------------------------------------------------------------------ */
function zeichnen() {
  if (!M) return;
  if (S && S.nr !== phaseNr) {
    const erste = phaseNr === null; phaseNr = S.nr; w = {}; wechselt = false;
    for (const d of document.querySelectorAll('#akte details')) d.open = false;
    window.scrollTo({ top: 0, behavior: 'instant' }); if (S.phase === 'rollen') for (const d of document.querySelectorAll('#leitung details')) d.open = false; if (!erste && I?.dran && !I.wahl) summt(140);
  }
  if (!S) phaseNr = null;
  kopf();
  if (!I) { html($('abbruch'), ''); return anmelden(); }
  document.body.classList.remove('neu');
  const p = !S ? tisch() : M.pause ? { t: schau(Z.pause, 'Pause', 'Gleich geht es weiter.') } : (PHASE[S.phase] || (() => ({ t: '' })))();
  html($('haupt'), p.t); html($('fuss'), p.knopf ? `<button class="knopf" data-tu="fertig" ${p.knopf.aus ? 'disabled' : ''}>${p.knopf.text}</button>` : '');
  warten(); akte(); notizen(); regeln(); leitung();
  // Abbrechen geht jederzeit und von jedem Handy aus
  html($('abbruch'), S && S.phase !== 'ende' ? '<button class="knopf klein leise" data-tu="abbrechen">Partie abbrechen</button>' : '');
}

function kopf() {
  const k = $('kopf'); k.hidden = !I; if (!I) return;
  const p = S && T.phase(S, name); k.style.setProperty('--f', FIGUREN[I.figur].farbe); k.classList.toggle('getrennt', !verbunden);
  html(k, `<div class="bild">${portraet(I.figur, { stern: S && S.sheriff === I.id ? 'sheriff' : null })}</div><div class="wer"><b>${h(I.name)}</b><small>${!verbunden ? 'Verbindung weg, ich suche …' : !S ? 'Am Tisch' : (S.runde ? `${S.phase === 'nacht' ? 'Nacht' : 'Tag'} ${S.runde} von ${S.runden} · ` : '') + (p.unter || p.titel)}</small></div><div id="uhr"></div>`); uhr();
}
function uhr() {
  const u = $('uhr'); if (!u || !M) return; const r = restzeit(M.uhr, v.jetzt());
  html(u, M.pause || r === null || !S ? '' : uhrText(r)); u.classList.toggle('eilig', !!M.uhr.nachspiel || (r !== null && r <= 10));
}
setInterval(uhr, 250);
const schau = (z, t, u) => `<div class="papier schau">${z}<h1>${t}</h1><p>${u}</p></div>`;
const fertig = (text) => `<div class="papier fertig"><div class="haken">${Z.haken}</div><h2>${text}</h2><p class="hinweis">Du kannst es noch ändern, bis alle fertig sind.</p><button class="knopf leise" data-tu="aendern">Ändern</button></div>`;

function warten() {
  const offen = S && I.wahl ? S.spieler.filter((p) => p.dran && !p.fertig && p.id !== I.id) : [];
  html($('warten'), !verbunden && stoerung ? stoerungText() : offen.length ? `<div class="innen">Es fehlen noch: ${offen.map((p) => name(p.id)).join(', ')}</div>` : '');
}

/* ---------------- Keine Verbindung ---------------- */
let stoerung = '';   // 'tisch': die Leinwand antwortet nicht, 'netz': kein Internet
const stoerungText = () => `<div class="innen">${stoerung === 'tisch' ? 'Die Leinwand antwortet nicht. Ist die Seite dort noch offen?' : 'Keine Verbindung. Ist das Handy im Internet?'} Ich versuche es weiter.</div>`;
function ohneTisch() {   // noch nie verbunden
  html($('haupt'), `<div class="titel">Rostwasser</div><div class="papier"><h1>${stoerung === 'tisch' ? 'Der Tisch antwortet nicht' : 'Keine Verbindung'}</h1><p>${stoerung === 'tisch' ? `Tischcode <b>${CODE}</b>. Ist die Stadt auf der Leinwand noch offen? Steht dort derselbe Code?` : 'Ist das Handy im Internet?'}</p><p class="hinweis">Ich versuche es weiter, du musst nichts tun.</p><a class="knopf leise" style="margin-top:1rem" href="index.html">Anderen Code eingeben</a></div>`);
}

/* ---------------- Anmeldung ---------------- */
function anmelden() {
  for (const id of ['warten', 'akte', 'notizen', 'leitung', 'fuss']) html($(id), '');
  const weg = S ? M.leute.filter((p) => !p.da || p.ersatz) : [];
  if (S) {
    html($('haupt'), `<div class="titel">Rostwasser</div><div class="papier"><h1>Das Spiel läuft schon</h1>${weg.length ? `<p>Hast du ein neues Handy oder ist die Seite zugegangen? Dann tippe auf deinen Namen.</p><div class="wahl">${weg.map((p) => option(false, `data-tu="uebernehmen" data-id="${p.id}"`, `${bild(p.id)}<div><b>${h(p.name)}</b><small>gerade nicht verbunden</small></div>`)).join('')}</div>` : '<p>Alle Plätze sind besetzt. In der nächsten Partie kannst du mitspielen.</p>'}</div>`); regeln(); return;
  }
  const belegt = new Set(M.leute.filter((p) => !p.bot).map((p) => p.figur)); if (anmeldung.figur === null || belegt.has(anmeldung.figur)) anmeldung.figur = FIGUREN.findIndex((_, i) => !belegt.has(i));
  if (!$('name')) { html($('haupt'), `<div class="titel">Rostwasser</div><p class="untertitel">Wem kannst du trauen?</p><form class="papier" id="formular"><label class="feld">Wie heißt du?<input type="text" id="name" maxlength="14" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done"></label><h2 style="margin-top:1.1rem">Such dir eine Figur aus</h2><div class="figuren" id="figuren"></div><button class="knopf" type="submit">Mitspielen</button></form>`); $('name').value = anmeldung.name; $('name').addEventListener('input', (e) => { anmeldung.name = e.target.value; }); $('formular').addEventListener('submit', (e) => { e.preventDefault(); $('name').blur(); senden({ t: 'beitreten', name: anmeldung.name, figur: anmeldung.figur }); }); }
  html($('figuren'), FIGUREN.map((f, i) => `<button type="button" data-tu="figur" data-n="${i}" class="${anmeldung.figur === i ? 'an' : ''}" ${belegt.has(i) ? 'disabled' : ''} aria-label="${f.name}${belegt.has(i) ? ', vergeben' : ''}" aria-pressed="${anmeldung.figur === i}">${portraet(i)}</button>`).join(''));
  regeln();
}

/* ---------------- Am Tisch, vor dem Spiel ---------------- */
function tisch() {
  const n = M.leute.length, belegt = new Set(M.leute.filter((p) => !p.bot && p.id !== I.id).map((p) => p.figur));
  const kann = n >= M.grenzen.min;
  return {
    t: `<div class="papier"><h1>Du bist dabei!</h1><p>${I.leitung ? (kann ? 'Sind alle da? Dann starte das Spiel.' : `Es fehlen noch ${M.grenzen.min - n}. Am schönsten ist es zu fünft.`) : 'Gleich geht es los. Schau auf die Leinwand.'}</p>${M.abgebrochen ? `<p class="hinweis">${M.abgebrochen.von ? h(M.abgebrochen.von) + ' hat die Partie abgebrochen.' : 'Die Partie wurde abgebrochen.'}</p>${I.leitung ? '<button class="knopf klein leise" style="margin-top:.5rem" data-tu="befehl" data-b="fortsetzen">War ein Versehen: weiterspielen</button>' : ''}` : ''}<div class="zeilen">${M.leute.map((p) => `<div class="zeile">${bild(p.id)}<div><b>${h(p.name)}</b>${p.bot || p.leitung || !p.da ? `<small>${p.bot ? 'Computer' : !p.da ? 'nicht verbunden' : 'Spielleitung'}</small>` : ''}</div>${I.leitung && p.id !== I.id ? `<button class="knopf klein leise rechts" data-tu="befehl" data-b="entfernen" data-id="${p.id}" aria-label="${h(p.name)} entfernen">${Z.zu}</button>` : ''}</div>`).join('')}</div>
      <details class="regel" style="margin-top:.8rem"><summary>Name oder Figur ändern</summary><div class="figuren">${FIGUREN.map((f, i) => `<button type="button" data-tu="figurwechsel" data-n="${i}" class="${I.figur === i ? 'an' : ''}" ${belegt.has(i) ? 'disabled' : ''} aria-label="${f.name}">${portraet(i)}</button>`).join('')}</div><button class="knopf klein leise" data-tu="umbenennen">Anderer Name</button> <button class="knopf klein leise" style="margin-top:.5rem" data-tu="verlassen">Tisch verlassen</button></details></div>`,
    knopf: I.leitung ? { text: 'Spiel starten', aus: !kann, tun: () => befehl('start') } : null,
  };
}

/* ---------------- Rolle ---------------- */
const regelWerte = () => ({ ...S, haftbefehle: S.haftbefehleStart, ganoven: S.besetzung.filter((r) => r === 'ganove').length });
function rollenkarte(kurz) {
  const R = T.ROLLEN[I.rolle];
  return `<div class="papier rolle" style="--f:${R.farbe}"><div class="bild">${ROLLENBILD[I.rolle]()}</div><h1>${R.name}</h1><p>${R.du(regelWerte())}</p><ul>${R.tipps.map((t) => `<li>${t}</li>`).join('')}</ul>${kurz ? '' : '<button class="knopf klein leise" style="margin-top:.8rem;width:100%" data-tu="zudecken">Wieder verdecken</button>'}</div>`;
}
function akte() {
  if (!S || ['rollen', 'ende'].includes(S.phase)) { html($('akte'), ''); return; }
  const R = T.ROLLEN[I.rolle], kennt = new Map(); for (const k of I.kennt) if (!kennt.has(k.id) || k.tat === 'schmuggel') kennt.set(k.id, k);
  const folgt = (k) => (k.tat === 'schmuggel' || I.rolle === 'fremder' ? 'Also ein Ganove!' : 'Also ein Ganove oder der Fremde.');
  klapp($('akte'), 'Deine Rolle und Tasche (geheim)', `<div style="display:flex;gap:.8rem;align-items:center"><div class="bild" style="width:4rem;height:4rem;flex:none">${ROLLENBILD[I.rolle]()}</div><div><h2>${R.name}</h2><span class="rollenmarke" style="--f:${R.farbe}">${{ gesetz: 'Team Gesetz', bande: 'Team Bande', fremder: 'Allein' }[R.team]}</span></div></div><p>${R.du(regelWerte())}</p><h3 style="margin-top:.9rem">In deiner Satteltasche: ${I.tasche ? T.goldText(I.tasche) + ' ' + Z.gold : 'nichts'}</h3>${kennt.size ? `<h3 style="margin-top:.9rem">Das weißt du sicher</h3><ul>${[...kennt.values()].map((k) => `<li>${wer(k.id)} hat in Nacht ${k.runde} ${ORTE[k.ort].wo} ${k.wie === 'partner' ? 'mit dir ' : ''}${k.tat === 'raub' ? 'gestohlen' : 'geschmuggelt'}. ${folgt(k)}</li>`).join('')}</ul>` : ''}<ul style="color:var(--tinte2)">${R.tipps.map((t) => `<li>${t}</li>`).join('')}</ul>`, Z.auge);
}

/* ---------------- Kleine Karte ---------------- */
function karte(ziele, wahl) {
  const punkte = {}; for (const p of S.spieler) (punkte[p.ort] = punkte[p.ort] || []).push(p);
  const zug = WEGE.map(([a, b]) => { const [x, y] = ORTE[a].mini, [u, z] = ORTE[b].mini; return `M${x} ${y}L${u} ${z}`; }).join('');
  return `<svg class="karte" viewBox="0 0 100 102" role="group" aria-label="Karte von Rostwasser"><path class="wegrand" d="${zug}"/><path class="weg" d="${zug}"/>${Object.entries(ORTE).map(([id, o]) => {
    const [x, y] = o.mini, geht = ziele.includes(id), l = punkte[id] || [];
    return `<g class="ort ${o.art} ${geht ? 'geht' : ''} ${wahl === id ? 'an' : ''}" ${geht ? `data-tu="ort" data-ort="${id}"` : ''}>${geht ? `<circle cx="${x}" cy="${y}" r="9" fill="transparent"/><circle class="puls" cx="${x}" cy="${y}" r="4.800"/>` : ''}<circle class="p" cx="${x}" cy="${y}" r="${geht ? 4.6 : 3.4}"/>${l.map((p, i) => `<g><circle cx="${x + (i - (l.length - 1) / 2) * 4.4}" cy="${y - 6.8}" r="2.500" fill="${FIGUREN[p.figur].farbe}" stroke="${p.id === I.id ? '#000' : '#fff'}" stroke-width="${p.id === I.id ? 0.9 : 0.6}"/></g>`).join('')}<text x="${x}" y="${y + 9.2}">${o.name}</text>${o.art === 'lager' ? `<text class="gold" x="${x}" y="${y + 1.5}">${S.gold[id]}</text>` : ''}</g>`;
  }).join('')}</svg>`;
}
const erreichbar = (o) => { const l = REICHWEITE[o].filter((x) => ORTE[x].art !== 'ort').map((x) => (ORTE[x].art === 'lager' ? `${ORTE[x].name} (${S.gold[x]} Gold)` : `${ORTE[x].name} (Fluchtweg)`)); return l.length ? 'Von dort erreichst du: ' + l.join(', ') + '.' : 'Von dort erreichst du kein Gold und keinen Fluchtweg.'; };

/* ------------------------------------------------------------------
   Die Phasen
------------------------------------------------------------------ */
const leinwand = (t, u) => () => ({ t: schau(Z.auge, t, u) });
const PHASE = {
  rollen() {
    if (I.wahl) return { t: `<div class="papier fertig"><div class="haken">${Z.haken}</div><h2>Alles klar!</h2><p>Merk dir gut, wer du bist. Nachsehen kannst du später jederzeit unter „Deine Rolle“.</p></div>` };
    return { t: w.auf ? rollenkarte() : `<button class="rueckseite" data-tu="aufdecken"><div>${Z.stern}<div>Deine geheime Rolle</div><p style="font:italic 1rem/1.3 var(--schrift)">Halte das Handy so, dass niemand mitliest.<br>Dann hier tippen.</p></div></button>`, knopf: { text: w.gesehen ? 'Verstanden' : 'Erst die Karte aufdecken', aus: !w.gesehen, tun: () => waehle({ gesehen: true }) } };
  },
  tag() {
    if (I.wahl) return { t: fertig(I.wahl.ort === I.ort ? `Du bleibst ${ORTE[I.ort].wo}.` : `Du gehst ${ORTE[I.wahl.ort].wohin}.`) };
    const ziel = w.ort, dort = (o) => S.spieler.filter((p) => p.ort === o && p.id !== I.id);
    return {
      t: `<div class="papier"><h1>Wohin gehst du?</h1><p>Bleib stehen oder geh einen Weg weit. Alle ziehen gleichzeitig.</p>${karte(I.ziele, ziel)}<div class="wahl">${I.ziele.map((o) => option(ziel === o, `data-tu="ort" data-ort="${o}"`, `${ORTE[o].art === 'lager' ? Z.gold : Z.weg}<div><b>${o === I.ort ? 'Hier bleiben: ' : ''}${ORTE[o].name}</b><small>${erreichbar(o)}${ORTE[o].art !== 'ort' ? ' Hier kannst du Wache halten.' : ''}${dort(o).length ? ` Jetzt dort: ${dort(o).map((p) => name(p.id)).join(', ')}.` : ''}</small></div>`)).join('')}</div></div>`,
      knopf: { text: !ziel ? 'Wähle ein Ziel' : ziel === I.ort ? 'Hier bleiben' : ORTE[ziel].wohin[0].toUpperCase() + ORTE[ziel].wohin.slice(1) + ' gehen', aus: !ziel, tun: () => waehle({ ort: ziel }) },
    };
  },
  bewegung: leinwand('Alle sind unterwegs', 'Schau auf die Leinwand: Wer geht wohin?'),
  haft() {
    if (I.rolle !== 'sheriff') { const nah = S.verhaftbar.includes(I.id); return { t: schau(Z.haftbefehl, `Sheriff ${name(S.sheriff)} überlegt …`, nah ? '<b>Du stehst in Reichweite!</b> Bleib ganz ruhig.' : 'Dich kann der Sheriff heute nicht verhaften. Du stehst zu weit weg oder kommst gerade erst frei.') }; }
    if (I.wahl) return { t: fertig(I.wahl.wen ? `Haftbefehl gegen ${name(I.wahl.wen)}` : 'Heute wird niemand verhaftet.') };
    return {
      t: `<div class="papier"><h1>Jemanden verhaften?</h1><p>Die Satteltasche wird vor allen geöffnet, und die Person verpasst die Nacht. Du hast noch <b>${S.haftbefehle} ${S.haftbefehle === 1 ? 'Haftbefehl' : 'Haftbefehle'}</b> für das ganze Spiel.</p><div class="wahl">${I.verhaftbar.map((id) => option(w.wen === id, `data-tu="wen" data-id="${id}"`, `${bild(id)}<div><b>${name(id)}</b><small>steht ${ORTE[finde(id).ort].wo}</small></div>`)).join('')}${option(w.wen === null, 'data-tu="wen" data-id=""', `${Z.haken}<div><b>Niemanden</b><small>Haftbefehl aufheben für später</small></div>`)}</div></div>`,
      knopf: { text: w.wen === undefined ? 'Bitte wählen' : w.wen ? `${name(w.wen)} verhaften` : 'Niemanden verhaften', aus: w.wen === undefined, tun: () => waehle({ wen: w.wen }) },
    };
  },
  verhaftung() { const a = heute().haft; return { t: a.wen === I.id ? schau(Z.gitter, 'Du bist verhaftet!', 'Deine Satteltasche wird geöffnet. Diese Nacht verbringst du im Gefängnis, morgen bist du wieder frei.') : schau(Z.auge, `${name(a.wen)} wird verhaftet!`, 'Schau auf die Leinwand: Was ist in der Tasche?') }; },
  nacht() {
    if (I.haft) return { t: schau(Z.gitter, 'Du sitzt im Gefängnis', 'Heute Nacht kannst du nichts tun. Hör gut zu, ob jemand nervös wird. Morgen bist du wieder frei.') };
    const text = (x) => { const o = x.ziel && ORTE[x.ziel]; return { raub: `Du stiehlst ${o?.wo}.`, schmuggel: `Du schmuggelst dein Gold ${o?.ueber}.`, wache: `Du hältst ${ORTE[I.ort].wo} Wache.`, schlaf: 'Du legst dich schlafen.' }[x.art]; };
    // Nach dem Festlegen steht nicht groß da, was man tut – der Nachbar schaut vielleicht zu
    if (I.wahl) return { t: fertig(w.zeigen ? text(I.wahl) : 'Festgelegt. Pssst!') + `<button class="knopf klein leise" style="width:100%;margin-top:.6rem" data-tu="zeigen">${w.zeigen ? 'Wieder verstecken' : 'Was hatte ich gewählt?'}</button>` };
    const gewaehlt = w.art && (w.art === 'schlaf' || w.ziel);
    return {
      t: `<div class="papier"><h1>Was tust du heute Nacht?</h1><p>Du bist ${ORTE[I.ort].wo}. In deiner Satteltasche: <b>${I.tasche ? T.goldText(I.tasche) : 'kein Gold'}</b>.</p><div class="wahl">${Object.entries(T.AKTIONEN).map(([art, a]) => {
        const n = I.nacht[art], geht = art === 'schlaf' || n.ziele.length > 0, an = w.art === art, z = { raub: Z.maske, schmuggel: Z.wagen, wache: Z.laterne, schlaf: Z.schlaf }[art];
        const ort = (o) => (art === 'raub' ? `${ORTE[o].name} (${S.gold[o]} Gold)` : ORTE[o].name);
        return option(an, `data-tu="art" data-art="${art}"`, `${z}<div style="flex:1"><b>${a.knopf}${geht && n.ziele.length === 1 && art !== 'schlaf' ? ': ' + ort(n.ziele[0]) : ''}</b><small>${geht ? a.satz : n.grund}</small></div>`, !geht) + (an && n.ziele.length > 1 ? `<div class="ziele">${n.ziele.map((o) => `<button class="ziel ${w.ziel === o ? 'an' : ''}" data-tu="ziel" data-ort="${o}">${ort(o)}</button>`).join('')}</div>` : '');
      }).join('')}</div></div>`,
      knopf: { text: !w.art ? 'Bitte wählen' : !gewaehlt ? 'Wo?' : 'So mache ich es', aus: !gewaehlt, tun: () => waehle({ art: w.art, ziel: w.ziel }) },
    };
  },
  daemmerung: leinwand('Der Morgen graut', 'Schau auf die Leinwand: Was ist letzte Nacht passiert?'),
  morgen() {
    const l = I.briefe[I.briefe.length - 1], sh = I.rolle === 'sheriff';
    if (I.wahl) { const a = I.wahl.anzeige; return { t: sh ? `<div class="papier fertig"><div class="haken">${Z.haken}</div><h2>Gelesen</h2><p>Gleich kommen die Anzeigen auf die Leinwand.</p></div>` : fertig(a ? `Du zeigst ${name(a.wen)} an: ${heute().ereignisse.find((e) => e.ort === a.ort)?.art === 'raub' ? 'Stehlen' : 'Schmuggeln'} ${ORTE[a.ort].wo}.` : 'Du zeigst niemanden an.') }; }
    if (!w.brief) return { t: `<div class="papier"><h1>Ein Brief für dich</h1><p>Darin steht, was du letzte Nacht erlebt hast. Nur du darfst ihn lesen!</p><button class="umschlag" data-tu="brief">${Z.brief}<div>Brief öffnen<small>Vorsicht, neugierige Nachbarn!</small></div></button></div>`, knopf: { text: 'Erst den Brief lesen', aus: true } };
    const briefe = l.eintraege.map((b) => { const x = T.brief(b, name, I.rolle, S.sheriff); return `<div class="brief ${x.wichtig ? 'wichtig2' : ''}"><h3>${x.titel}</h3><p>${x.text}</p></div>`; }).join('');
    if (sh) return { t: `<div class="papier"><h1>Dein Brief</h1>${briefe}<p class="hinweis">Die anderen können jetzt jemanden bei dir anzeigen. Gleich siehst du alle Anzeigen auf der Leinwand.</p></div>`, knopf: { text: 'Gelesen', tun: () => waehle({ anzeige: null }) } };
    const taten = I.anzeigbar, a = w.anzeige;
    return {
      t: `<div class="papier"><h1>Dein Brief</h1>${briefe}</div><div class="papier" style="margin-top:.7rem"><h2>Willst du jemanden anzeigen?</h2>${taten.length ? `<p>Das darf wahr sein oder gelogen. Alle sehen es auf der Leinwand.</p>${taten.map((t) => `<h3 style="margin-top:.9rem">${t.art === 'raub' ? 'Stehlen' : 'Schmuggeln'} ${ORTE[t.ort].wo}${t.erfolg ? '' : ' (vereitelt)'}</h3><div class="ziele">${t.wen.map((id) => `<button class="ziel ${a && a.ort === t.ort && a.wen === id ? 'an' : ''}" data-tu="anzeige" data-ort="${t.ort}" data-id="${id}">${wer(id)}</button>`).join('')}</div>`).join('')}` : '<p>Heute gibt es niemanden anzuzeigen.</p>'}</div>`,
      knopf: { text: a ? `${name(a.wen)} anzeigen` : taten.length ? 'Niemanden anzeigen' : 'Weiter', tun: () => waehle({ anzeige: a || null }) },
    };
  },
  anzeigen: leinwand('Die Anzeigen', 'Schau auf die Leinwand: Wer zeigt wen an? Und wer lügt?'),
  ankunft: leinwand('Der Zug kommt!', 'Schau auf die Leinwand. Gleich darf der Sheriff eine Person durchsuchen.'),
  showdown() {
    if (I.rolle !== 'sheriff') return { t: schau(Z.zug, 'Der Zug ist da!', `Sheriff ${name(S.sheriff)} darf jetzt eine Person durchsuchen. ${I.tasche >= S.fremderBraucht && I.rolle === 'fremder' ? '<b>Bleib ruhig. Dreh dich nicht um.</b>' : ''}`) };
    if (I.wahl) return { t: fertig(`Du durchsuchst ${name(I.wahl.wen)}.`) };
    return { t: `<div class="papier"><h1>Wen durchsuchst du?</h1><p>Die Bande hat es nicht geschafft. Aber der Fremde ist noch in der Stadt! Hat er ${S.fremderBraucht} Gold und du erwischst ihn nicht, gewinnt er allein.</p><div class="wahl">${S.spieler.filter((p) => p.id !== I.id).map((p) => option(w.wen === p.id, `data-tu="wen" data-id="${p.id}"`, `${bild(p.id)}<div><b>${name(p.id)}</b>${p.marken.length ? `<small>${p.marken.map((x) => `Tag ${x.runde}: ${{ leer: 'leere Tasche', gold: 'Gold in der Tasche', raub: 'beim Stehlen ertappt', schmuggel: 'beim Schmuggeln ertappt' }[x.art]}`).join(', ')}</small>` : ''}</div>`)).join('')}</div></div>`, knopf: { text: w.wen ? `${name(w.wen)} durchsuchen` : 'Bitte wählen', aus: !w.wen, tun: () => waehle({ wen: w.wen }) } };
  },
  durchsuchung() { return S.ergebnis.durchsucht.id === I.id ? { t: schau(Z.tasche, 'Du wirst durchsucht!', 'Alle schauen in deine Satteltasche.') } : { t: schau(Z.auge, `${name(S.ergebnis.durchsucht.id)} wird durchsucht`, 'Schau auf die Leinwand!') }; },
  ende() {
    const g = S.ergebnis, o = g.orden.find((x) => x.id === I.id);
    return {
      t: `<div class="papier sieg ${I.gewonnen ? 'ja' : ''}"><h1>${I.gewonnen ? 'Gewonnen!' : 'Verloren'}</h1><h2 style="margin-top:.4rem">${T.SIEG[g.sieger].titel}</h2><p>${T.SIEG[g.sieger].text(S)}</p>${o ? `<p><b>${o.titel}:</b> ${o.text}</p>` : ''}</div><div class="papier" style="margin-top:.7rem"><h2>Wer war wer?</h2><div class="zeilen">${S.spieler.map((p) => { const R = T.ROLLEN[p.rolle]; return `<div class="zeile">${bild(p.id)}<div><b>${name(p.id)}</b></div><span class="rollenmarke rechts" style="--f:${R.farbe}">${R.name}</span></div>`; }).join('')}</div></div>
        <div class="papier" style="margin-top:.7rem"><h2>So war es wirklich</h2>${S.chronik.map((r) => `<div class="nachtblock"><h3>Nacht ${r.nr}</h3><ul>${S.spieler.map((p) => `<li>${wer(p.id)} ${T.wahrheit(r.taten[p.id])}.</li>`).join('')}</ul></div>`).join('')}</div>`,
      knopf: I.leitung ? { text: 'Noch eine Partie', tun: () => befehl('nochmal') } : null,
    };
  },
};

/* ------------------------------------------------------------------
   Aufklappbares: Notizbuch, Regeln, Spielleitung
------------------------------------------------------------------ */
function notizen() {
  if (!S || S.phase === 'ende' || !S.chronik.some((r) => r.fertig || (r.haft && r.haft.wen))) { html($('notizen'), ''); return; }
  const verdeckt = S.phase === 'daemmerung' || (S.phase === 'morgen' && !w.brief && !I.wahl);
  const l = [...S.chronik].reverse().map((r) => {
    const neu = r === heute(), z = [];
    if (r.haft && r.haft.wen && !(neu && S.phase === 'verhaftung')) z.push(`Tag: ${wer(r.haft.wen)} wurde verhaftet, ${r.haft.gold ? T.goldText(r.haft.gold) + ' in der Tasche' : 'Tasche leer'}.`);
    if (r.fertig && !(neu && verdeckt)) {
      const b = I.briefe.find((x) => x.runde === r.nr); for (const e of b ? b.eintraege : []) z.push(`<b>Du:</b> ${T.brief(e, name, I.rolle, S.sheriff).text}`);
      if (!r.ereignisse.length) z.push('Zeitung: nichts passiert.');
      for (const e of r.ereignisse) z.push(`Zeitung: ${ORTE[e.ort].name}, ${e.ertappt.length ? 'ertappt: ' + e.ertappt.map((x) => wer(x.id)).join(', ') : (e.erfolg ? T.goldText(e.menge) + (e.art === 'raub' ? ' gestohlen' + (e.menge > 1 ? ' (mindestens zwei Diebe)' : '') : ' hinausgeschmuggelt') : 'vereitelt') + '. In der Nähe: ' + e.verdacht.map(wer).join(', ')}.`);
      for (const a of r.anzeigen || []) z.push(`Anzeige: ${wer(a.von)} gegen ${wer(a.wen)} (${ORTE[a.ort].name}), ${a.dort ? 'stand selbst dort' : 'stand nicht dort'}.`);
    }
    return z.length ? `<div class="nachtblock"><h3>Tag und Nacht ${r.nr}</h3><ul>${z.map((x) => `<li>${x}</li>`).join('')}</ul></div>` : '';
  }).join('');
  klapp($('notizen'), 'Notizbuch', l, Z.zeitung);
}
function regeln() {
  const v0 = S ? regelWerte() : { ...M.vorschau, fremderBraucht: 3 }, d = $('regeln').querySelector('details'), auf = new Set([...document.querySelectorAll('#regeln .regel[open]')].map((x) => x.dataset.r));
  const jetzt = S && { tag: 'tag', haft: 'haft', nacht: 'nacht', morgen: 'morgen', showdown: 'ende' }[S.phase];
  const t = T.regeln(v0).map((r) => `<details class="regel" data-r="${r.id}"><summary>${r.titel}${r.id === jetzt ? ' <span class="rollenmarke" style="--f:var(--rost)">jetzt dran</span>' : ''}</summary>${(r.text || []).map((x) => `<p>${x}</p>`).join('')}${r.punkte ? '<ul>' + r.punkte.map((x) => `<li>${x}</li>`).join('') + '</ul>' : ''}</details>`).join('');
  if ($('regeln')._r === t) return; $('regeln')._r = t; const offen = d?.open; klapp($('regeln'), 'Spielregeln', t, Z.buch); if (offen) $('regeln').firstElementChild.open = true;
  for (const x of document.querySelectorAll('#regeln .regel')) x.open = offen ? auf.has(x.dataset.r) : x.dataset.r === (jetzt || 'worum');
}
const reihe = (n, werte, jetzt) => `<div class="reihe">${werte.map(([x, t]) => `<button data-tu="option" data-name="${n}" data-wert='${JSON.stringify(x)}' class="${x === jetzt ? 'an' : ''}">${t}</button>`).join('')}</div>`;
function leitung() {
  if (!I.leitung) { html($('leitung'), ''); return; }
  const o = M.optionen, vs = M.vorschau, knopf = (b, t, mehr = '') => `<button class="knopf klein leise" style="width:100%;margin-top:.5rem" data-tu="befehl" data-b="${b}" ${mehr}>${t}</button>`;
  const tempo = `<h3 style="margin-top:.8rem">Bedenkzeit</h3>${reihe('tempo', [['gemuetlich', 'Gemütlich'], ['normal', 'Normal'], ['flott', 'Flott'], ['ohne', 'Ohne Uhr']], o.tempo)}`;
  const weg = S ? M.leute.filter((p) => !p.da) : [];
  klapp($('leitung'), 'Spielleitung', !S ? `<h3>Mitspieler</h3>${knopf('botDazu', 'Computer-Mitspieler dazu')}${tempo}<h3 style="margin-top:.9rem">Länge</h3>${reihe('laenge', [['kurz', '6 Tage'], ['normal', '8 Tage']], o.laenge)}<h3 style="margin-top:.9rem">Die Bande hat es …</h3>${reihe('schwierig', [[-1, 'leichter'], [0, 'normal'], [1, 'schwerer']], o.schwierig)}<h3 style="margin-top:.9rem">Wer ist Sheriff?</h3><select data-option="sheriff" style="margin-top:.35rem"><option value="">Der Zufall entscheidet</option>${M.leute.map((p) => `<option value="${p.id}" ${o.sheriff === p.id ? 'selected' : ''}>${h(p.name)}</option>`).join('')}</select><p class="hinweis">Mit ${vs.fuer} Spielern: ${vs.ziel} Gold in ${vs.runden} Tagen, ${vs.haftbefehle} Haftbefehle.</p>${knopf('regeln', M.regelnOffen ? 'Regeln auf der Leinwand schließen' : 'Regeln auf der Leinwand zeigen')}`
    : `${M.wiederhergestellt ? knopf('weiterspielen', 'Angefangene Partie weiterspielen') : ''}${S.phase !== 'ende' ? knopf('pause', M.pause ? 'Pause beenden' : 'Pause') + knopf('weiter', 'Nicht länger warten: weiter', 'data-frage="Wer noch nichts gewählt hat, tut dann nichts. Weiter?"') : ''}${knopf('regeln', M.regelnOffen ? 'Regeln auf der Leinwand schließen' : 'Regeln auf der Leinwand zeigen')}${weg.map((p) => knopf('computerUebernimmt', `Computer spielt für ${h(p.name)} weiter`, `data-id="${p.id}"`)).join('')}${tempo}`, Z.krone);
}

/* ------------------------------------------------------------------
   Tippen
------------------------------------------------------------------ */
// Eigene Rückfragen statt der Fenster des Browsers: Die lassen sich unterdrücken, und dann passiert beim Tippen nichts
function frage(titel, text, ja, tun, eingabe) {
  const f = $('frage'), zu = () => { f.hidden = true; f.innerHTML = ''; };
  f.innerHTML = `<form class="papier" role="dialog" aria-modal="true" aria-label="${titel}"><h1>${titel}</h1>${text ? `<p>${text}</p>` : ''}${eingabe === undefined ? '' : `<input type="text" maxlength="14" autocomplete="off" value="${h(eingabe)}">`}<button class="knopf" type="submit">${ja}</button><button class="knopf leise" type="button">Zurück</button></form>`;
  f.hidden = false; const feld = f.querySelector('input');
  f.firstElementChild.addEventListener('submit', (e) => { e.preventDefault(); const wert = feld?.value; zu(); tun(wert); });
  f.querySelector('button[type=button]').addEventListener('click', zu); (feld || f.querySelector('.knopf')).focus({ preventScroll: true });
}
const TU = {
  fertig() { const p = !S ? tisch() : PHASE[S.phase](); if (p.knopf && !p.knopf.aus) { summt(25); p.knopf.tun(); } },
  aendern() { senden({ t: 'zurueck' }); },
  figur(d) { anmeldung.figur = Number(d.n); anmelden(); }, figurwechsel(d) { senden({ t: 'aendern', figur: Number(d.n) }); },
  umbenennen() { frage('Wie heißt du?', '', 'Übernehmen', (n) => { if (n) senden({ t: 'aendern', name: n }); }, I.name); }, verlassen() { frage('Tisch verlassen?', 'Du kannst dich danach neu anmelden.', 'Verlassen', () => senden({ t: 'verlassen' })); },
  abbrechen() { frage('Partie abbrechen?', 'Das gilt für alle! Ihr kommt zurück an den Tisch und könnt neu starten.', 'Ja, abbrechen', () => befehl('abbrechen')); },
  uebernehmen(d) { senden({ t: 'uebernehmen', id: d.id }); },
  zeigen() { w.zeigen = !w.zeigen; }, aufdecken() { w.auf = w.gesehen = true; }, zudecken() { w.auf = false; }, brief() { w.brief = true; summt(20); },
  ort(d) { w.ort = d.ort; }, wen(d) { w.wen = d.id || null; }, ziel(d) { w.ziel = d.ort; }, art(d) { if (w.art !== d.art) { w.art = d.art; const z = I.nacht[d.art].ziele; w.ziel = z.length === 1 ? z[0] : null; } },
  anzeige(d) { w.anzeige = w.anzeige && w.anzeige.ort === d.ort && w.anzeige.wen === d.id ? null : { ort: d.ort, wen: d.id }; },
  befehl(d) { const los = () => befehl(d.b, d.id ? { id: d.id } : {}); if (d.frage) frage('Sicher?', d.frage, 'Ja', los); else los(); }, option(d) { befehl('option', { name: d.name, wert: JSON.parse(d.wert) }); },
};
document.addEventListener('click', (e) => { wachBleiben(); const b = e.target.closest('[data-tu]'); if (!b || b.disabled || !TU[b.dataset.tu]) return; TU[b.dataset.tu](b.dataset); zeichnen(); });
document.addEventListener('change', (e) => { if (e.target.dataset.option) befehl('option', { name: e.target.dataset.option, wert: e.target.value || null }); });

let meldeUhr; function melde(t) { const m = $('meldung'); m.textContent = t; m.classList.add('da'); clearTimeout(meldeUhr); meldeUhr = setTimeout(() => m.classList.remove('da'), 3600); }

/* ---------------- Bildschirm wach halten ---------------- */
// Über https gibt es dafür eine Schnittstelle. Im Heim-WLAN (http) hilft ein winziges stummes Video.
let wach = null, film = null;
if (!navigator.wakeLock) fetch('handy/wach.mp4').then((r) => r.blob()).then((b) => new Promise((f) => { const l = new FileReader(); l.onload = () => f(l.result); l.readAsDataURL(b); })).then((daten) => {
  film = document.createElement('video'); film.playsInline = true; film.loop = true; film.setAttribute('playsinline', ''); film.setAttribute('aria-hidden', 'true');
  film.style.cssText = 'position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:.01;pointer-events:none'; film.src = daten; document.body.append(film);
  film.addEventListener('timeupdate', () => { if (film.currentTime > 8) film.currentTime = 0.1; });   // nie bis zum Ende laufen lassen, sonst schläft das iPhone ein
}).catch(() => {});
async function wachBleiben() {
  if (!I) return;
  if (navigator.wakeLock) { if (wach) return; try { wach = await navigator.wakeLock.request('screen'); wach.addEventListener('release', () => { wach = null; }); } catch (e) {} return; }
  if (film && film.paused) film.play().catch(() => {});
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && (wach === null || film?.paused)) wachBleiben(); });

/* ------------------------------------------------------------------
   Verbindung
------------------------------------------------------------------ */
let nachspiel = false;
const v = new Verbindung(() => ({ t: 'handy', schluessel }), (m) => {
  if (m.t === 'stand') {
    if (NETZ && !M) try { localStorage.setItem('rostwasser-code', JSON.stringify({ code: CODE, zeit: Date.now() })); } catch (e) {}   // für die Startseite
    const vorher = I; M = m; S = m.spiel; I = m.ich; if (!vorher && I) { for (const id of ['haupt', 'regeln']) { $(id)._t = null; $(id)._r = null; } window.scrollTo(0, 0); }
    if (M.uhr.nachspiel && !nachspiel && I?.dran && !I.wahl) { summt([200, 90, 200]); melde('Die Zeit ist um. Bitte wähle jetzt!'); } nachspiel = M.uhr.nachspiel; zeichnen();
  } else if (m.t === 'willkommen') { schluessel = m.schluessel; merke(schluessel); } else if (m.t === 'raus') { schluessel = null; merke(null); I = null; $('haupt')._t = null; if (M) { M.ich = null; zeichnen(); } } else if (m.t === 'fehler') melde(m.text);
}, (da, grund) => {
  verbunden = da; stoerung = da ? '' : grund && grund !== 'neu' && grund !== 'selbst' ? grund : stoerung;
  if (M) { kopf(); if (I) warten(); } else if (NETZ && stoerung) ohneTisch();
}, NETZ ? () => new FunkLeitung(CODE) : undefined);
