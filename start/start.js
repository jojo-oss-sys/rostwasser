// Startseite im Internet: Tischcode eingeben oder die Leinwand öffnen. Dazu die Spielregeln zum Aufklappen.
import { codeLesen, CODE_LAENGE } from '../gemeinsam/funk.js?v=47b709c2ad';
import { VORGABEN, BESETZUNG, LAENGEN, FREMDER_BRAUCHT } from '../regeln/spiel.js?v=47b709c2ad';
import { regeln } from '../gemeinsam/texte.js?v=47b709c2ad';

const $ = (id) => document.getElementById(id), feld = $('code');
const hin = (code) => { location.href = 'handy.html#' + code; };
const ausAdresse = codeLesen(location.hash);
if (ausAdresse) hin(ausAdresse);

// Zuletzt benutzter Tisch: nach dem Schließen der Seite schnell zurück
try { const d = JSON.parse(localStorage.getItem('rostwasser-code')); if (codeLesen(d?.code) && Date.now() - d.zeit < 5 * 3600 * 1000) feld.value = d.code; } catch (e) {}

feld.addEventListener('input', () => {
  const p = feld.selectionStart, t = feld.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, CODE_LAENGE);
  if (t !== feld.value) { feld.value = t; feld.setSelectionRange(p, p); }
  $('fehler').textContent = '';
});
$('formular').addEventListener('submit', (e) => {
  e.preventDefault();
  const code = codeLesen(feld.value);
  if (code) return hin(code);
  $('fehler').textContent = feld.value.length < CODE_LAENGE ? `Der Tischcode hat ${CODE_LAENGE} Buchstaben.` : 'Diesen Code gibt es nicht. Vokale kommen darin nie vor.';
  feld.focus();
});

const v = VORGABEN[5];
$('regeln').innerHTML = '<h2>Spielregeln</h2>' + regeln({ runden: LAENGEN.normal.runden, ziel: v.ziel, haftbefehle: v.haftbefehle, besetzung: BESETZUNG[5], fremderBraucht: FREMDER_BRAUCHT })
  .map((r, i) => `<details${i ? '' : ' open'}><summary>${r.titel}</summary>${(r.text || []).map((x) => `<p>${x}</p>`).join('')}${r.punkte ? '<ul>' + r.punkte.map((x) => `<li>${x}</li>`).join('') + '</ul>' : ''}</details>`).join('');
