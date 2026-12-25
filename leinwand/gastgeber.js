// Gastgeber: führt den Spieltisch im Browser der Leinwand, wenn es keinen eigenen Server gibt (GitHub Pages).
// Die Leinwand spricht mit ihm wie mit einem Server, die Handys kommen über den Funkmast dazu.
import { Zentrale } from '../regeln/zentrale.js?v=47b709c2ad';
import { Funkmast, neuerCode, codeLesen } from '../gemeinsam/funk.js?v=47b709c2ad';

const SPEICHER = 'rostwasser-tisch', STUNDE = 3600 * 1000;

// Nur ein Fenster darf den gemerkten Tisch führen. Ein zweites bekommt einfach einen neuen.
// (Beim Neuladen gibt das alte Fenster die Sperre erst einen Augenblick später frei, deshalb kurz warten.)
function sperre() {
  if (!navigator.locks || !AbortSignal.timeout) return Promise.resolve(true);
  return new Promise((f) => {
    navigator.locks.request(SPEICHER, { signal: AbortSignal.timeout(1500) }, () => { f(true); return new Promise(() => {}); }).catch(() => f(false));
  });
}
function gemerkt() {
  try {
    const d = JSON.parse(localStorage.getItem(SPEICHER));
    const frisch = d && codeLesen(d.code) && Date.now() - d.gespeichert < (d.partie ? 24 : 3) * STUNDE;
    return frisch ? d : null;
  } catch (e) { return null; }
}

export async function eroeffnen() {
  const fuehrt = await sperre(), alt = fuehrt ? gemerkt() : null, code = alt ? alt.code : neuerCode();
  let mast = null, uhr = null;
  const sichern = () => {
    clearTimeout(uhr); uhr = null; if (!fuehrt) return;
    try { localStorage.setItem(SPEICHER, JSON.stringify({ ...zentrale.tisch.sichern(), code })); } catch (e) {}
  };
  const zentrale = new Zentrale({ zusatz: () => ({ netz: { code, da: mast ? mast.bereit : 0 } }), gemeldet: () => { if (!uhr) uhr = setTimeout(sichern, 300); } });
  if (alt) try { zentrale.tisch.laden(alt, true); } catch (e) { console.error('Der gemerkte Tisch ließ sich nicht laden:', e); zentrale.tisch.leeren(); }
  mast = new Funkmast(code, {
    dazu: (g) => zentrale.dazu(g), weg: (g) => zentrale.weg(g), zustand: () => zentrale.allenSenden(),
    nachricht: (g, m) => { try { zentrale.nachricht(g, m); } catch (e) { console.error('Fehler bei „' + m?.t + '“:', e); } },
  });
  addEventListener('pagehide', sichern);
  return { code, oeffnen: () => new Direkt(zentrale) };
}

// Kurzer Draht zwischen Leinwand und Zentrale im selben Fenster, sieht aus wie ein WebSocket
class Direkt {
  constructor(zentrale) {
    this.readyState = 0; this.zentrale = zentrale;
    this.geraet = { senden: (m) => { const data = JSON.stringify(m); queueMicrotask(() => this.readyState === 1 && this.onmessage?.({ data })); } };
    setTimeout(() => { this.readyState = 1; zentrale.dazu(this.geraet); this.onopen?.(); }, 0);
  }
  send(text) { const m = JSON.parse(text); if (m.t === 'ping') this.geraet.senden({ t: 'pong' }); else this.zentrale.nachricht(this.geraet, m); }
  close() { this.readyState = 3; this.zentrale.weg(this.geraet); this.onclose?.({}); }
}
