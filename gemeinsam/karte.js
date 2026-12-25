// Die Karte von Rostwasser: 13 Orte und die Wege dazwischen.
// Wird vom Server, von der Leinwand und von den Handys benutzt.
//
// art:  ort     nur Durchgang
//       lager   hier liegt Gold (rauben / bewachen)
//       flucht  hier geht es aus der Stadt (schmuggeln / bewachen)
// mini: Lage auf der kleinen Karte am Handy (0–100 waagerecht, 0–100 senkrecht)

export const ORTE = {
  schmiede:  { name: 'Schmiede',     wo: 'an der Schmiede',     wohin: 'zur Schmiede',     art: 'ort',    mini: [57, 9] },
  canyon:    { name: 'Canyon',       wo: 'am Canyon',           wohin: 'zum Canyon',       art: 'flucht', mini: [11, 16], ueber: 'über den Canyon' },
  pass:      { name: 'Bergpass',     wo: 'am Bergpass',         wohin: 'zum Bergpass',     art: 'flucht', mini: [89, 19], ueber: 'über den Bergpass' },
  telegraf:  { name: 'Telegraf',     wo: 'am Telegrafen',       wohin: 'zum Telegrafen',   art: 'ort',    mini: [45, 27] },
  mine:      { name: 'Minenkontor',  wo: 'am Minenkontor',      wohin: 'zum Minenkontor',  art: 'lager',  mini: [22, 38] },
  bahnhof:   { name: 'Bahnhof',      wo: 'am Bahnhof',          wohin: 'zum Bahnhof',      art: 'lager',  mini: [74, 37] },
  markt:     { name: 'Marktplatz',   wo: 'auf dem Marktplatz',  wohin: 'zum Marktplatz',   art: 'ort',    mini: [48, 47] },
  saloon:    { name: 'Saloon',       wo: 'am Saloon',           wohin: 'zum Saloon',       art: 'ort',    mini: [27, 59] },
  sheriff:   { name: 'Sheriffbüro',  wo: 'am Sheriffbüro',      wohin: 'zum Sheriffbüro',  art: 'ort',    mini: [70, 58] },
  bank:      { name: 'Bank',         wo: 'an der Bank',         wohin: 'zur Bank',         art: 'lager',  mini: [49, 71] },
  stall:     { name: 'Mietstall',    wo: 'am Mietstall',        wohin: 'zum Mietstall',    art: 'ort',    mini: [11, 76] },
  kirche:    { name: 'Kirche',       wo: 'an der Kirche',       wohin: 'zur Kirche',       art: 'ort',    mini: [89, 73] },
  faehre:    { name: 'Flussfähre',   wo: 'an der Flussfähre',   wohin: 'zur Flussfähre',   art: 'flucht', mini: [50, 92], ueber: 'mit der Flussfähre' },
};

export const WEGE = [
  // Ring in der Stadt
  ['bank', 'saloon'], ['saloon', 'mine'], ['mine', 'telegraf'], ['telegraf', 'bahnhof'], ['bahnhof', 'sheriff'], ['sheriff', 'bank'],
  // vom Marktplatz aus
  ['markt', 'saloon'], ['markt', 'telegraf'], ['markt', 'sheriff'],
  // hinaus an den Stadtrand
  ['saloon', 'stall'], ['telegraf', 'schmiede'], ['sheriff', 'kirche'],
  // Ring außen herum
  ['stall', 'faehre'], ['faehre', 'kirche'], ['kirche', 'pass'], ['pass', 'schmiede'], ['schmiede', 'canyon'], ['canyon', 'stall'],
];

export const ORT_IDS = Object.keys(ORTE);
export const LAGER = ['bank', 'mine', 'bahnhof'];
export const FLUCHT = ['canyon', 'pass', 'faehre'];
export const START = 'markt';          // hier beginnen alle außer dem Sheriff
export const GEFAENGNIS = 'sheriff';   // hier beginnt der Sheriff, und hier ist das Gefängnis

export const NACHBARN = Object.fromEntries(ORT_IDS.map((o) => [o, WEGE.filter((w) => w.includes(o)).map(([a, b]) => (a === o ? b : a))]));

// Eigenes Feld und alle Nachbarfelder
export const REICHWEITE = Object.fromEntries(ORT_IDS.map((o) => [o, [o, ...NACHBARN[o]]]));
export const inReichweite = (von, nach) => REICHWEITE[von].includes(nach);

// Schritte zwischen je zwei Orten
export const ABSTAND = Object.fromEntries(ORT_IDS.map((start) => {
  const d = { [start]: 0 }, reihe = [start];
  while (reihe.length) {
    const o = reihe.shift();
    for (const n of NACHBARN[o]) if (!(n in d)) { d[n] = d[o] + 1; reihe.push(n); }
  }
  return [start, d];
}));
