// Die Zentrale verbindet den Tisch mit den Geräten: Sie versteht, was Handys und Leinwand schicken,
// und meldet danach allen den neuen Stand. Sie läuft auf dem Laptop (server/server.js) genauso wie
// im Browser der Leinwand (leinwand/gastgeber.js, für das Spiel ohne eigenen Server).
//
// Ein Gerät ist { art: null | 'leinwand' | 'handy', wer: id | null, senden(m) }.
import { Tisch } from './tisch.js?v=47b709c2ad';

export class Zentrale {
  // zusatz(): Angaben nur für die Leinwand; gemeldet(): nach jeder Änderung (zum Sichern)
  constructor({ log = () => {}, faktor = 1, zusatz = () => ({}), gemeldet = () => {} } = {}) {
    Object.assign(this, { zusatz, gemeldet, geraete: new Set() });
    this.tisch = new Tisch({
      log, faktor, melden: () => this.allenSenden(),
      istDa: (id) => [...this.geraete].some((g) => g.wer === id),
      leinwandDa: () => [...this.geraete].some((g) => g.art === 'leinwand'),
    });
  }

  dazu(g) { g.art = null; g.wer = null; this.geraete.add(g); }
  weg(g) { if (this.geraete.delete(g) && g.art) this.allenSenden(); }

  standFuer(g, basis = this.tisch.gemeinsam()) {
    if (g.art === 'leinwand') return { ...basis, ...this.zusatz() };
    return { ...basis, ich: g.wer ? this.tisch.fuerHandy(g.wer) : null };
  }
  allenSenden() {
    const basis = this.tisch.gemeinsam();
    for (const g of this.geraete) if (g.art) g.senden(this.standFuer(g, basis));
    this.gemeldet();
  }

  rauswerfen(id) { for (const g of this.geraete) if (g.wer === id) { g.wer = null; g.senden({ t: 'raus' }); } }
  anmelden(g, person) {
    g.wer = person.id;
    this.tisch.zurueckgekehrt(person);
    g.senden({ t: 'willkommen', schluessel: person.schluessel });
  }

  nachricht(g, m) {
    if (!m || typeof m !== 'object' || typeof m.t !== 'string') return;
    const tisch = this.tisch, fehler = (text) => { if (text) g.senden({ t: 'fehler', text }); };
    switch (m.t) {
      case 'leinwand': g.art = 'leinwand'; break;
      case 'handy': {
        g.art = 'handy';
        const s = tisch.mitSchluessel(m.schluessel);
        if (s) this.anmelden(g, s); else if (m.schluessel) g.senden({ t: 'raus' });
        break;
      }
      case 'stand': if (g.art) g.senden(this.standFuer(g)); return;   // unterwegs ging etwas verloren
      case 'beitreten': case 'uebernehmen': {
        if (g.art !== 'handy' || g.wer) return;
        const r = m.t === 'beitreten' ? tisch.beitreten(m.name, m.figur) : tisch.uebernehmen(m.id);
        if (r.fehler) return fehler(r.fehler);
        this.anmelden(g, r.person);
        break;
      }
      case 'aendern': if (!g.wer) return; fehler(tisch.aendern(g.wer, m)); break;
      case 'verlassen': { const id = g.wer; if (id && tisch.entfernen(id)) this.rauswerfen(id); break; }
      case 'eingabe': if (!g.wer) return; fehler(tisch.eingabe(g.wer, m)); break;
      case 'zurueck': if (!g.wer) return; tisch.zurueck(g.wer); break;
      case 'szeneFertig': if (g.art !== 'leinwand' || !tisch.szeneFertig(m.nr)) return; break;
      case 'befehl': {
        const leinwand = g.art === 'leinwand', leitung = leinwand || (g.wer && tisch.leitungJetzt()?.id === g.wer);
        // Abbrechen darf jeder, der mitspielt, und zwar jederzeit. Es lässt sich ja zurücknehmen.
        if (!leitung && !(m.befehl === 'abbrechen' && g.wer)) return fehler('Das darf nur die Spielleitung.');
        if (m.befehl === 'allesNeu') for (const s of tisch.leute) this.rauswerfen(s.id);
        fehler(tisch.befehl(m, g.wer));
        if (m.befehl === 'entfernen' && !tisch.person(m.id)) this.rauswerfen(m.id);
        break;
      }
      default: return;
    }
    this.allenSenden();
  }
}
