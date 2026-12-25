// Verbindung zum Spieltisch. Reißt sie ab (Handy schläft, WLAN weg), verbindet sie sich von selbst neu.
const server = () => new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws');
export class Verbindung {
  // anmeldung(): erste Nachricht nach dem Verbinden; beiNachricht(m); beiZustand(verbunden, grund) auch bei jedem Fehlversuch;
  // oeffnen(): neue Leitung, normalerweise ein WebSocket zum Spielserver
  constructor(anmeldung, beiNachricht, beiZustand = () => {}, oeffnen = server) {
    Object.assign(this, { anmeldung, beiNachricht, beiZustand, oeffnen, versatz: 0, versuch: 0, offen: false });
    this.verbinden();
    setInterval(() => this.pruefen(), 6000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) this.pruefen(1500); });
    addEventListener('pageshow', () => this.pruefen(1500));
    addEventListener('online', () => this.pruefen(1500));
    addEventListener('pagehide', () => { try { this.ws?.close(); } catch (e) {} });
  }
  verbinden() {
    clearTimeout(this.wieder); this.wieder = null;
    const ws = this.ws = this.oeffnen();
    ws.onopen = () => { if (ws !== this.ws) return; this.versuch = 0; this.gehoert = Date.now(); this.senden(this.anmeldung()); };
    ws.onmessage = (e) => {
      if (ws !== this.ws) return;
      this.gehoert = Date.now(); clearTimeout(this.frist); this.frist = null;
      if (!this.offen) { this.offen = true; this.beiZustand(true); }
      let m = e.data; if (typeof m === 'string') try { m = JSON.parse(m); } catch (x) { return; }
      if (m.zeit) this.versatz = m.zeit - Date.now();
      if (m.t !== 'pong') this.beiNachricht(m);
    };
    ws.onclose = ws.onerror = (e) => { if (ws === this.ws) this.getrennt(e?.grund); };
  }
  getrennt(grund) {
    if (this.wieder) return;
    clearTimeout(this.frist); this.frist = null;
    this.offen = false; this.beiZustand(false, grund);
    this.versuch++;
    this.wieder = setTimeout(() => this.verbinden(), Math.min(3000, 250 * this.versuch));
  }
  // Lebt die Leitung noch? Kommt auf „ping“ nichts zurück, wird neu verbunden.
  pruefen(geduld = 5000) {
    if (!this.ws || this.ws.readyState > 1) { if (!this.wieder) this.getrennt(); return; }
    if (this.ws.readyState !== 1 || this.frist) return;
    this.senden({ t: 'ping' });
    this.frist = setTimeout(() => { this.frist = null; const ws = this.ws; this.ws = null; try { ws.close(); } catch (e) {} this.getrennt(); }, geduld);
  }
  senden(m) { if (this.ws && this.ws.readyState === 1) { this.ws.send(JSON.stringify(m)); return true; } return false; }
  // Uhrzeit des Servers (damit alle Uhren gleich laufen)
  jetzt() { return Date.now() + this.versatz; }
}

export const h = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Rest der Bedenkzeit in Sekunden, null ohne Uhr
export function restzeit(uhr, jetzt) {
  if (!uhr) return null;
  if (uhr.rest) return Math.ceil(uhr.rest / 1000);
  return uhr.ende ? Math.max(0, Math.ceil((uhr.ende - jetzt) / 1000)) : null;
}
export const uhrText = (s) => (s === null ? '' : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'));
