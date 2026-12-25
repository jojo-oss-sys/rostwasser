// Die acht Spielfiguren: Farbe, Hut und Porträt (als SVG für Handy und Leinwand).
// Dieselben Figuren stehen auf der Leinwand als Holzfiguren in der Stadt (leinwand/figuren3d.js).

export const FIGUREN = [
  { name: 'Cowboyhut',    farbe: '#cf3a2b', dunkel: '#8d2018', hell: '#ef7b66', haut: '#e0ab82', haar: '#5a3320', hut: 'cowboy',   gesicht: 'schnurrbart' },
  { name: 'Melone',       farbe: '#2f74c0', dunkel: '#1c4a80', hell: '#7db0e8', haut: '#c98f66', haar: '#241a16', hut: 'melone',   gesicht: 'bart' },
  { name: 'Strohhut',     farbe: '#47994a', dunkel: '#2a622f', hell: '#8fd088', haut: '#f0c49c', haar: '#c9772e', hut: 'stroh',    gesicht: 'zoepfe' },
  { name: 'Breiter Hut',  farbe: '#e8b41f', dunkel: '#9a7010', hell: '#ffdf7a', haut: '#a8734c', haar: '#1f1614', hut: 'breit',    gesicht: 'langer' },
  { name: 'Zylinder',     farbe: '#8c54b8', dunkel: '#573078', hell: '#c79ae6', haut: '#e8bd98', haar: '#8d8d92', hut: 'zylinder', gesicht: 'brille' },
  { name: 'Haube',        farbe: '#e6782a', dunkel: '#9c4a12', hell: '#ffb27a', haut: '#8a5a3c', haar: '#2a1a14', hut: 'haube',    gesicht: 'locken' },
  { name: 'Fellmütze',    farbe: '#1ba39c', dunkel: '#0f6662', hell: '#74d8d0', haut: '#dba27a', haar: '#7a4a28', hut: 'fell',     gesicht: 'vollbart' },
  { name: 'Federhut',     farbe: '#dd5c9a', dunkel: '#943462', hell: '#ffa6cd', haut: '#f3cba8', haar: '#3b2420', hut: 'feder',    gesicht: 'dutt' },
];

// Hüte: hinten = Teil hinter dem Kopf, vorn = Teil davor. Kopfmitte bei (50, 45), Radius 15.
const HUETE = {
  cowboy: (f) => ({ vorn: `<path d="M16 36c3 7 18 8 34 8s31-1 34-8c1-3-3-4-6-1-4 3-9 3-12 2-1-13-5-22-9-21-3 0-4 2-7 2s-4-2-7-2c-4-1-8 8-9 21-3 1-8 1-12-2-3-3-7-2-6 1z" fill="${f.farbe}"/><path d="M33.6 33c5 3 27.8 3 32.8 0l.4 4.6c-6 2.4-27.6 2.4-33.6 0z" fill="${f.dunkel}"/><path d="M44 17c2 6 2 10 1 14" stroke="${f.dunkel}" stroke-width="1.6" fill="none" opacity=".6"/>` }),
  melone: (f) => ({ vorn: `<path d="M31 36c0-14 8-21 19-21s19 7 19 21z" fill="${f.farbe}"/><path d="M24 36.5c0-3 5-2.4 26-2.4s26-.6 26 2.4c0 3.6-9 4.6-26 4.6s-26-1-26-4.6z" fill="${f.dunkel}"/><path d="M38 21c3-3 6-4 9-4" stroke="${f.hell}" stroke-width="2.4" stroke-linecap="round" fill="none"/>` }),
  stroh: (f) => ({ vorn: `<path d="M14 38c0-4 12-6 36-6s36 2 36 6-14 6-36 6-36-2-36-6z" fill="#e6c36a"/><path d="M33 35c0-11 3-17 6-18 6-2 16-2 22 0 3 1 6 7 6 18-6 2.6-28 2.6-34 0z" fill="#efd084"/><path d="M32.8 30c6 2.8 28.400 2.8 34.4 0l.6 6c-7 2.800-28.600 2.800-35.600 0z" fill="${f.farbe}"/><path d="M20 39c10 2 50 2 60 0" stroke="#b8923c" stroke-width="1" fill="none"/>` }),
  breit: (f) => ({ vorn: `<path d="M5 33c-1 9 20 13 45 13s46-4 45-13c0-3-3-3-5 0-4 5-16 7-22 7-1-13-5-25-18-25s-17 12-18 25c-6 0-18-2-22-7-2-3-5-3-5 0z" fill="${f.farbe}"/><path d="M31.600 34c6 3.600 30.800 3.600 36.800 0l.6 5c-7 3.200-31 3.200-38 0z" fill="${f.dunkel}"/><g fill="#fff3cf"><circle cx="14" cy="38" r="1.500"/><circle cx="24" cy="41" r="1.500"/><circle cx="76" cy="41" r="1.500"/><circle cx="86" cy="38" r="1.500"/></g>` }),
  zylinder: (f) => ({ vorn: `<path d="M34 35l-2-27c6-3 30-3 36 0l-2 27z" fill="${f.farbe}"/><ellipse cx="50" cy="8" rx="18" ry="2.800" fill="${f.hell}" opacity=".55"/><path d="M33.400 26h33.200l-.5 8H33.900z" fill="${f.dunkel}"/><ellipse cx="50" cy="36.500" rx="27" ry="4.400" fill="${f.farbe}"/><path d="M24 38c8 4 44 4 52 0" stroke="${f.dunkel}" stroke-width="1.400" fill="none"/>` }),
  haube: (f) => ({ hinten: `<circle cx="50" cy="41" r="24" fill="${f.dunkel}"/>`, vorn: `<path d="M27 47C23 23 36 16 50 16s27 7 23 31c-3 2-5 0-5-3 0-9-8-12-18-12s-18 3-18 12c0 3-2 5-5 3z" fill="${f.farbe}"/><path d="M27.500 47c-2-22 10-27 22.500-27s24.500 5 22.500 27" stroke="#fff3dc" stroke-width="2.600" stroke-dasharray="3.400 2.400" fill="none"/>` }),
  fell: (f) => ({ hinten: '<path d="M66 34c14 2 14 18 8 30-3 5-8 3-7-2 2-9 1-15-5-17z" fill="#8a5c34"/><path d="M75 50l-8-2M74 57l-7-2" stroke="#3f2614" stroke-width="3"/>', vorn: `<path d="M31 38c-2-15 7-24 19-24s21 9 19 24z" fill="#9a6a3e"/><path d="M29 33c8-3 34-3 42 0 2 3 1 8-1 9-9-3-31-3-40 0-2-1-3-6-1-9z" fill="${f.farbe}"/><g stroke="#6b4322" stroke-width="1.600" stroke-linecap="round"><path d="M40 20l-2 5M48 17l-1 6M56 18l1 5M62 23l2 5M35 27l-1 4"/></g>` }),
  feder: (f) => ({ hinten: `<path d="M68 27c10-16 20-18 22-14 2 5-8 16-20 20z" fill="#fff1dc"/><path d="M70 30c8-8 14-13 19-16" stroke="${f.hell}" stroke-width="1.600" fill="none"/>`, vorn: `<path d="M20 38c4 5 16 6 30 6s28-3 31-10c1-3-2-4-5-2-3 1.600-6 2-8 1-1-10-7-15-18-15s-18 6-18 16c-4 1-7 0-9-1-2-1-5 2-3 5z" fill="${f.farbe}"/><path d="M32 32c8 3 28 2 36-2l.6 4.600c-8 4-28 5-37 2.400z" fill="${f.dunkel}"/>` }),
};

const GESICHTER = {
  schnurrbart: (f) => ({ vorn: `<path d="M41 51c3-3 7-2 9 0 2-2 6-3 9 0 1 3-3 4-9 2-6 2-10 1-9-2z" fill="${f.haar}"/>` }),
  bart: (f) => ({ vorn: `<path d="M35.500 44c0 14 5 19 14.500 19s14.500-5 14.500-19c-2 5-5 6-7 5-3-2-12-2-15 0-2 1-5 0-7-5z" fill="${f.haar}"/><path d="M45 54c3 2 7 2 10 0" stroke="#e8a08a" stroke-width="2" stroke-linecap="round" fill="none"/>` }),
  zoepfe: (f) => ({ hinten: `<g fill="${f.haar}"><path d="M34 44c-5 5-9 16-7 25l6 1c-1-9 1-17 5-22zM66 44c5 5 9 16 7 25l-6 1c1-9-1-17-5-22z"/><path d="M34 40h32v10H34z"/></g><g fill="#fff3dc"><path d="M26 66h8v3h-8zM66 66h8v3h-8z"/></g>`, vorn: '<g fill="#c9805a" opacity=".8"><circle cx="42" cy="50" r=".9"/><circle cx="45" cy="51.500" r=".9"/><circle cx="55" cy="51.500" r=".9"/><circle cx="58" cy="50" r=".9"/></g><path d="M45 54c3 3 7 3 10 0" stroke="#a04a34" stroke-width="1.800" stroke-linecap="round" fill="none"/>' }),
  langer: (f) => ({ vorn: `<path d="M38 51c5-4 9-3 12-1 3-2 7-3 12 1 2 6 1 10-1 11-1-5-3-7-6-8l-5 2-5-2c-3 1-5 3-6 8-2-1-3-5-1-11z" fill="${f.haar}"/>` }),
  brille: (f) => ({ hinten: `<path d="M34 38c-3 6-3 12 0 16h4V38zM66 38c3 6 3 12 0 16h-4V38z" fill="${f.haar}"/>`, vorn: `<g fill="none" stroke="#3a2a20" stroke-width="1.500"><circle cx="44" cy="46.500" r="4.200" fill="#fff" fill-opacity=".35"/><circle cx="56" cy="46.500" r="4.200" fill="#fff" fill-opacity=".35"/><path d="M48.200 46h3.600"/></g><path d="M43 55c4-2 10-2 14 0l-1 2.400c-4-1.400-8-1.400-12 0z" fill="${f.haar}"/>` }),
  locken: (f) => ({ hinten: `<g fill="${f.haar}"><circle cx="35" cy="52" r="6"/><circle cx="65" cy="52" r="6"/><circle cx="36" cy="60" r="5"/><circle cx="64" cy="60" r="5"/></g>`, vorn: '<path d="M44 53c3 4 9 4 12 0z" fill="#fff"/><path d="M44 53c3 4 9 4 12 0" stroke="#6a2a1c" stroke-width="1.400" stroke-linecap="round" fill="none"/>' }),
  vollbart: (f) => ({ vorn: `<path d="M35.500 43c-1 18 6 27 14.500 27s15.500-9 14.500-27c-2 6-5 7-8 6-3-2-10-2-13 0-3 1-6 0-8-6z" fill="${f.haar}"/><path d="M46 54.500h8" stroke="#e0a088" stroke-width="2.200" stroke-linecap="round"/>` }),
  dutt: (f) => ({ hinten: `<path d="M34 38c-4 8-4 18 1 22h30c5-4 5-14 1-22z" fill="${f.haar}"/>`, vorn: '<path d="M45 53.500c2-1.500 3.500-1.500 5-.4 1.500-1.100 3-1.100 5 .4-2 3-8 3-10 0z" fill="#c23a4a"/><g stroke="#2a1a14" stroke-width="1.200" stroke-linecap="round"><path d="M40.500 43.500l-1.500-1.500M59.500 43.500l1.500-1.500"/></g>' }),
};

let zaehler = 0;
// Porträt mit Schultern. o: { stern: 'sheriff'|'hilfe', kreis: false (ohne runden Grund), aus: true (ausgegraut) }
export function portraet(nr, o = {}) {
  const f = FIGUREN[nr] || FIGUREN[0], h = HUETE[f.hut](f), g = GESICHTER[f.gesicht](f), id = 'p' + ++zaehler;
  const stern = (x, y, r, farbe) => { let d = ''; for (let i = 0; i < 10; i++) { const q = i % 2 ? r * 0.44 : r, a = -Math.PI / 2 + i * Math.PI / 5; d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); } return `<path d="${d}z" fill="${farbe}" stroke="#7a5210" stroke-width="1.200" stroke-linejoin="round"/>`; };
  return `<svg viewBox="0 0 100 100" class="portraet" aria-hidden="true"${o.aus ? ' style="filter:grayscale(1) opacity(.55)"' : ''}><defs><clipPath id="${id}"><circle cx="50" cy="50" r="48"/></clipPath></defs>`
    + (o.kreis === false ? '' : `<circle cx="50" cy="50" r="48" fill="${f.hell}"/><circle cx="50" cy="50" r="48" fill="none" stroke="${f.dunkel}" stroke-width="4"/>`)
    + `<g clip-path="url(#${id})">${h.hinten || ''}${g.hinten || ''}`
    + `<path d="M12 102c1-22 13-32 27-35h22c14 3 26 13 27 35z" fill="${f.farbe}"/><path d="M50 72v30" stroke="${f.dunkel}" stroke-width="1.600"/><path d="M39 67c-9 2-18 7-22 16M61 67c9 2 18 7 22 16" stroke="${f.dunkel}" stroke-width="1.600" fill="none" opacity=".5"/>`
    + `<path d="M43 58h14v11c-4 4-10 4-14 0z" fill="${f.haut}" style="filter:brightness(.86)"/><path d="M37 65c7 5 19 5 26 0 3 2 3 6 1 8-8 4-20 4-28 0-2-2-2-6 1-8z" fill="${f.dunkel}"/><path d="M46 73l-5 10 7-5zM52 73l6 9-8-4z" fill="${f.dunkel}"/>`
    + `<ellipse cx="50" cy="46" rx="14.500" ry="16" fill="${f.haut}"/><ellipse cx="35.500" cy="47" rx="2.600" ry="3.800" fill="${f.haut}"/><ellipse cx="64.500" cy="47" rx="2.600" ry="3.800" fill="${f.haut}"/>`
    + `<circle cx="44" cy="46" r="1.900" fill="#241612"/><circle cx="56" cy="46" r="1.900" fill="#241612"/><path d="M50 46.500c-1 3-2 4 .6 4.300" stroke="#7a4a30" stroke-width="1.200" stroke-linecap="round" fill="none" opacity=".7"/>`
    + `${g.vorn || ''}${h.vorn}</g>`
    + (o.stern === 'sheriff' ? stern(74, 80, 15, '#ffcf3f') : o.stern === 'hilfe' ? stern(74, 80, 12, '#d8dde2') : '') + '</svg>';
}

// Rollenbilder für die Karten
export const ROLLENBILD = {
  sheriff: () => bild('#f6c944', '#8a5a10', sternPfad(60, 58, 34) + '<circle cx="60" cy="58" r="13" fill="#fff3c4" stroke="#8a5a10" stroke-width="2.500"/><path d="M53 58l5 5 9-10" stroke="#8a5a10" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  hilfssheriff: () => bild('#d5dbe0', '#4d5a66', sternPfad(60, 58, 30) + '<circle cx="60" cy="58" r="9" fill="#fff" stroke="#4d5a66" stroke-width="2.500"/>'),
  ganove: () => bild('#c8402f', '#4a130c', '<path d="M22 46c8-3 14-20 22-24 5-2 9 2 16 2s11-4 16-2c8 4 14 21 22 24 6 2 7 6 0 9-12 5-64 5-76 0-7-3-6-7 0-9z"/><path d="M34 58h52c2 22-8 40-26 46-18-6-28-24-26-46z" fill="#f0c49c"/><path d="M31 70h58c0 18-10 34-29 40-19-6-29-22-29-40z"/><g fill="#fff"><path d="M41 62h13l-2 6h-9zM66 62h13l-2 6h-9z"/></g><g fill="#1c0a06"><circle cx="48" cy="65" r="2.600"/><circle cx="72" cy="65" r="2.600"/></g><g fill="#ffd9cf"><circle cx="46" cy="82" r="2"/><circle cx="60" cy="88" r="2"/><circle cx="74" cy="82" r="2"/><circle cx="53" cy="97" r="2"/><circle cx="67" cy="97" r="2"/></g>'),
  fremder: () => bild('#4a5f8c', '#141d33', '<path d="M12 50c16-4 22-22 30-28 5-3 11 1 18 1s13-4 18-1c8 6 14 24 30 28 5 2 4 6-2 8-24 7-68 7-92 0-6-2-7-6-2-8z"/><path d="M36 60h48c1 14-4 24-10 28H46c-6-4-11-14-10-28z" fill="#0d1424"/><g fill="#ffd45a"><ellipse cx="50" cy="69" rx="4.500" ry="2.800"/><ellipse cx="70" cy="69" rx="4.500" ry="2.800"/></g><path d="M22 112c2-18 14-25 24-26 8 6 20 6 28 0 10 1 22 8 24 26z"/>'),
};
function sternPfad(x, y, r) { let d = ''; for (let i = 0; i < 10; i++) { const q = i % 2 ? r * 0.46 : r, a = -Math.PI / 2 + i * Math.PI / 5; d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); } return `<path d="${d}z" stroke-linejoin="round"/>` + Array.from({ length: 5 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; return `<circle cx="${(x + Math.cos(a) * r).toFixed(1)}" cy="${(y + Math.sin(a) * r).toFixed(1)}" r="4.500"/>`; }).join(''); }
function bild(farbe, rand, inhalt) { return `<svg viewBox="0 0 120 120" class="rollenbild" aria-hidden="true"><g fill="${farbe}" stroke="${rand}" stroke-width="3" stroke-linejoin="round">${inhalt}</g></svg>`; }
