// Funkverkehr übers Internet: verbindet Handys und Leinwand, wenn kein eigener Server läuft (GitHub Pages).
//
// Leinwand und Handys rufen denselben öffentlichen Vermittler an (MQTT über WebSocket) und tauschen dort
// Nachrichten aus. Der Tischcode aus dem QR-Code ist zugleich das Geheimnis: Aus ihm entstehen der Name des
// Kanals und der Schlüssel. Der Vermittler sieht also nur unlesbare Päckchen auf einem Kanal ohne Namen.
//
// Die Leinwand hört bei allen Vermittlern zu. Ein Handy ruft alle gleichzeitig an und bleibt bei dem, über den
// die Leinwand zuerst antwortet. Fällt einer aus, geht es von selbst über einen anderen weiter.
export const VERMITTLER = ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];

/* ------------------------------------------------------------------
   Tischcode: fünf Buchstaben ohne Vokale (gut lesbar, ergibt nie ein Wort)
------------------------------------------------------------------ */
const BUCHSTABEN = 'BCDFGHJKLMNPQRSTVWXZ';
export const CODE_LAENGE = 5;
export const neuerCode = () => Array.from(crypto.getRandomValues(new Uint32Array(CODE_LAENGE)), (x) => BUCHSTABEN[x % BUCHSTABEN.length]).join('');
export function codeLesen(text) {
  const c = String(text ?? '').toUpperCase().replace(/[^A-Z]/g, '');
  return c.length === CODE_LAENGE && [...c].every((b) => BUCHSTABEN.includes(b)) ? c : null;
}

/* ------------------------------------------------------------------
   Verschlüsseln (AES-GCM) und Einpacken
------------------------------------------------------------------ */
const ENC = new TextEncoder(), DEC = new TextDecoder();
const hex = (b) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
const zufallstext = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));

const ringe = new Map();   // Code → { thema, schluessel }, das Ableiten dauert absichtlich einen Moment
export function schluesselZu(code) {
  if (!ringe.has(code)) ringe.set(code, (async () => {
    const roh = await crypto.subtle.importKey('raw', ENC.encode(code), 'PBKDF2', false, ['deriveBits']);
    const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: ENC.encode('tischrunde-1876'), iterations: 200000 }, roh, 384));
    return { thema: hex(bits.subarray(32)), schluessel: await crypto.subtle.importKey('raw', bits.subarray(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']) };
  })());
  return ringe.get(code);
}

const KANN_PACKEN = (() => { try { return !!(new CompressionStream('deflate-raw') && new DecompressionStream('deflate-raw')); } catch (e) { return false; } })();
const durch = async (bytes, strom) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(strom)).arrayBuffer());
const GROESSTE = 512 * 1024;

export async function verpacken(ring, objekt, klein = false) {
  let daten = ENC.encode(JSON.stringify(objekt)); const packen = klein && KANN_PACKEN && daten.length > 600;
  if (packen) daten = await durch(daten, new CompressionStream('deflate-raw'));
  const innen = new Uint8Array(daten.length + 1); innen[0] = packen ? 1 : 0; innen.set(daten, 1);
  const iv = crypto.getRandomValues(new Uint8Array(12)), geheim = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, ring.schluessel, innen));
  const aus = new Uint8Array(12 + geheim.length); aus.set(iv); aus.set(geheim, 12);
  return aus;
}
export async function auspacken(ring, bytes) {   // null, wenn es nicht von diesem Tisch stammt
  if (bytes.length < 30 || bytes.length > GROESSTE) return null;
  try {
    const innen = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.subarray(0, 12) }, ring.schluessel, bytes.subarray(12)));
    const daten = innen[0] === 1 ? await durch(innen.subarray(1), new DecompressionStream('deflate-raw')) : innen.subarray(1);
    return JSON.parse(DEC.decode(daten));
  } catch (e) { return null; }
}

/* ------------------------------------------------------------------
   Ein Anruf bei einem Vermittler: der kleine Teil von MQTT 3.1.1, der hier gebraucht wird
------------------------------------------------------------------ */
const feld = (t) => { const b = ENC.encode(t); return [b.length >> 8, b.length & 255, ...b]; };
function paket(typ, kopf, inhalt = new Uint8Array(0)) {
  let n = kopf.length + inhalt.length; const laenge = [];
  do { const x = n % 128; n = Math.floor(n / 128); laenge.push(n ? x | 128 : x); } while (n);
  const p = new Uint8Array(1 + laenge.length + kopf.length + inhalt.length);
  p[0] = typ; p.set(laenge, 1); p.set(kopf, 1 + laenge.length); p.set(inhalt, 1 + laenge.length + kopf.length);
  return p;
}

class Anruf {
  // hoert: Kanal, auf dem wir zuhören; beiBereit(), beiPost(bytes), beiEnde()
  constructor(url, hoert, { beiBereit, beiPost, beiEnde }) {
    Object.assign(this, { url, beiEnde, bereit: false, vorbei: false, puffer: new Uint8Array(0), gehoert: Date.now() });
    this.frist = setTimeout(() => this.auflegen(), 12000);       // so lange darf das Verbinden dauern
    let ws;
    try { ws = this.ws = new WebSocket(url, 'mqtt'); } catch (e) { setTimeout(() => this.auflegen(), 0); return; }
    ws.binaryType = 'arraybuffer';
    ws.onopen = () => ws.send(paket(0x10, [...feld('MQTT'), 4, 2, 0, 90, ...feld('t' + zufallstext(10))]));
    ws.onclose = ws.onerror = () => this.auflegen();
    ws.onmessage = (e) => {
      this.gehoert = Date.now();
      const neu = new Uint8Array(e.data), p = new Uint8Array(this.puffer.length + neu.length); p.set(this.puffer); p.set(neu, this.puffer.length);
      let ab = 0;
      while (ab < p.length) {
        let i = ab + 1, laenge = 0, mal = 1, b, ganz = true;
        do { if (i >= p.length) { ganz = false; break; } b = p[i++]; laenge += (b & 127) * mal; mal *= 128; } while (b & 128);
        if (laenge > GROESSTE * 2) return this.auflegen();
        if (!ganz || p.length < i + laenge) break;
        const typ = p[ab] >> 4, inhalt = p.subarray(i, i + laenge); ab = i + laenge;
        if (typ === 2) { if (inhalt[1]) return this.auflegen(); ws.send(paket(0x82, [0, 1, ...feld(hoert), 0])); }
        else if (typ === 9) { if (inhalt[2] === 128) return this.auflegen(); clearTimeout(this.frist); this.bereit = true; beiBereit(); }
        else if (typ === 3) beiPost(inhalt.slice(2 + (inhalt[0] << 8) + inhalt[1]));
      }
      this.puffer = p.slice(ab);
    };
    this.puls = setInterval(() => {
      if (Date.now() - this.gehoert > 50000) return this.auflegen();   // Leitung ist tot, ohne dass es jemand gesagt hat
      if (ws.readyState === 1) ws.send(paket(0xC0, []));
    }, 20000);
  }
  funken(kanal, bytes) { if (!this.bereit || this.ws.readyState !== 1) return false; this.ws.send(paket(0x30, feld(kanal), bytes)); return true; }
  auflegen() {
    if (this.vorbei) return;
    this.vorbei = true; this.bereit = false; clearTimeout(this.frist); clearInterval(this.puls);
    try { if (this.ws.readyState === 1) this.ws.send(paket(0xE0, [])); this.ws.close(); } catch (e) {}
    this.beiEnde();
  }
}

/* ------------------------------------------------------------------
   Seite der Leinwand: hört bei allen Vermittlern zu und führt Buch über die Handys
------------------------------------------------------------------ */
const STILLE = 17000;    // so lange darf ein Handy schweigen (es meldet sich alle 6 Sekunden)
export class Funkmast {
  // dazu(g), weg(g): Handy kommt/geht; nachricht(g, m): Handy schickt etwas; zustand(n): bei so vielen Vermittlern verbunden
  constructor(code, { dazu, weg, nachricht, zustand = () => {} }, liste = VERMITTLER) {
    Object.assign(this, { code, dazu, weg, nachricht, zustand, handys: new Map(), anrufe: new Map(), aus: false });
    schluesselZu(code).then((ring) => { this.ring = ring; for (const url of liste) this.anrufen(url, 0); });
    this.uhr = setInterval(() => { for (const g of [...this.handys.values()]) if (Date.now() - g.gehoert > STILLE) this.verabschieden(g); }, 3000);
  }
  get bereit() { return [...this.anrufe.values()].filter((a) => a.bereit).length; }
  anrufen(url, versuch) {
    if (this.aus) return;
    let kette = Promise.resolve();   // der Reihe nach auspacken
    const a = new Anruf(url, this.ring.thema + '/l', {
      beiBereit: () => { versuch = 0; this.zustand(this.bereit); },
      beiPost: (bytes) => { kette = kette.then(() => auspacken(this.ring, bytes)).then((d) => { if (d && !this.aus) this.post(a, d); }).catch((e) => console.error(e)); },
      beiEnde: () => { this.zustand(this.bereit); if (!this.aus) setTimeout(() => this.anrufen(url, versuch + 1), Math.min(15000, 1000 * 2 ** versuch)); },
    });
    this.anrufe.set(url, a);
  }
  post(anruf, d) {
    if (typeof d.s !== 'string' || !/^[0-9a-f]{16}$/.test(d.s)) return;
    let g = this.handys.get(d.s);
    if (d.n === 'hallo') {
      if (!g) {
        if (this.handys.size >= 60) return;
        g = { s: d.s, url: anruf.url, packen: !!d.p, zahl: 0, kette: Promise.resolve(), stand: null, uhr: null, senden: (m) => this.senden(g, m) };
        this.handys.set(d.s, g); this.dazu(g);
      }
      g.gehoert = Date.now();
      return this.funken(g, { n: 'da' });
    }
    // Unbekannt (die Leinwand wurde neu geladen, oder das Handy hat zu lange geschlafen): bitte neu anmelden
    if (!g) { if (d.n !== 'tschuess') this.funken({ s: d.s, url: anruf.url, kette: Promise.resolve() }, { n: 'fremd' }); return; }
    g.gehoert = Date.now();
    if (d.n === 'ping') this.funken(g, { n: 'pong', z: g.zahl });
    else if (d.n === 'tschuess') this.verabschieden(g);
    else if (d.n === 'm') this.nachricht(g, d.m);
  }
  verabschieden(g) { if (this.handys.delete(g.s)) { clearTimeout(g.uhr); this.weg(g); } }
  // Kommen mehrere Stände kurz nacheinander, geht nur der letzte auf die Reise
  senden(g, m) {
    if (m.t !== 'stand') return this.funken(g, { n: 'm', z: ++g.zahl, m });
    g.stand = m;
    if (!g.uhr) g.uhr = setTimeout(() => { g.uhr = null; this.funken(g, { n: 'm', z: ++g.zahl, m: g.stand }); }, 40);
  }
  funken(g, d) { g.kette = g.kette.then(async () => { this.anrufe.get(g.url)?.funken(this.ring.thema + '/' + g.s, await verpacken(this.ring, d, g.packen)); }).catch((e) => console.error(e)); }
  schliessen() { this.aus = true; clearInterval(this.uhr); for (const a of this.anrufe.values()) a.auflegen(); }
}

/* ------------------------------------------------------------------
   Seite des Handys: sieht für „Verbindung“ aus wie ein WebSocket
------------------------------------------------------------------ */
export class FunkLeitung {
  constructor(code, liste = VERMITTLER, geduld = 9000) {
    Object.assign(this, { readyState: 0, anrufe: [], sieger: null, zahl: 0, warBereit: false, kette: Promise.resolve() });
    this.frist = setTimeout(() => this.ende(this.warBereit ? 'tisch' : 'netz'), geduld);
    schluesselZu(code).then((ring) => { this.ring = ring; if (this.readyState === 0) for (const url of liste) this.anrufen(url); }).catch(() => this.ende('netz'));
  }
  anrufen(url) {
    const a = { s: zufallstext(8) }; let kette = Promise.resolve();
    const hallo = () => { if (this.readyState === 0 && !a.anruf.vorbei) { this.funken(a, { n: 'hallo', p: KANN_PACKEN }); setTimeout(hallo, 2200); } };
    a.anruf = new Anruf(url, this.ring.thema + '/' + a.s, {
      beiBereit: () => { this.warBereit = true; hallo(); },
      beiPost: (bytes) => { kette = kette.then(() => auspacken(this.ring, bytes)).then((d) => { if (d) this.post(a, d); }).catch((e) => console.error(e)); },
      beiEnde: () => { if (a === this.sieger) this.ende('netz'); },
    });
    this.anrufe.push(a);
  }
  post(a, d) {
    if (this.readyState === 0 && d.n === 'da') {
      this.sieger = a; this.readyState = 1; clearTimeout(this.frist);
      for (const x of this.anrufe) if (x !== a) this.tschuess(x);
      verpacken(this.ring, { s: a.s, n: 'tschuess' }).then((b) => { a.abschied = b; });   // beim Schließen der Seite bleibt keine Zeit mehr zum Verschlüsseln
      this.onopen?.();
      return;
    }
    if (a !== this.sieger || this.readyState !== 1) return;
    if (d.n === 'm') { this.zahl = d.z; this.onmessage?.({ data: d.m }); }
    else if (d.n === 'pong') {
      this.onmessage?.({ data: { t: 'pong' } });
      if (d.z !== this.zahl) { this.zahl = d.z; this.senden({ t: 'stand' }); }   // etwas ging verloren: Stand noch einmal holen
    } else if (d.n === 'fremd') this.ende('neu');
  }
  funken(a, d) { this.kette = this.kette.then(async () => { a.anruf.funken(this.ring.thema + '/l', await verpacken(this.ring, { s: a.s, ...d })); }).catch((e) => console.error(e)); }
  senden(m) { this.funken(this.sieger, m.t === 'ping' ? { n: 'ping' } : { n: 'm', m }); }
  send(text) { if (this.readyState === 1) this.senden(JSON.parse(text)); }
  async tschuess(a) { try { if (a.anruf.bereit) a.anruf.funken(this.ring.thema + '/l', a.abschied || await verpacken(this.ring, { s: a.s, n: 'tschuess' })); } catch (e) {} a.anruf.auflegen(); }
  ende(grund) {
    if (this.readyState === 3) return;
    this.readyState = 3; clearTimeout(this.frist);
    for (const a of this.anrufe) this.tschuess(a);
    this.onclose?.({ grund });
  }
  close() { this.ende('selbst'); }
}
