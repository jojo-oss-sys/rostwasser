// Klänge und Musik der Leinwand. Alles wird hier berechnet, es gibt keine Tondateien.
// Browser erlauben Ton erst nach einem Klick oder Tastendruck → wecken().

const TON = { E2: 82.41, F2: 87.31, G2: 98, A2: 110, B2: 123.47, C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196, A3: 220, B3: 246.94, C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.26, G5: 783.99, A5: 880 };

export class Klang {
  constructor(ctx) {
    this.an = true; try { this.an = localStorage.getItem('rostwasser-ton') !== '0'; } catch (e) {}
    this.ctx = null; this.stueck = null; this.schleifen = {};
    if (ctx) this.aufbauen(ctx);
  }
  // Nach dem ersten Klick aufrufen
  wecken() {
    if (!this.ctx) { try { this.aufbauen(new (window.AudioContext || window.webkitAudioContext)()); } catch (e) { return; } }
    if (this.ctx.state === 'suspended') this.ctx.resume?.();
  }
  get wach() { return !!this.ctx && this.ctx.state === 'running'; }
  aufbauen(ctx) {
    this.ctx = ctx;
    const grenze = ctx.createDynamicsCompressor(); grenze.threshold.value = -14; grenze.ratio.value = 6; grenze.connect(ctx.destination);
    this.haupt = ctx.createGain(); this.haupt.gain.value = this.an ? 0.75 : 0; this.haupt.connect(grenze);
    this.musikweg = ctx.createGain(); this.musikweg.gain.value = 0.5; this.musikweg.connect(this.haupt);
    // Hall aus verklingendem Rauschen
    const n = ctx.sampleRate * 1.8, b = ctx.createBuffer(2, n, ctx.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; }
    this.hall = ctx.createConvolver(); this.hall.buffer = b; const hg = ctx.createGain(); hg.gain.value = 0.2; this.hall.connect(hg); hg.connect(this.haupt);
    const r = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), rd = r.getChannelData(0); for (let i = 0; i < rd.length; i++) rd[i] = Math.random() * 2 - 1; this.rauschen = r;
    this.saiten = {};
  }
  schalten(an) { this.an = an; try { localStorage.setItem('rostwasser-ton', an ? '1' : '0'); } catch (e) {} if (this.ctx) this.haupt.gain.setTargetAtTime(an ? 0.75 : 0, this.ctx.currentTime, 0.05); }

  /* ---------------- Bausteine ---------------- */
  weg(laut, hall = 0) { const g = this.ctx.createGain(); g.gain.value = laut * (this.pegel || 1); g.connect(this.haupt); if (hall) { const h = this.ctx.createGain(); h.gain.value = hall; g.connect(h); h.connect(this.hall); } return g; }
  ton(f, dauer, o = {}) {
    const c = this.ctx, t = (o.wann ?? c.currentTime) + (o.nach ?? 0), q = c.createOscillator(), g = c.createGain(), a = o.an ?? 0.008;
    q.type = o.typ ?? 'sine'; q.frequency.setValueAtTime(f, t); if (o.bis) q.frequency.exponentialRampToValueAtTime(o.bis, t + (o.gleit ?? dauer));
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.laut ?? 0.2, t + a); g.gain.setValueAtTime(o.laut ?? 0.2, t + Math.max(a, dauer * (o.halten ?? 0))); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    q.connect(g); g.connect(o.ziel ?? this.weg(1, o.hall ?? 0)); q.start(t); q.stop(t + dauer + 0.05); return q;
  }
  rausch(dauer, o = {}) {
    const c = this.ctx, t = (o.wann ?? c.currentTime) + (o.nach ?? 0), q = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    q.buffer = this.rauschen; q.loop = true; f.type = o.art ?? 'bandpass'; f.Q.value = o.q ?? 1; f.frequency.setValueAtTime(o.f ?? 1000, t); if (o.bis) f.frequency.exponentialRampToValueAtTime(o.bis, t + dauer);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.laut ?? 0.2, t + (o.an ?? 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    q.connect(f); f.connect(g); g.connect(o.ziel ?? this.weg(1, o.hall ?? 0)); q.start(t, Math.random()); q.stop(t + dauer + 0.05);
  }
  // Gezupfte Saite (Karplus-Strong), je Tonhöhe einmal berechnet
  saite(name, o = {}) {
    const c = this.ctx; let b = this.saiten[name];
    if (!b) {
      const n = Math.round(c.sampleRate / TON[name]), l = Math.round(c.sampleRate * 2.2), v = new Float32Array(n); b = c.createBuffer(1, l, c.sampleRate); const d = b.getChannelData(0);
      let p = 0; for (let i = 0; i < n; i++) { p = 0.55 * p + 0.45 * (Math.random() * 2 - 1); v[i] = p; } for (let i = 0, k = 0; i < l; i++) { d[i] = v[k] * 1.6; const m = (k + 1) % n; v[k] = (v[k] * 0.5 + v[m] * 0.5) * 0.9965; k = m; }
      for (let i = 0; i < 400; i++) d[l - 1 - i] *= i / 400; this.saiten[name] = b;
    }
    const q = c.createBufferSource(), g = c.createGain(); q.buffer = b; g.gain.value = o.laut ?? 0.4; q.connect(g); g.connect(o.ziel ?? this.weg(1, 0.5)); q.start((o.wann ?? c.currentTime) + (o.nach ?? 0));
  }
  // pegel gleicht die Lautstärke der Klänge untereinander an (gemessen, siehe Spitzenwerte)
  sicher(f, pegel = 1) { if (this.ctx && this.an) { this.pegel = pegel; try { f(); } catch (e) { console.warn('Klang:', e); } this.pegel = 1; } }

  /* ---------------- Klänge ---------------- */
  beitritt() { this.sicher(() => ['A3', 'C4', 'E4', 'A4'].forEach((n, i) => this.saite(n, { nach: i * 0.07, laut: 0.5 })), 0.55); }
  haken() { this.sicher(() => { this.ton(880, 0.12, { laut: 0.06, typ: 'triangle' }); this.ton(1318, 0.18, { laut: 0.05, nach: 0.06, typ: 'triangle' }); }, 5); }
  muenzen(n = 4) { this.sicher(() => { for (let i = 0; i < n * 3; i++) { const f = 2100 + Math.random() * 1700, t = i * 0.055 + Math.random() * 0.03; this.ton(f, 0.32, { laut: 0.05, nach: t, hall: 0.3 }); this.ton(f * 1.51, 0.22, { laut: 0.03, nach: t }); } }, 4); }
  hahn() { this.sicher(() => { const z = this.weg(0.5, 0.35), f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 1.1; f.connect(z); for (const [t, a, b, d] of [[0, 520, 760, 0.13], [0.19, 640, 820, 0.12], [0.36, 760, 1080, 0.42], [0.74, 1060, 560, 0.5]]) for (const m of [1, 2.01]) this.ton(a * m, d, { bis: b * m, typ: 'sawtooth', laut: 0.16 / m, nach: t, ziel: f, halten: 0.7, an: 0.02 }); }, 5); }
  glocke(n = 1) { this.sicher(() => { for (let i = 0; i < n; i++) for (const [m, l, d] of [[0.5, 0.1, 3.4], [1, 0.15, 2.8], [1.19, 0.07, 2.1], [1.5, 0.05, 1.7], [2, 0.08, 1.6], [2.52, 0.04, 1.1], [3.01, 0.03, 0.8], [4.1, 0.02, 0.5]]) this.ton(262 * m, d, { laut: l, nach: i * 1.15, hall: 0.5, an: 0.004 }); }, 1.9); }
  eule() { this.sicher(() => { for (const [t, d] of [[0, 0.22], [0.45, 0.7]]) this.ton(392, d, { bis: 356, laut: 0.07, nach: t, halten: 0.5, an: 0.05, hall: 0.6 }); }, 3); }
  pfiff() { this.sicher(() => { const z = this.weg(0.55, 0.5); for (const [t, d] of [[0, 0.5], [0.62, 1.7]]) { for (const f of [311, 370, 466, 554]) this.ton(f * 0.97, d, { bis: f, gleit: 0.14, typ: 'sawtooth', laut: 0.045, nach: t, halten: 0.8, an: 0.05, ziel: z }); this.rausch(d, { f: 1700, q: 0.7, laut: 0.07, nach: t, an: 0.05, ziel: z }); } }, 4.5); }
  dampflok(dauer = 8) { this.sicher(() => { let t = 0, a = 0.15; while (t < dauer) { this.rausch(0.16 + a * 0.2, { f: 420, bis: 180, q: 0.8, laut: 0.24 * (1 - t / dauer * 0.35), nach: t, an: 0.015 }); t += a; a = 0.15 + 0.62 * (t / dauer) ** 2.4; } this.rausch(1.9, { f: 3200, bis: 900, q: 0.5, laut: 0.12, nach: dauer, an: 0.1, hall: 0.4 }); }, 5); }
  hufe(dauer = 3) { this.sicher(() => { for (let t = 0, i = 0; t < dauer; t += i % 4 === 3 ? 0.21 : 0.115, i++) this.rausch(0.055, { f: 620 + (i % 3) * 190, q: 5, laut: 0.16 * (0.7 + Math.random() * 0.4), nach: t }); }, 9); }
  kaefig() { this.sicher(() => { this.ton(130, 0.4, { bis: 42, laut: 0.55 }); this.rausch(0.14, { f: 2600, q: 0.6, laut: 0.4 }); for (const [f, d] of [[523, 1.4], [711, 1.2], [987, 1], [1423, 0.8], [2210, 0.5], [3180, 0.35]]) this.ton(f, d, { laut: 0.07, typ: 'triangle', hall: 0.5, an: 0.002 }); }, 2.4); }
  papier() { this.sicher(() => { for (let i = 0; i < 7; i++) this.rausch(0.07 + Math.random() * 0.09, { art: 'highpass', f: 2600 + Math.random() * 2600, laut: 0.09, nach: i * 0.06 + Math.random() * 0.03, an: 0.02 }); }, 3); }
  stempel() { this.sicher(() => { this.ton(155, 0.2, { bis: 48, laut: 0.55 }); this.rausch(0.05, { f: 1300, laut: 0.28 }); }, 3.4); }
  spannung() { this.sicher(() => { for (const t of [0, 0.26, 1.05, 1.31]) this.ton(72, 0.24, { bis: 44, laut: 0.55, nach: t }); }, 1.1); }
  tick() { this.sicher(() => this.rausch(0.03, { f: 2300, q: 7, laut: 0.16 }), 14); }
  leer() { this.sicher(() => { this.ton(233, 0.5, { bis: 175, typ: 'triangle', laut: 0.16, halten: 0.4 }); this.ton(196, 0.9, { bis: 131, typ: 'triangle', laut: 0.16, nach: 0.34, halten: 0.3 }); }, 2.4); }
  alarm() { this.sicher(() => { for (const [n, t] of [['E3', 0], ['F3', 0.13], ['B3', 0.26]]) { this.saite(n, { nach: t, laut: 0.75 }); } }, 0.42); }
  sieg(art) { this.sicher(() => { const f = art === 'gesetz' ? [['C4', 0], ['E4', 0.16], ['G4', 0.32], ['C5', 0.48], ['G4', 0.8], ['C5', 0.96], ['E5', 1.12]] : art === 'bande' ? [['A3', 0], ['C4', 0.18], ['E4', 0.36], ['A4', 0.54], ['G4', 0.9], ['A4', 1.08], ['C5', 1.26], ['A4', 1.62]] : [['D4', 0], ['F4', 0.3], ['A4', 0.6], ['B4', 1.05], ['A4', 1.5], ['F4', 1.95], ['D5', 2.4]]; for (const [n, t] of f) { this.ton(TON[n], 0.62, { typ: 'triangle', laut: 0.13, nach: t, halten: 0.45, hall: 0.4 }); this.ton(TON[n] / 2, 0.62, { typ: 'sawtooth', laut: 0.03, nach: t, halten: 0.4 }); this.saite(n, { nach: t, laut: 0.5 }); } }, 0.65); }

  /* ---------------- Dauergeräusche ---------------- */
  dauer(name, an, bauen) {
    if (!this.ctx) return; const s = this.schleifen[name], t = this.ctx.currentTime;
    if (an && !s) { const g = this.ctx.createGain(); g.gain.value = 0.0001; g.connect(this.haupt); const teile = bauen(g); g.gain.setTargetAtTime(1, t, 0.9); this.schleifen[name] = { g, teile }; }
    else if (!an && s) { s.g.gain.setTargetAtTime(0.0001, t, 0.6); setTimeout(() => { for (const q of s.teile) { try { q.stop(); } catch (e) {} } s.g.disconnect(); }, 3500); delete this.schleifen[name]; }
  }
  grillen(an) {
    this.dauer('grillen', an, (z) => [[4310, 31, 1.45, 0.011], [4720, 27, 1.1, 0.008], [3890, 34, 0.83, 0.006]].flatMap(([f, m, p, l]) => {
      const c = this.ctx, q = c.createOscillator(), a = c.createGain(), b = c.createGain(), l1 = c.createOscillator(), l2 = c.createOscillator(), g1 = c.createGain(), g2 = c.createGain();
      q.frequency.value = f; a.gain.value = l / 2; l1.type = 'square'; l1.frequency.value = m; g1.gain.value = l / 2; l1.connect(g1); g1.connect(a.gain); b.gain.value = 0.5; l2.type = 'square'; l2.frequency.value = p; g2.gain.value = 0.5; l2.connect(g2); g2.connect(b.gain); q.connect(a); a.connect(b); b.connect(z); for (const x of [q, l1, l2]) x.start(); return [q, l1, l2];
    }));
  }
  wind(an) { this.dauer('wind', an, (z) => { const c = this.ctx, q = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(); q.buffer = this.rauschen; q.loop = true; f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = 0.035; l.frequency.value = 0.09; lg.gain.value = 0.022; l.connect(lg); lg.connect(g.gain); q.connect(f); f.connect(g); g.connect(z); q.start(); l.start(); return [q, l]; }); }

  /* ---------------- Musik: Gitarre und Pfeifen ---------------- */
  // stueck: 'lobby' | 'nacht' | null
  musik(stueck) {
    if (stueck === this.stueck) return; this.stueck = stueck;
    clearInterval(this.takter); this.takter = null; if (!stueck) return;
    this.schritt = 0; this.naechster = 0;
    const los = () => { if (!this.wach) { this.naechster = 0; return; } if (this.naechster < this.ctx.currentTime) this.naechster = this.ctx.currentTime + 0.15; while (this.naechster < this.ctx.currentTime + 0.6) { this.sicher(() => this.zupfen(stueck, this.schritt, this.naechster)); this.naechster += stueck === 'lobby' ? 0.29 : 0.47; this.schritt++; } };
    los(); this.takter = setInterval(los, 200);
  }
  zupfen(stueck, n, wann) {
    const AK = { Am: ['A2', 'E3', 'A3', 'C4', 'E4'], F: ['F2', 'C3', 'A3', 'C4', 'F4'], G: ['G2', 'D3', 'G3', 'B3', 'D4'], C: ['C3', 'G3', 'C4', 'E4', 'G4'], Dm: ['D3', 'A3', 'D4', 'F4', 'A4'], E: ['E2', 'B2', 'E3', 'B3', 'E4'] };
    const takt = Math.floor(n / 8), s = n % 8, z = this.musikziel || (this.musikziel = (() => { const g = this.ctx.createGain(); g.connect(this.musikweg); const h = this.ctx.createGain(); h.gain.value = 0.5; g.connect(h); h.connect(this.hall); return g; })());
    if (stueck === 'nacht') {
      const a = AK[['Am', 'Am', 'Dm', 'Am', 'F', 'G', 'Am', 'E'][takt % 8]], m = [0, -1, 2, -1, 3, -1, 1, -1][s];
      if (m >= 0 && (s === 0 || Math.random() < 0.7)) this.saite(a[m], { wann: wann + Math.random() * 0.02, laut: s ? 0.17 : 0.27, ziel: z }); return;
    }
    const a = AK[['Am', 'Am', 'F', 'G', 'Am', 'C', 'E', 'Am'][takt % 8]], m = [0, 2, 3, 2, 1, 3, 4, 3][s];
    this.saite(a[m], { wann: wann + Math.random() * 0.012, laut: s % 4 === 0 ? 0.36 : 0.2, ziel: z });
    // Pfeifmelodie: acht Takte pfeifen, acht Takte Pause
    if (Math.floor(takt / 8) % 2 === 1) {
      const mel = { 0: ['A4', 3], 3: ['C5', 1], 4: ['E5', 4], 8: ['D5', 2], 10: ['C5', 2], 12: ['A4', 4], 16: ['A4', 2], 18: ['C5', 2], 20: ['F4', 4], 24: ['G4', 3], 27: ['A4', 1], 28: ['B4', 4], 32: ['C5', 3], 35: ['D5', 1], 36: ['E5', 4], 40: ['G5', 2], 42: ['E5', 2], 44: ['C5', 4], 48: ['B4', 3], 51: ['C5', 1], 52: ['D5', 2], 54: ['B4', 2], 56: ['A4', 7] }[n % 64];
      if (mel) { const c = this.ctx, d = mel[1] * 0.29 * 0.96, q = c.createOscillator(), v = c.createOscillator(), vg = c.createGain(), g = c.createGain(), f = TON[mel[0]] * 2; q.frequency.setValueAtTime(f * 0.97, wann); q.frequency.exponentialRampToValueAtTime(f, wann + 0.07); v.frequency.value = 5.6; vg.gain.setValueAtTime(0, wann); vg.gain.linearRampToValueAtTime(f * 0.011, wann + d); v.connect(vg); vg.connect(q.frequency); g.gain.setValueAtTime(0.0001, wann); g.gain.exponentialRampToValueAtTime(0.055, wann + 0.05); g.gain.setValueAtTime(0.055, wann + d * 0.75); g.gain.exponentialRampToValueAtTime(0.0001, wann + d); q.connect(g); g.connect(z); q.start(wann); v.start(wann); q.stop(wann + d + 0.05); v.stop(wann + d + 0.05); }
    }
  }
}
