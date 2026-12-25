// Alle Texte des Spiels: Rollen, Phasen, Spielregeln, Zeitung, Briefe.
// Handy und Leinwand benutzen dieselben Texte. Hier kann man gefahrlos umformulieren.
import { ORTE } from './karte.js?v=2f1eda70fa';

export const goldText = (n) => (n === 1 ? '1 Gold' : n + ' Gold');
export const liste = (a, und = 'und') => (a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' ' + und + ' ' + a[a.length - 1]);
const wahl = (l, n) => l[((n % l.length) + l.length) % l.length];
const tageWort = (n) => (n === 1 ? '1 Tag' : n + ' Tage');

/* ------------------------------------------------------------------
   Rollen
------------------------------------------------------------------ */
export const ROLLEN = {
  sheriff: {
    name: 'Sheriff', mehrzahl: 'Sheriff', farbe: '#e0a92c', team: 'gesetz', offen: true,
    kurz: 'Alle wissen, wer es ist.',
    ziel: (s) => `Haltet die Bande auf, bis nach ${s.runden} Tagen der Zug kommt.`,
    du: (s) => `Du bist das Gesetz, und alle wissen es. Verhindere, dass die Bande ${s.ziel} Gold aus der Stadt schafft. Nach ${s.runden} Tagen kommt der Zug mit Verstärkung. Dann darfst du noch eine Person durchsuchen: Finde den Fremden!`,
    tipps: ['Du musst nie lügen. Hör gut zu, wer sich verplappert.', 'Dein Haftbefehl ist kostbar: Er zeigt allen, ob jemand Gold in der Tasche hat.', 'Wo du nachts selbst Wache hältst, traut sich kaum jemand hin.'],
  },
  hilfssheriff: {
    name: 'Hilfssheriff', mehrzahl: 'Hilfssheriffs', farbe: '#7d8f9e', team: 'gesetz',
    kurz: 'Hält heimlich zum Sheriff.',
    ziel: () => 'Hilft dem Sheriff. Gewinnt mit ihm zusammen.',
    du: (s) => `Du hältst heimlich zum Sheriff und gewinnst mit ihm zusammen. Halte nachts Wache, wo Diebe zuschlagen könnten. Wen du dabei siehst, der ist ein Dieb. Die Bande darf keine ${s.ziel} Gold hinausschaffen.`,
    tipps: ['Du musst nie lügen. Sag, was du gesehen hast, oder zeige es am Handy an.', 'Wache halten geht nur dort, wo du stehst. Geh also schon am Tag an den richtigen Ort.', 'Nur an Goldlagern und Fluchtwegen gibt es etwas zu bewachen.'],
  },
  ganove: {
    name: 'Ganove', mehrzahl: 'Ganoven', farbe: '#b63a28', team: 'bande',
    kurz: 'Stiehlt Gold und schmuggelt es hinaus.',
    ziel: (s) => `Schaffen zusammen ${s.ziel} Gold aus der Stadt. Dann gewinnen sie sofort.`,
    du: (s) => `Du gehörst zur Bande. Stehlt Gold und schmuggelt es über Canyon, Bergpass oder Fähre aus der Stadt. Sind zusammen ${s.ziel} Gold draußen, gewinnt ihr sofort. ${s.ganoven === 2 ? 'Es gibt noch einen zweiten Ganoven' : `Ihr seid ${s.ganoven} Ganoven`}, aber ihr kennt euch noch nicht.`,
    tipps: ['Stehlt ihr zu zweit im selben Lager, bekommt jeder 2 Gold und ihr erkennt euch. Ihr müsst dafür nicht am selben Ort stehen.', 'Du musst nicht direkt am Ort stehen: Stehlen und Schmuggeln geht auch von nebenan.', 'Such dir Orte, an denen auch andere stehen. Dann bist du nicht der einzige Verdächtige.'],
  },
  fremder: {
    name: 'Der Fremde', mehrzahl: 'Der Fremde', farbe: '#4a5f8c', team: 'fremder',
    kurz: 'Spielt ganz allein für sich.',
    ziel: (s) => `Gewinnt allein, wenn die Bande scheitert und er am Ende unentdeckt ${s.fremderBraucht} Gold in der Tasche hat.`,
    du: (s) => `Du spielst ganz allein für dich. Hilf dem Sheriff, die Bande aufzuhalten, und stiehl nebenbei selbst. Hast du am Ende ${s.fremderBraucht} Gold in der Tasche und der Sheriff durchsucht jemand anderen, gewinnst nur du.`,
    tipps: ['Halte am Anfang Wache und sag die Wahrheit. So vertraut dir der Sheriff.', 'Schmuggle nichts hinaus, das hilft nur der Bande. Dein Gold bleibt in der Tasche.', 'Verhaftet dich der Sheriff, ist dein Gold weg. Fang also nicht zu spät an zu sammeln.'],
  },
};

/* ------------------------------------------------------------------
   Aktionen in der Nacht
------------------------------------------------------------------ */
export const AKTIONEN = {
  raub:      { name: 'Stehlen',      knopf: 'Gold stehlen',   satz: '1 Gold aus einem Lager hier oder nebenan. Stiehlt im selben Lager noch jemand, egal von wo aus: 2 für jeden.' },
  schmuggel: { name: 'Schmuggeln',   knopf: 'Hinausschmuggeln', satz: 'Alles Gold aus deiner Tasche über einen Fluchtweg hier oder nebenan bringen.' },
  wache:     { name: 'Wache halten', knopf: 'Wache halten',   satz: 'Nur an deinem Ort. Diebe scheitern dort, und du siehst, wer es war.' },
  schlaf:    { name: 'Schlafen',     knopf: 'Schlafen',       satz: 'Nichts tun. Auch das fällt niemandem auf.' },
};

/* ------------------------------------------------------------------
   Phasen: Was ist gerade dran? (Leinwand: Schritte, Handy: ein Satz)
------------------------------------------------------------------ */
export const ABLAUF = [['tag', 'Tag'], ['haft', 'Haftbefehl'], ['nacht', 'Nacht'], ['morgen', 'Zeitung']];
export const STATION = { tag: 'tag', bewegung: 'tag', haft: 'haft', verhaftung: 'haft', nacht: 'nacht', daemmerung: 'morgen', morgen: 'morgen', anzeigen: 'morgen' };

export function phase(s, name) {
  const sh = name(s.sheriff), letzte = s.runde === s.runden, h = s.haftbefehle;
  switch (s.phase) {
    case 'rollen': return { titel: 'Wer bist du?', schritte: ['Jeder schaut geheim auf sein Handy: Dort steht deine Rolle.', `Nur eine Rolle ist bekannt: ${sh} ist der Sheriff.`, 'Alles klar? Dann „Verstanden“ antippen.'], danach: 'Der erste Tag' };
    case 'tag': return { titel: 'Tag ' + s.runde, unter: 'Beraten und ziehen', schritte: [s.runde === 1 ? 'Alle beginnen auf dem Marktplatz. Wohin wollt ihr?' : 'Redet miteinander: Wer war es letzte Nacht?', 'Wählt am Handy ein Ziel: stehen bleiben oder einen Weg weit gehen.', 'Haben alle gewählt, ziehen alle gleichzeitig.'], danach: h ? 'Der Sheriff darf verhaften' : 'Die Nacht' };
    case 'bewegung': return { titel: 'Tag ' + s.runde, unter: 'Alle sind unterwegs', schritte: ['Schaut genau hin: Wer geht wohin?'], danach: h ? 'Der Sheriff darf verhaften' : 'Die Nacht' };
    case 'haft': return { titel: 'Haftbefehl?', unter: `${sh} entscheidet`, schritte: [`${sh} darf jemanden mit rotem Ring verhaften, muss aber nicht.`, 'Die Satteltasche wird vor allen geöffnet. Gold darin geht zurück in die Bank.', h === 1 ? 'Es ist der letzte Haftbefehl!' : `Noch ${h} Haftbefehle für das ganze Spiel.`], danach: 'Die Nacht' };
    case 'verhaftung': return { titel: 'Verhaftet!', unter: 'Was ist in der Tasche?', schritte: ['Wer verhaftet ist, verpasst diese Nacht und ist morgen wieder frei.'], danach: 'Die Nacht' };
    case 'nacht': return { titel: 'Nacht ' + s.runde, unter: 'Alle handeln geheim', schritte: ['Jeder wählt am Handy: stehlen, schmuggeln, Wache halten oder schlafen.', 'Lasst euch nichts anmerken!', 'Morgen steht in der Zeitung, was passiert ist. Aber nicht, wer es war.'], danach: 'Die Zeitung' };
    case 'daemmerung': return { titel: 'Der Morgen graut', unter: 'Was ist passiert?', schritte: ['Schaut euch an, wo etwas passiert ist.', 'Leuchtende Ringe zeigen, wer nah genug dran war.'], danach: 'Zeitung und Anzeigen' };
    case 'morgen': return { titel: 'Die Zeitung ist da', unter: 'Lesen und anzeigen', schritte: ['Auf dem Handy liegt ein geheimer Brief: Das hast du in der Nacht erlebt.', 'Wer will, zeigt jemanden an. Das darf wahr sein oder gelogen!', 'Alle Anzeigen erscheinen gleichzeitig auf der Leinwand.'], danach: letzte ? 'Der Zug kommt!' : 'Tag ' + (s.runde + 1) };
    case 'anzeigen': return { titel: 'Die Anzeigen', unter: 'Wahr oder gelogen?', schritte: ['Eine Wache steht immer genau am Ort. Wer woanders stand, vermutet nur. Oder war selbst dabei!'], danach: letzte ? 'Der Zug kommt!' : 'Tag ' + (s.runde + 1) };
    case 'ankunft': return { titel: 'Der Zug kommt!', unter: 'Hört ihr die Pfeife?', schritte: ['Die Bande hat es nicht geschafft: Die Marshals sind da.', 'Aber wo steckt der Fremde?'], danach: 'Der Sheriff durchsucht eine Person' };
    case 'showdown': return { titel: 'Der Zug ist da!', unter: `${sh} entscheidet`, schritte: ['Die Bande hat es nicht geschafft. Aber wo steckt der Fremde?', `${sh} darf genau eine Person durchsuchen.`, `Hat der Fremde ${s.fremderBraucht} Gold und wird nicht erwischt, gewinnt er allein.`], danach: 'Die Auflösung' };
    case 'durchsuchung': return { titel: 'Durchsuchung', unter: 'Was ist in der Tasche?', schritte: ['Gleich wissen es alle.'], danach: 'Die Auflösung' };
    case 'ende': return { titel: 'Ende', unter: 'Die ganze Wahrheit', schritte: ['Jetzt kommt heraus, wer was getan hat.'], danach: '' };
  }
  return { titel: '', schritte: [], danach: '' };
}

/* ------------------------------------------------------------------
   Spielregeln zum Ausklappen (Handy und Leinwand)
------------------------------------------------------------------ */
// v: { runden, ziel, haftbefehle, besetzung: [rollen], fremderBraucht }
export function regeln(v) {
  const n = (r) => v.besetzung.filter((x) => x === r).length, hilfe = n('hilfssheriff'), ganoven = n('ganove');
  return [
    { id: 'worum', titel: 'Worum geht es?', text: [
      `In Rostwasser liegt Gold in der <b>Bank</b>, im <b>Minenkontor</b> und am <b>Bahnhof</b>. Die Ganoven wollen <b>${v.ziel} Gold</b> stehlen und aus der Stadt schaffen. Der Sheriff will das verhindern, bis nach <b>${tageWort(v.runden)}</b> der Zug mit Verstärkung kommt.`,
      'Das Besondere: Nur der Sheriff ist bekannt. Alle anderen Rollen sind geheim. Ihr müsst herausfinden, wer zu wem gehört.'] },
    { id: 'rollen', titel: 'Wer spielt mit?', punkte: [
      '<b>Sheriff</b> (1, bekannt): hält die Bande auf. Darf verhaften.',
      ...(hilfe ? [`<b>Hilfssheriff</b> (${hilfe}, geheim): hält zum Sheriff und gewinnt mit ihm.`] : []),
      `<b>Ganoven</b> (${ganoven}, geheim): spielen zusammen, kennen sich am Anfang aber nicht.`,
      `<b>Der Fremde</b> (1, geheim): spielt allein. Er gewinnt, wenn die Bande scheitert und er am Ende unentdeckt ${v.fremderBraucht} Gold in der Tasche hat.`] },
    { id: 'tag', titel: 'Der Tag', punkte: [
      'Alle reden miteinander, so viel sie wollen. Schwindeln ist erlaubt.',
      'Jeder wählt geheim ein Ziel: <b>stehen bleiben</b> oder <b>einen Weg weit</b> gehen. Dann ziehen alle gleichzeitig.',
      `Danach darf der Sheriff jemanden <b>verhaften</b>, der auf seinem Ort oder einen Weg entfernt steht. Er hat nur <b>${v.haftbefehle} Haftbefehle</b> für das ganze Spiel.`] },
    { id: 'nacht', titel: 'Die Nacht', punkte: [
      '<b>Stehlen:</b> 1 Gold aus einem Lager am eigenen Ort oder nebenan. Mehr als 3 Gold passen nicht in die Satteltasche. Stehlen in einer Nacht zwei im <b>selben Lager</b>, bekommt jeder 2 und sie erkennen sich. Sie müssen dafür nicht am selben Ort stehen, und auch der Fremde zählt mit.',
      '<b>Schmuggeln:</b> Das Gold aus der Tasche über Canyon, Bergpass oder Flussfähre hinausbringen, vom Ort selbst oder von nebenan.',
      '<b>Wache halten:</b> nur am eigenen Ort. Stehlen und Schmuggeln scheitern dort, und die Wache sieht, wer es war. Wacht der Sheriff selbst, erfahren es alle, und die Beute ist weg.',
      '<b>Schlafen:</b> nichts tun.'] },
    { id: 'morgen', titel: 'Zeitung und Anzeigen', punkte: [
      'Die Zeitung meldet, <b>was</b> passiert ist und <b>wer in der Nähe</b> war. Der Täter ist immer darunter.',
      'Auf dem Handy liegt ein geheimer Brief mit dem, was du selbst erlebt hast.',
      'Wer will, zeigt jemanden an. Das darf <b>wahr oder gelogen</b> sein. Alle Anzeigen erscheinen gleichzeitig auf der Leinwand.',
      'Eine Wache steht immer genau am Ort. Deshalb steht bei jeder Anzeige, ob der Kläger selbst dort war.'] },
    { id: 'haft', titel: 'Verhaftet, und jetzt?', punkte: [
      'Die Satteltasche wird vor allen geöffnet. Gold darin geht zurück in die Bank.',
      'Du verpasst nur diese eine Nacht. Am Morgen bist du frei, stehst am Sheriffbüro und kannst an diesem Tag nicht noch einmal verhaftet werden.',
      'Niemand scheidet aus. Alle spielen bis zum Schluss mit.'] },
    { id: 'ende', titel: 'Wer gewinnt?', punkte: [
      `<b>Die Bande</b> gewinnt sofort, wenn ${v.ziel} Gold aus der Stadt sind.`,
      `Kommt vorher der Zug (nach ${tageWort(v.runden)}), darf der Sheriff <b>eine Person durchsuchen</b>.`,
      `Hat der Fremde ${v.fremderBraucht} Gold in der Tasche und wird nicht durchsucht, gewinnt <b>der Fremde</b> allein.`,
      `Sonst gewinnt <b>das Gesetz</b>: der Sheriff${hilfe ? ' und der Hilfssheriff' : ''}.`] },
    { id: 'karte', titel: 'Die Karte lesen', punkte: [
      '<span class="ring gold"></span> <b>Goldener Ring:</b> Goldlager. Hier wird gestohlen.',
      '<span class="ring tuerkis"></span> <b>Türkiser Ring:</b> Fluchtweg. Hier geht Gold hinaus.',
      '<span class="ring hell"></span> <b>Heller Ring:</b> normaler Ort zum Durchgehen und Verstecken in der Menge.',
      'Die hellen Punkte sind die Wege. Ein Weg ist immer genau ein Zug.'] },
  ];
}

/* ------------------------------------------------------------------
   Zeitung
------------------------------------------------------------------ */
const SCHLAG = {
  raub: {
    bank: ['Bank ausgeraubt!', 'Griff in die Bankkasse', 'Tresor geknackt!', 'Einbruch in der Bank'],
    mine: ['Kontor geplündert!', 'Dieb im Minenkontor', 'Goldstaub und Spuren', 'Einbruch im Kontor'],
    bahnhof: ['Diebe am Bahnhof!', 'Goldkiste geknackt', 'Nächtlicher Griff am Gleis', 'Bahnhof bestohlen'],
  },
  raubNein: ['Raub vereitelt!', 'Wache verjagt Dieb', 'Dieb flieht ohne Beute', 'Zu früh gefreut!'],
  schmuggel: {
    canyon: ['Gold im Canyon verschwunden', 'Spuren im roten Sand', 'Schmuggler im Canyon!'],
    pass: ['Gold über den Berg', 'Nachts am Bergpass …', 'Schmuggler am Pass!'],
    faehre: ['Gold über den Fluss', 'Schwarze Fracht auf der Fähre', 'Ruderschläge bei Nacht'],
  },
  schmuggelNein: ['Schmuggler gestoppt!', 'Fluchtweg versperrt', 'Umkehren, bitte!'],
  ertappt: ['Auf frischer Tat ertappt!', 'Sheriff schnappt zu!', 'Hände hoch!'],
  ruhig: ['Ruhige Nacht in Rostwasser', 'Nichts passiert', 'Stille Nacht am Fluss', 'Nur die Kojoten heulten'],
};
const RUHIG = ['Alle Goldlager sind unberührt. Der Redakteur langweilt sich.', 'Kein Einbruch, kein Schmuggel. Verdächtig ruhig, sagen die Leute.', 'Die Laternen brannten, die Eulen riefen, das Gold blieb liegen.', 'Selbst der Nachtwächter schlief ein. Zum Glück die Diebe auch.'];

// { titel, text } für ein Ereignis. nr = Tag (wählt mit dem Würfel der Partie die Überschrift, überall gleich)
export function meldung(e, tag, s, name) {
  const nr = tag + (s.wuerfel || 0), o = ORTE[e.ort], taeter = e.ertappt.map((t) => name(t.id));
  if (e.ertappt.length) {
    const g = e.ertappt.reduce((a, t) => a + t.gold, 0);
    return { titel: wahl(SCHLAG.ertappt, nr), text: `Sheriff ${name(s.sheriff)} hielt ${o.wo} selbst Wache und erwischte ${liste(taeter)} beim ${e.art === 'raub' ? 'Stehlen' : 'Schmuggeln'}. ${g ? goldText(g) + ' aus der Satteltasche ' + (g === 1 ? 'geht' : 'gehen') + ' zurück in die Bank.' : 'Die Satteltasche war leer.'}` };
  }
  if (e.art === 'raub') return e.erfolg
    ? { titel: wahl(SCHLAG.raub[e.ort], nr), text: `${o.wo[0].toUpperCase() + o.wo.slice(1)} ${e.menge === 1 ? 'fehlt' : 'fehlen'} ${goldText(e.menge)}.${e.menge > 1 ? ' Da waren mindestens zwei Diebe am Werk!' : ''}` }
    : { titel: wahl(SCHLAG.raubNein, nr + e.ort.length), text: `${o.wo[0].toUpperCase() + o.wo.slice(1)} stand jemand Wache. Der Dieb floh ohne Gold, aber die Wache weiß, wer es war.` };
  return e.erfolg
    ? { titel: wahl(SCHLAG.schmuggel[e.ort], nr), text: `${goldText(e.menge)} ${e.menge === 1 ? 'wurde' : 'wurden'} ${o.ueber} aus der Stadt gebracht.` }
    : { titel: wahl(SCHLAG.schmuggelNein, nr + e.ort.length), text: `${o.wo[0].toUpperCase() + o.wo.slice(1)} stand jemand Wache. Das Gold blieb in der Stadt, und die Wache weiß, wer es war.` };
}
export const ruhigeNacht = (tag, s) => ({ titel: wahl(SCHLAG.ruhig, tag + (s.wuerfel || 0)), text: wahl(RUHIG, tag + (s.wuerfel || 0)) });

/* ------------------------------------------------------------------
   Briefe am Morgen (geheim, nur am eigenen Handy)
------------------------------------------------------------------ */
// b: Eintrag aus den Regeln, name: id → Name, rolle: eigene Rolle. Ergebnis: { titel, text, wichtig }
export function brief(b, name, rolle, sheriff) {
  const o = ORTE[b.ort], leute = (l) => liste(l.map((id) => `<b>${name(id)}</b>`)), p = b.partner || [];
  const bekannt = p.length ? ` ${leute(p)} ${p.length === 1 ? 'war' : 'waren'} auch da! Jetzt kennt ihr euch.${rolle === 'ganove' && !b.art.startsWith('schmuggel') ? ` Aber Vorsicht: Auch der Fremde stiehlt.` : ''}` : '';
  // Gemeinsam gestohlen: dazusagen, warum es 2 Gold gab
  const mitdieb = p.length ? ` ${leute(p)} ${p.length === 1 ? 'hat' : 'haben'} dort auch gestohlen!${b.menge === 2 ? ' Deshalb hast du 2 Gold bekommen statt 1.' : ''} Jetzt kennt ihr euch.${rolle === 'ganove' ? ' Aber Vorsicht: Auch der Fremde stiehlt.' : ''}` : '';
  switch (b.art) {
    case 'schlaf': return { titel: 'Gut geschlafen', text: 'Du hast tief und fest geschlafen. Von dem, was draußen los war, hast du nichts mitbekommen.' };
    case 'haft': return { titel: 'Wieder frei', text: 'Das war eine Nacht auf der harten Pritsche im Gefängnis. Jetzt bist du wieder frei. Heute kann dich der Sheriff nicht noch einmal verhaften.' };
    case 'wache': {
      const mit = b.mit.length ? ` ${leute(b.mit)} ${b.mit.length === 1 ? 'hat' : 'haben'} mit dir Wache gehalten.` : '';
      if (!b.gesehen.length) return { titel: 'Alles ruhig', text: `Du hast ${o.wo} Wache gehalten. Niemand ließ sich blicken.${mit}` };
      return { titel: 'Du hast jemanden gesehen!', wichtig: true, text: `Du hast ${o.wo} Wache gehalten und ${leute(b.gesehen)} beim ${b.tat === 'raub' ? 'Stehlen' : 'Schmuggeln'} gesehen!${mit}${rolle === 'sheriff' ? ' Das steht auch in der Zeitung.' : ' Der Versuch ist gescheitert. Nur du weißt, wer es war.'}` };
    }
    case 'raub': return b.menge ? { titel: goldText(b.menge) + ' gestohlen', wichtig: p.length > 0, text: `Du hast ${o.wo} ${goldText(b.menge)} gestohlen. Niemand hat Wache gehalten.${mitdieb}` } : { titel: 'Leer ausgegangen', text: `Du warst ${o.wo}, aber die Kiste war schon leer.${mitdieb}` };
    case 'schmuggel': return { titel: goldText(b.menge) + ' hinausgeschafft', wichtig: p.length > 0, text: `Du hast ${goldText(b.menge)} ${o.ueber} aus der Stadt gebracht. Deine Satteltasche ist jetzt leer.${bekannt}` };
    case 'raubWache': return { titel: 'Eine Wache hat dich gesehen!', wichtig: true, text: `Du wolltest ${o.wo} stehlen, aber dort stand eine Wache. Du bist ohne Beute geflohen. Die Wache weiß, dass du es warst!${bekannt}` };
    case 'schmuggelWache': return { titel: 'Eine Wache hat dich gesehen!', wichtig: true, text: `Du wolltest Gold ${o.ueber} bringen, aber dort stand eine Wache. Dein Gold hast du noch. Die Wache weiß, dass du es warst!${bekannt}` };
    case 'ertappt': return { titel: 'Erwischt!', wichtig: true, text: `Sheriff ${name(sheriff)} hat dich ${o.wo} beim ${b.tat === 'raub' ? 'Stehlen' : 'Schmuggeln'} erwischt. Alle wissen es jetzt. ${b.menge ? goldText(b.menge) + ' aus deiner Tasche ' + (b.menge === 1 ? 'ist' : 'sind') + ' weg. ' : ''}Du wachst vor dem Sheriffbüro auf.${bekannt}` };
  }
  return { titel: '', text: '' };
}

// Was hat jemand in einer Nacht wirklich getan? (Auflösung am Ende)
export function wahrheit(t) {
  if (!t) return '';
  const o = ORTE[t.ziel];
  if (t.art === 'haft') return 'saß im Gefängnis';
  if (t.art === 'schlaf') return 'hat geschlafen';
  if (t.art === 'wache') return `hielt ${o.wo} Wache${t.folge === 'gesehen' ? ' und sah alles' : ''}`;
  if (t.art === 'raub') return t.folge === 'ok' ? (t.menge ? `stahl ${o.wo} ${goldText(t.menge)}` : `kam ${o.wo} zu spät`) : `wollte ${o.wo} stehlen${t.folge === 'ertappt' ? ' und wurde ertappt' : ', aber da stand eine Wache'}`;
  return t.folge === 'ok' ? `schmuggelte ${goldText(t.menge)} ${o.ueber}` : `wollte ${o.ueber} schmuggeln${t.folge === 'ertappt' ? ' und wurde ertappt' : ', aber da stand eine Wache'}`;
}

export const SIEG = {
  bande: { titel: 'Die Bande gewinnt!', text: (s) => `${s.draussen} Gold sind aus der Stadt. Die Ganoven reiten in den Sonnenuntergang.` },
  gesetz: { titel: 'Das Gesetz gewinnt!', text: () => 'Der Zug ist da, das Gold ist sicher. Rostwasser kann ruhig schlafen.' },
  fremder: { titel: 'Der Fremde gewinnt!', text: (s) => `Niemand hat aufgepasst: Mit ${s.fremderBraucht} Gold in der Tasche steigt der Fremde in den Zug und winkt.` },
};
