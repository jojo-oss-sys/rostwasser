// Der Spieltisch: wer sitzt da, läuft eine Partie, wie lange ist noch Zeit?
// Hält Uhr, Computer-Mitspieler und Pausen – die Regeln selbst stehen in spiel.js.
// Läuft in Node und im Browser.
import { neuePartie, wartetAuf, eingabe, zuruecknehmen, weiter, oeffentlich, privat, istSzene, BESETZUNG, VORGABEN, LAENGEN, MIN_SPIELER, MAX_SPIELER } from './spiel.js?v=47b709c2ad';
import { botWahl } from './bots.js?v=47b709c2ad';

// Bedenkzeit je Phase in Sekunden (Tempo „normal“)
const ZEITEN = { rollen: 120, tag: 180, haft: 60, nacht: 75, morgen: 90, showdown: 120 };
const TEMPO = { gemuetlich: 1.6, normal: 1, flott: 0.6, ohne: 0 };
const NACHSPIEL = 20;            // so lange wird nach Ablauf noch gewartet, dann geht es ohne die Fehlenden weiter
// Szenen: die Leinwand meldet, wenn sie fertig ist. Meldet sie sich nicht, geht es nach dieser Zeit weiter.
const SZENE_MAX = { bewegung: 20, verhaftung: 30, daemmerung: 90, anzeigen: 60, ankunft: 45, durchsuchung: 60 };
const SZENE_OHNE_LEINWAND = 3;

const BOT_NAMEN = ['Kaktus-Karl', 'Rosi Rostig', 'Blech-Bill', 'Prärie-Paula', 'Doc Distel', 'Wüsten-Wilma', 'Staub-Toni', 'Oma Zunder'];
export const FIGUREN = 8;

const krypto = globalThis.crypto ?? (await import('node:crypto')).webcrypto;   // Node 18 kennt crypto noch nicht von selbst
const zufallstext = (bytes) => Array.from(krypto.getRandomValues(new Uint8Array(bytes)), (b) => b.toString(16).padStart(2, '0')).join('');
const kennung = () => zufallstext(5);
const schluessel = () => zufallstext(16);

export class Tisch {
  // melden(): Stand an alle Geräte schicken; istDa(id): ist das Handy verbunden?; leinwandDa(): schaut eine Leinwand zu?
  constructor({ melden = () => {}, istDa = () => true, leinwandDa = () => true, log = () => {}, faktor = 1 } = {}) {
    Object.assign(this, { melden, istDa, leinwandDa, log, faktor });
    this.leeren();
  }

  leeren() {
    this.uhrenAus();
    this.leute = [];             // { id, schluessel, name, figur, bot, leitung, ersatz }
    this.optionen = { tempo: 'normal', laenge: 'normal', schwierig: 0, sheriff: null };
    this.partie = null;
    this.uhr = { ende: null, gesamt: 0, nachspiel: false, rest: null };
    this.pause = false;
    this.wiederhergestellt = false;
    this.regelnOffen = false;    // Spielregeln groß auf der Leinwand (auch vom Handy der Spielleitung aus)
    this.partien = 0;
    this.abgebrochen = null;     // { partie, von }: die abgebrochene Partie, falls es ein Versehen war
  }

  /* ---------------- Wer sitzt am Tisch? ---------------- */
  person(id) { return this.leute.find((s) => s.id === id) || null; }
  mitSchluessel(k) { return (typeof k === 'string' && k && this.leute.find((s) => s.schluessel === k)) || null; }
  // Wer leitet gerade? Ist das Handy der Spielleitung weg, vertritt sie der nächste verbundene Mensch.
  leitungJetzt() {
    const da = (s) => !s.bot && this.istDa(s.id), l = this.leute.find((s) => s.leitung);
    return (l && da(l) ? l : this.leute.find(da)) || l || null;
  }
  freieFiguren() { const belegt = new Set(this.leute.map((s) => s.figur)); return Array.from({ length: FIGUREN }, (_, i) => i).filter((i) => !belegt.has(i)); }

  static name(roh) { return String(roh ?? '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14).trim(); }

  beitreten(rohName, figur) {
    const name = Tisch.name(rohName);
    if (!name) return { fehler: 'Bitte gib deinen Namen ein.' };
    const gleich = this.leute.find((s) => s.name.toLowerCase() === name.toLowerCase());
    if (gleich) {
      // Ersatz-Handy: denselben Namen eingeben übernimmt den Platz (nur wenn das alte Handy weg ist)
      if (!gleich.bot && !this.istDa(gleich.id)) return this.uebernehmen(gleich.id);
      return { fehler: 'Den Namen gibt es schon. Nimm einen anderen.' };
    }
    if (this.partie) return { fehler: 'Das Spiel läuft schon.' };
    if (this.leute.length >= MAX_SPIELER) {
      // Ein echter Mensch bekommt den Platz eines Computer-Mitspielers
      const bot = this.leute.map((s) => s.bot).lastIndexOf(true);
      if (bot < 0) return { fehler: 'Der Tisch ist voll (' + MAX_SPIELER + ' Spieler).' };
      this.leute.splice(bot, 1);
    }
    const frei = this.freieFiguren();
    const s = { id: kennung(), schluessel: schluessel(), name, figur: frei.includes(figur) ? figur : frei[0], bot: false, leitung: !this.leute.some((x) => x.leitung) };
    this.leute.push(s);
    this.log(name + ' ist dabei');
    return { person: s };
  }

  uebernehmen(id) {
    const s = this.person(id);
    if (!s) return { fehler: 'Diesen Platz gibt es nicht mehr.' };
    if (s.bot && !s.ersatz) return { fehler: 'Das ist ein Computer-Mitspieler.' };
    if (!s.bot && this.istDa(id)) return { fehler: s.name + ' ist gerade verbunden.' };
    s.schluessel = schluessel();
    this.zurueckgekehrt(s);
    this.log(s.name + ' spielt mit einem anderen Handy weiter');
    return { person: s };
  }

  // Handy wieder da: der Computer gibt den Platz zurück
  zurueckgekehrt(s) { if (s.ersatz) { s.bot = false; s.ersatz = false; } }

  aendern(id, { name, figur }) {
    const s = this.person(id);
    if (!s || this.partie) return 'Das geht nur vor dem Spiel.';
    if (name !== undefined) {
      const n = Tisch.name(name);
      if (!n) return 'Bitte gib deinen Namen ein.';
      if (this.leute.some((x) => x !== s && x.name.toLowerCase() === n.toLowerCase())) return 'Den Namen gibt es schon.';
      s.name = n;
    }
    if (figur !== undefined && figur !== s.figur) {
      const wer = this.leute.find((x) => x.figur === figur);
      if (!Number.isInteger(figur) || figur < 0 || figur >= FIGUREN) return 'Diese Figur gibt es nicht.';
      if (wer && !wer.bot) return 'Die Figur ist schon vergeben.';
      if (wer) wer.figur = s.figur;   // Computer-Mitspieler tauschen gern
      s.figur = figur;
    }
    return '';
  }

  entfernen(id) {
    const s = this.person(id);
    if (!s || this.partie) return false;
    this.leute = this.leute.filter((x) => x !== s);
    if (this.optionen.sheriff === id) this.optionen.sheriff = null;
    if (s.leitung) { const n = this.leute.find((x) => !x.bot); if (n) n.leitung = true; }
    this.log(s.name + ' ist raus');
    return true;
  }

  botDazu() {
    if (this.partie || this.leute.length >= MAX_SPIELER) return false;
    const name = BOT_NAMEN.find((n) => !this.leute.some((s) => s.name === n)) || 'Computer ' + (this.leute.length + 1);
    this.leute.push({ id: kennung(), schluessel: '', name, figur: this.freieFiguren()[0], bot: true, leitung: false });
    return true;
  }

  /* ---------------- Befehle der Spielleitung (Leinwand oder erstes Handy) ---------------- */
  // von: id des Spielers, der den Befehl gibt (null: die Leinwand)
  befehl(m, von = null) {
    const p = this.partie;
    switch (m.befehl) {
      case 'start': return this.starten();
      case 'option': return this.option(m.name, m.wert);
      case 'botDazu': return this.botDazu() ? '' : 'Mehr geht nicht.';
      case 'entfernen': return this.entfernen(m.id) ? '' : 'Das geht nur vor dem Spiel.';
      case 'leitungGeben': {
        const s = this.person(m.id);
        if (!s || s.bot) return 'Das geht nicht.';
        for (const x of this.leute) x.leitung = x === s;
        return '';
      }
      case 'regeln': this.regelnOffen = m.offen === undefined ? !this.regelnOffen : !!m.offen; return '';
      case 'pause': return this.pauseSetzen(m.an === undefined ? !this.pause : !!m.an);
      case 'weiter':
        if (!p || p.phase === 'ende') return 'Gerade gibt es nichts weiterzuschalten.';
        if (this.pause) this.pauseSetzen(false);
        this.naechstePhase();
        return '';
      case 'computerUebernimmt': {
        const s = this.person(m.id);
        if (!s || !p || s.bot || this.istDa(s.id)) return 'Das geht nur, wenn das Handy getrennt ist.';
        s.bot = true; s.ersatz = true;
        this.log('Der Computer spielt für ' + s.name + ' weiter');
        this.botsPlanen();
        return '';
      }
      case 'weiterspielen':
        if (this.wiederhergestellt) { this.wiederhergestellt = false; this.pauseSetzen(false); }
        return '';
      case 'nochmal': this.zurueckAnDenTisch(); return '';   // neue Partie mit denselben Leuten
      case 'abbrechen':   // geht in jeder Phase, auch in der Pause und mitten in einer Szene
        if (!p) return '';
        if (p.phase !== 'ende') this.abgebrochen = { partie: p, von: this.person(von)?.name || null };
        this.log('Partie abgebrochen' + (von ? ' von ' + this.person(von).name : ''));
        this.zurueckAnDenTisch();
        return '';
      case 'fortsetzen': {   // war ein Versehen: die abgebrochene Partie geht weiter, erst einmal in der Pause
        const a = this.abgebrochen;
        if (p || !a || !this.gleicheRunde(a.partie)) return 'Die Partie lässt sich nicht mehr fortsetzen.';
        this.abgebrochen = null; this.partie = a.partie; this.pause = true;
        if (istSzene(this.partie)) weiter(this.partie);
        if (this.partie.phase === 'ende') { this.pause = false; this.uhrStellen(0); } else this.uhrStarten();
        return '';
      }
      case 'allesNeu': this.leeren(); this.log('Alles auf Anfang'); return '';
    }
    return 'Unbekannter Befehl.';
  }

  zurueckAnDenTisch() {
    this.uhrenAus(); this.partie = null; this.pause = false; this.wiederhergestellt = false; this.regelnOffen = false;
    for (const s of this.leute) this.zurueckgekehrt(s);
    this.uhrStellen(0);
  }
  gleicheRunde(partie) { return partie.spieler.length === this.leute.length && partie.spieler.every((s) => this.person(s.id)); }

  option(name, wert) {
    if (this.partie && name !== 'tempo') return 'Das geht nur vor dem Spiel.';
    if (name === 'tempo' && Object.hasOwn(TEMPO, wert)) {
      this.optionen.tempo = wert;
      if (this.partie && !istSzene(this.partie) && this.partie.phase !== 'ende') this.uhrStarten();
      return '';
    }
    if (name === 'laenge' && Object.hasOwn(LAENGEN, wert)) { this.optionen.laenge = wert; return ''; }
    if (name === 'schwierig' && [-1, 0, 1].includes(wert)) { this.optionen.schwierig = wert; return ''; }
    if (name === 'sheriff' && (wert === null || this.person(wert))) { this.optionen.sheriff = wert; return ''; }
    return 'Diese Einstellung gibt es nicht.';
  }

  /* ---------------- Partie ---------------- */
  starten() {
    if (this.partie) return 'Es läuft schon eine Partie.';
    if (this.leute.length < MIN_SPIELER) return 'Es fehlen noch Mitspieler: mindestens ' + MIN_SPIELER + '. Computer-Mitspieler zählen mit.';
    this.partie = neuePartie(this.leute.map(({ id, name, figur }) => ({ id, name, figur })), { laenge: this.optionen.laenge, schwierig: this.optionen.schwierig, sheriff: this.optionen.sheriff });
    this.partien++;
    this.abgebrochen = null;
    this.pause = false; this.regelnOffen = false;
    this.log('Partie beginnt mit ' + this.leute.length + ' Spielern');
    this.phaseBeginnt();
    return '';
  }

  eingabe(id, m) {
    const p = this.partie;
    if (!p) return 'Es läuft keine Partie.';
    if (this.pause) return 'Gerade ist Pause.';
    if (m.nr !== undefined && m.nr !== p.nr) return '';   // gehörte noch zur vorigen Phase
    const fehler = eingabe(p, id, m.wahl);
    if (!fehler) this.pruefen();
    return fehler;
  }

  zurueck(id) {
    if (!this.partie || this.pause) return;
    if (zuruecknehmen(this.partie, id)) { clearTimeout(this.gleichWeiter); this.gleichWeiter = null; }
  }

  // Haben alle getippt? Dann nach einem Augenblick weiter (so sieht man den letzten Haken noch)
  pruefen() {
    const p = this.partie;
    if (!p || this.pause || istSzene(p) || p.phase === 'ende') return;
    if (wartetAuf(p).length) { this.botsPlanen(); return; }
    if (this.gleichWeiter) return;
    this.gleichWeiter = setTimeout(() => { this.gleichWeiter = null; this.naechstePhase(); this.melden(); }, 900 * this.faktor);
  }

  naechstePhase() {
    if (!this.partie || this.partie.phase === 'ende') return;
    this.uhrenAus();
    weiter(this.partie);
    this.phaseBeginnt();
  }

  phaseBeginnt() {
    const p = this.partie;
    this.log((p.runde ? 'Tag ' + p.runde + ': ' : '') + p.phase);
    if (istSzene(p)) {
      this.uhrStellen(0);
      const s = this.leinwandDa() ? SZENE_MAX[p.phase] : SZENE_OHNE_LEINWAND;
      this.szenenUhr = setTimeout(() => { this.naechstePhase(); this.melden(); }, s * 1000 * this.faktor);
    } else if (p.phase === 'ende') this.uhrStellen(0);
    else { this.uhrStarten(); this.pruefen(); }
  }

  // Die Leinwand hat die Szene fertig gezeigt
  szeneFertig(nr) {
    if (this.partie && this.partie.nr === nr && istSzene(this.partie)) { this.naechstePhase(); return true; }
    return false;
  }

  /* ---------------- Uhr ---------------- */
  uhrenAus() {
    for (const t of ['phasenUhr', 'szenenUhr', 'gleichWeiter']) { clearTimeout(this[t]); this[t] = null; }
    for (const b of Object.values(this.botUhren || {})) clearTimeout(b.uhr);
    this.botUhren = {};
  }

  uhrStellen(ms, gesamt = ms, nachspiel = false) {
    clearTimeout(this.phasenUhr); this.phasenUhr = null;
    this.uhr = { ende: ms ? Date.now() + ms : null, gesamt, nachspiel, rest: null };
  }

  uhrStarten() {
    const s = ZEITEN[this.partie.phase] * TEMPO[this.optionen.tempo] * 1000 * this.faktor;
    this.uhrStellen(s);
    if (!s) return;
    if (this.pause) { this.uhr.rest = s; this.uhr.ende = null; return; }
    this.phasenUhr = setTimeout(() => this.zeitUm(), s);
  }

  zeitUm() {
    if (!this.uhr.nachspiel) {
      const s = NACHSPIEL * 1000 * this.faktor;
      this.uhrStellen(s, s, true);
      this.phasenUhr = setTimeout(() => this.zeitUm(), s);
    } else {
      this.log('Zeit um, es fehlten: ' + wartetAuf(this.partie).map((id) => this.person(id).name).join(', '));
      this.naechstePhase();
    }
    this.melden();
  }

  pauseSetzen(an) {
    if (!this.partie || this.partie.phase === 'ende') { this.pause = false; return ''; }
    if (an === this.pause) return '';
    this.pause = an;
    if (istSzene(this.partie)) return '';      // Szenen laufen zu Ende, die nächste Phase wartet dann
    if (an) {
      const rest = this.uhr.ende ? Math.max(1000, this.uhr.ende - Date.now()) : null, { gesamt, nachspiel } = this.uhr;
      this.uhrenAus();
      this.uhr = { ende: null, gesamt, nachspiel, rest };
    } else {
      const { rest, gesamt, nachspiel } = this.uhr;
      if (rest) { this.uhrStellen(rest, gesamt, nachspiel); this.phasenUhr = setTimeout(() => this.zeitUm(), rest); }
      this.pruefen();
    }
    return '';
  }

  /* ---------------- Computer-Mitspieler ---------------- */
  botsPlanen() {
    const p = this.partie;
    if (!p || this.pause || istSzene(p) || p.phase === 'ende') return;
    const offen = wartetAuf(p);
    const menschen = offen.some((id) => !this.person(id).bot);
    for (const id of offen) {
      const s = this.person(id);
      if (!s.bot) continue;
      if (this.botUhren[id] && (menschen || this.botUhren[id].eilig)) continue;
      clearTimeout(this.botUhren[id]?.uhr);
      // Warten nur noch Computer: nicht trödeln. Nur der Computer-Sheriff darf sichtbar grübeln.
      const ms = p.phase === 'haft' || p.phase === 'showdown' ? 4000 + Math.random() * 3000 : menschen ? 2500 + Math.random() * 6000 : 500 + Math.random() * 1200;
      const nr = p.nr;
      const uhr = setTimeout(() => {
        delete this.botUhren[id];
        if (this.partie !== p || p.nr !== nr || this.pause || p.eingaben[id]) return;
        const fehler = eingabe(p, id, botWahl(oeffentlich(p), privat(p, id)));
        if (fehler) { this.log('Computer-Mitspieler: ' + fehler); return; }
        this.pruefen();
        this.melden();
      }, ms * this.faktor);
      this.botUhren[id] = { uhr, eilig: !menschen };
    }
  }

  /* ---------------- Was die Geräte zu sehen bekommen ---------------- */
  gemeinsam() {
    const leitung = this.leitungJetzt(), a = this.abgebrochen;
    const n = this.leute.length, passt = Math.max(MIN_SPIELER, Math.min(MAX_SPIELER, n)), v = VORGABEN[passt], l = LAENGEN[this.optionen.laenge];
    return {
      t: 'stand', zeit: Date.now(),
      leute: this.leute.map((s) => ({ id: s.id, name: s.name, figur: s.figur, bot: !!s.bot, ersatz: !!s.ersatz, leitung: s === leitung, da: !!s.bot || this.istDa(s.id) })),
      optionen: { ...this.optionen },
      grenzen: { min: MIN_SPIELER, max: MAX_SPIELER },
      vorschau: { fuer: passt, besetzung: BESETZUNG[passt], ziel: v.ziel + l.ziel + this.optionen.schwierig, runden: l.runden, haftbefehle: v.haftbefehle, gold: v.gold },
      uhr: { ...this.uhr }, pause: this.pause, regelnOffen: this.regelnOffen, wiederhergestellt: this.wiederhergestellt,
      abgebrochen: !this.partie && a && this.gleicheRunde(a.partie) ? { von: a.von, runde: a.partie.runde } : null,
      spiel: this.partie ? oeffentlich(this.partie) : null,
    };
  }

  fuerHandy(id) {
    const s = this.person(id);
    if (!s) return null;
    return { id: s.id, name: s.name, figur: s.figur, leitung: s === this.leitungJetzt(), ...(this.partie ? privat(this.partie, id) : {}) };
  }

  /* ---------------- Speichern (falls das Fenster aus Versehen zugeht) ---------------- */
  sichern() { return { fassung: 1, gespeichert: Date.now(), leute: this.leute, optionen: this.optionen, partie: this.partie, partien: this.partien }; }

  // auchTisch: auch ohne laufende Partie die Leute und Einstellungen zurückholen
  laden(d, auchTisch = false) {
    if (!d || d.fassung !== 1 || !Array.isArray(d.leute)) return false;
    const laeuft = !!d.partie && d.partie.fassung === 1 && d.partie.phase !== 'ende';
    if (!laeuft && !auchTisch) return false;
    this.leeren();
    Object.assign(this, { leute: d.leute, optionen: { ...this.optionen, ...d.optionen }, partien: d.partien || 1 });
    if (!laeuft) { for (const s of this.leute) this.zurueckgekehrt(s); return true; }
    this.partie = d.partie;
    this.wiederhergestellt = true;
    this.pause = true;
    if (istSzene(this.partie)) weiter(this.partie);   // die Szene ist längst vorbei
    if (this.partie.phase === 'ende') this.wiederhergestellt = this.pause = false; else this.uhrStarten();
    return true;
  }
}
