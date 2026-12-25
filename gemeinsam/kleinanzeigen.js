// Die Kleinanzeigen unten im Rostwasser-Boten.
//
// Jede Zeitung zeigt drei zufällige. Was schon dran war, kommt erst wieder, wenn alle anderen auch dran waren
// (das merkt sich der Browser der Leinwand, auch von einem Spieleabend zum nächsten).
//
// Neue dazuschreiben: Überschrift bis 18 Zeichen, Text bis 92 Zeichen, sonst wird die Zeitung zu hoch.
// Nichts schreiben, was wie ein Hinweis auf den Täter klingt.
export const KLEINANZEIGEN = [
  /* Tiere */
  ['Entlaufen', 'Maultier „Herzog“, stur, hört auf nichts. Finder darf es behalten.'],
  ['Mietstall', 'Pferd „Blitz“ zu vermieten. Der Name ist ein Scherz.'],
  ['Zu verschenken', 'Hahn, sehr pünktlich. Leider vier Uhr pünktlich.'],
  ['Gesucht', 'Jemand, der meinem Esel erklärt, dass er kein Schoßhund ist.'],
  ['Entlaufen', 'Huhn „Herzogin“. Besondere Merkmale: sieht aus wie ein Huhn.'],
  ['Zugelaufen', 'Kojote, behauptet, ein Hund zu sein. Wir lassen ihn vorerst in dem Glauben.'],
  ['Tausche', 'Zwei faule Katzen gegen eine fleißige. Oder gegen eine Maus mit Manieren.'],
  ['Verkaufe', 'Wachhund, schläft gern und tief. Einbrecher loben ihn sehr.'],
  ['Entflogen', 'Papagei. Kennt leider alle Geheimnisse der Familie. Hoher Finderlohn!'],
  ['Warnung', 'Die Ziege am Rathaus frisst Aushänge. Dieser hier ist schon der vierte.'],
  ['Pferdemarkt', 'Stute, sanft und treu. Geht nur rechtsherum. Ideal für Rundreisen.'],
  ['Gesucht', 'Reitlehrer für ein Pferd. Der Reiter kann es schon.'],
  ['Zu vermieten', 'Esel. Kennt den Weg. Nimmt aber einen anderen.'],
  ['Tierarzt', 'Heute Sprechstunde für Kühe. Bitte im Wartezimmer nicht muhen.'],
  ['Kuh vermisst', 'Schwarz mit weißen Flecken. Oder weiß mit schwarzen. Wir streiten noch.'],
  ['Schafschur', 'Am Samstag. Wer seinen Friseur leid ist, stellt sich hinten an.'],
  ['Geflügelverein', 'Der Hühnerchor probt jetzt sonntags. Die Nachbarn ziehen samstags um.'],
  ['Imkerei', 'Honig zu verkaufen. Abholung bitte zügig und in dicker Kleidung.'],
  ['Achtung', 'Wer es in der Schublade rasseln hört: Es ist keine Babyrassel.'],
  ['Zu verkaufen', 'Sattel, einmal benutzt. Das Pferd war dagegen.'],
  ['Hundeschule', 'Der Kurs fällt aus. Die Hunde haben den Lehrer an die Leine genommen.'],
  ['Gefunden', 'Ein Hufeisen. Das Pferd dazu läuft seitdem im Kreis.'],
  ['Zugelaufen', 'Schildkröte. Sie muss schon sehr lange unterwegs gewesen sein.'],
  ['Kojotenverein', 'Heulen jetzt auch mit Noten. Vollmond bringen wir mit.'],

  /* Läden und Handwerk */
  ['Badehaus', 'Samstag frisches Wasser! Wer Freitag kommt, badet billiger.'],
  ['Schmiede', 'Hufeisen, Nägel, Bratpfannen. Bitte nicht alles auf einmal ausprobieren.'],
  ['Zu verkaufen', 'Hut, kaum getragen, ein kleines Loch. Vorbesitzer braucht ihn nicht mehr.'],
  ['Barbier', 'Haarschnitt 10 Cent. Gerader Haarschnitt 15 Cent.'],
  ['Barbier', 'Heute Bart zum halben Preis. Welche Hälfte, entscheidet der Barbier.'],
  ['Hutmacher', 'Hüte für Leute mit großen Plänen. Leider nur in kleinen Größen.'],
  ['Schneiderin', 'Ich flicke Hosen. Auf Wunsch auch im Galopp.'],
  ['Schuster', 'Ihre Stiefel quietschen? Das machen wir ohne Aufpreis.'],
  ['Gemischtwaren', 'Wir haben alles! Außer dem, was Sie suchen.'],
  ['Gemischtwaren', 'Nägel eingetroffen! Die Hämmer folgen im Frühjahr.'],
  ['Gemischtwaren', 'Regenschirme stark reduziert. Seit elf Jahren.'],
  ['Bäckerei', 'Brot von gestern zum Preis von morgen.'],
  ['Bäckerei', 'Unsere Brötchen sind so hart wie unsere Arbeit.'],
  ['Fleischerei', 'Würste nach Geheimrezept. Bitte fragen Sie nicht. Wirklich nicht.'],
  ['Uhrmacher', 'Geöffnet von neun bis fünf. Ungefähr.'],
  ['Uhrmacher', 'Rathausuhr repariert. Sie geht jetzt in die andere Richtung falsch.'],
  ['Tischler', 'Stühle mit drei Beinen im Angebot. Für Leute mit Gleichgewicht.'],
  ['Fassmacher', 'Fässer in allen Größen. Im großen wohnt jemand, bitte anklopfen.'],
  ['Fotograf', 'Bitte eine Stunde nicht bewegen. Der Nächste, bitte!'],
  ['Fotograf', 'Familienbilder! Unbeliebte Onkel lassen wir gegen Aufpreis weg.'],
  ['Drogerie', 'Wundermittel gegen alles. Nebenwirkungen: ebenfalls alles.'],
  ['Drogerie', 'Haarwasser eingetroffen. Wirkt sogar bei Bürsten.'],
  ['Wäscherei', 'Weiße Hemden werden braun, braune bleiben braun. Wir arbeiten daran.'],
  ['Wäscherei', 'Eine Socke übrig. Wie jede Woche.'],
  ['Brillen', 'Neue Lieferung! Den Laden finden Sie, wenn Sie schon eine haben.'],
  ['Schildermaler', 'Schilder aller Art. Jetzt auch mit korekter Rechtschreibung.'],
  ['Dachdecker', 'Repariere Dächer nur bei Sonne. Bei Regen wird man ja nass.'],
  ['Brunnenbauer', 'Drei Löcher gegraben, eins davon nass. Angebote für die anderen erbeten.'],
  ['Zu verkaufen', 'Seife, kaum benutzt. Der Vorbesitzer war Goldgräber.'],
  ['Kerzenmacher', 'Kerzen aus echtem Wachs. Bitte am oberen Ende anzünden.'],
  ['Zu verkaufen', 'Spiegel. Grund: jeden Morgen schlechte Nachrichten.'],
  ['Friseurin', 'Locken halten eine Woche. Bei Wind eine Minute.'],
  ['Teppiche', 'Teppiche in Staubfarbe. Man sieht wirklich nichts.'],
  ['Eisenwaren', 'Schraube locker? Wir haben noch mehr davon.'],

  /* Essen und Saloon */
  ['Gesucht', 'Klavierspieler für den Saloon. Muss schnell unter dem Klavier verschwinden können.'],
  ['Waffelbäckerei', 'Heute Waffeln in Hufeisenform. Bringen Glück und Bauchweh.'],
  ['Rezept', 'Bohnen. Dazu Bohnen. Als Nachtisch: Rätsel, was es morgen gibt.'],
  ['Saloon', 'Unsere Suppe ist jetzt auch warm erhältlich.'],
  ['Saloon', 'Neu bei uns: Stühle! Wer bisher stand, darf sich setzen.'],
  ['Saloon', 'Wer die Schwingtür aushängt, hängt sie bitte auch wieder ein.'],
  ['Saloon', 'Heute Limonade. Morgen Limonade mit Zitrone.'],
  ['Speisekarte', 'Montag Eintopf. Dienstag, was vom Montag übrig ist. Mittwoch lüften.'],
  ['Rezept', 'Kaktuskuchen: Zuerst die Stacheln entfernen. Das fehlte in der letzten Ausgabe.'],
  ['Rezept', 'Cowboykaffee: So lange kochen, bis der Löffel steht. Dann kauen.'],
  ['Kochkurs', 'Thema heute: Wasser. Nächste Woche für Fortgeschrittene: heißes Wasser.'],
  ['Pfannkuchen', 'Wettessen am Sonntag. Der Titelverteidiger ist noch satt vom letzten Jahr.'],
  ['Gesucht', 'Neuer Koch. Der alte hat seine eigene Suppe probiert.'],
  ['Eisverkauf', 'Frisches Eis! Bitte schnell kommen. Sehr schnell. Schade.'],
  ['Obststand', 'Äpfel, leicht angebissen. Das Pferd entschuldigt sich.'],
  ['Kuchenbasar', 'Der Kuchen ist weg. Die Krümel gehen auf Spende.'],
  ['Käse', 'Reifer Käse abzugeben. Kommt auf Zuruf.'],
  ['Eintopfbude', 'Schärfstes Chili der Gegend. Löschwasser kostet extra.'],
  ['Zu verkaufen', 'Kochbuch, Seite 12 fehlt. Daher auch die Sache mit dem Pudding.'],
  ['Marmelade', 'Großmutters Himbeere, Jahrgang 1861. Die Gläser gehen nicht mehr auf.'],
  ['Picknick', 'Sonntag am Fluss. Für Ameisen ist gesorgt.'],
  ['Eierverkauf', 'Frische Eier. Das Huhn besteht auf Barzahlung.'],
  ['Teestube', 'Wir führen jetzt auch Tee.'],
  ['Gewürze', 'Pfeffer im Angebot. Hatschi. Verzeihung, der Setzer steht daneben.'],

  /* Verloren und gefunden */
  ['Fundbüro', 'Ein linker Stiefel. Der rechte lief vermutlich allein weiter.'],
  ['Fundsache', 'Schlüssel gefunden. Passt an der Bank. Bitte nicht nachfragen, woher wir das wissen.'],
  ['Verloren', 'Geduld. Zuletzt gesehen in der Schlange am Postschalter.'],
  ['Gefunden', 'Ein Gebiss. Bitte lächelnd abholen, dann wissen wir Bescheid.'],
  ['Verloren', 'Meine Brille. Kann diese Anzeige leider nicht selbst lesen.'],
  ['Gefunden', 'Die Nadel im Heuhaufen. Falls noch jemand sucht: erledigt.'],
  ['Verloren', 'Den roten Faden. Wo war ich? Ach ja: Butter, zwei Pfund.'],
  ['Gefunden', 'Hut mit Kaninchen. Der Zauberer möge sich bitte melden.'],
  ['Verloren', 'Schatzkarte. Das Kreuz ist nur ein Kaffeefleck, ehrlich.'],
  ['Gefunden', 'Ein Regenschirm. Hier weiß niemand, was das ist.'],
  ['Verloren', 'Mein Gedächtnis. Wer weiß, wem es gehört, sage mir bitte Bescheid.'],
  ['Gefunden', 'Taschenuhr, steht auf halb drei. Zweimal am Tag stimmt das sogar.'],
  ['Fundbüro', 'Das Fundbüro ist umgezogen und wird derzeit gesucht.'],
  ['Fundbüro', 'Drei Hüte, zwei Handschuhe, ein Onkel. Abholung bitte bis Freitag.'],
  ['Verloren', 'Linker Handschuh. Gebe zur Not auch den rechten her.'],
  ['Gefunden', 'Ein Hosenknopf. Irgendwo wird es gerade peinlich.'],
  ['Verloren', 'Mundharmonika. Die Nachbarn bitten, nicht zu suchen.'],

  /* Amtliches */
  ['Bekanntmachung', 'Das Anbinden von Kakteen vor dem Rathaus ist verboten.'],
  ['Bekanntmachung', 'Das Rathaus war gestern geschlossen. Es hat niemand bemerkt.'],
  ['Bekanntmachung', 'Schnelles Reiten in der Hauptstraße ist verboten. Langsames wird belächelt.'],
  ['Bekanntmachung', 'Pferde bitte nicht im Halteverbot anbinden. Auch nicht nur ganz kurz.'],
  ['Bürgermeister', 'Ich halte alle Versprechen. Sie liegen gut verschlossen im Schrank.'],
  ['Bürgermeister', 'Die Rede von gestern wird heute fortgesetzt. Bitte Kissen mitbringen.'],
  ['Wahlamt', 'Diesmal werden die Stimmen gezählt. Wer zählen kann, melde sich bitte.'],
  ['Steueramt', 'Der Steuereintreiber kommt am Montag. Alle anderen verreisen am Sonntag.'],
  ['Verordnung', 'Rollende Sträucher haben ab sofort die rechte Straßenseite zu benutzen.'],
  ['Straßenbau', 'Die Hauptstraße bekommt ein neues Schlagloch. Das alte war voll.'],
  ['Einwohneramt', 'Einwohnerzahl berichtigt. Wir hatten zwei Pferde mitgezählt.'],
  ['Feuerwehr', 'Eimer gesucht. Der andere hat ein Loch.'],
  ['Feuerwehr', 'Übung am Samstag. Bitte vorher nichts anzünden, wir üben ja noch.'],
  ['Gericht', 'Der Prozess gegen den Wind ist vertagt. Der Angeklagte war schon weiter.'],
  ['Standesamt', 'Hochzeiten jetzt auch mittwochs. Umtausch weiterhin ausgeschlossen.'],
  ['Friedensrichter', 'Der Streit um den Gartenzaun ist beigelegt. Der Zaun ist weg.'],
  ['Steckbrief', 'Berichtigung: Der Gesuchte hat keinen Schnurrbart. Das war der Pinsel.'],
  ['Gefängnis', 'Zimmer mit Aussicht. Gestreifter Aussicht.'],
  ['Bank', 'Geöffnet von neun bis zwölf. Wir bitten alle Besucher, sich daran zu halten.'],
  ['Eichamt', 'Ein Pfund wiegt ab morgen wieder ein Pfund. Wir bitten um Entschuldigung.'],

  /* Verdächtiges */
  ['Detektiv', 'Ich finde alles! Nur mein Büro gerade nicht. Bitte winken.'],
  ['Alibis', 'Frische Alibis! Heute zwei zum Preis von einem.'],
  ['Maskenladen', 'Schwarze Augenmasken. Natürlich nur für den Karneval.'],
  ['Geheimbund', 'Treffen heute um acht am geheimen Ort. Bitte weitersagen.'],
  ['Sattlerei', 'Satteltaschen in Übergröße. Wir stellen keine Fragen.'],
  ['Umfrage', 'Neun von zehn Bürgern fühlen sich beobachtet. Der zehnte steht hinter dir.'],
  ['Kartenspiel', 'Mein fünftes Ass ist weg. Der Finder behalte es bitte für sich.'],
  ['Pokerrunde', 'Mitspieler mit ehrlichem Gesicht gesucht. Und mit vollem Geldbeutel.'],

  /* Schule, Kurse, Vereine */
  ['Schule', 'Morgen fällt der Unterricht aus. Der Lehrer hat das Lasso gefunden.'],
  ['Schule', 'Aufsatzthema: „Warum ich gestern nicht da war“. Abgabe war gestern.'],
  ['Schule', 'Rechnen fällt aus. Drei von zwei Schülern fanden das gut.'],
  ['Schule', 'Klassenausflug in die Wüste. Treffpunkt: vor der Tür.'],
  ['Kurse', 'Lassowerfen für Anfänger. Bitte jemanden mitbringen, der Sie losbindet.'],
  ['Kurse', 'Geheimschrift lernen! Ort und Zeit: Qrx pfüü, wmpf Uhr.'],
  ['Kurse', 'Pfeifen auf zwei Fingern. Eigene Finger sind mitzubringen.'],
  ['Kurse', 'Mutig in zehn Stunden. Die ersten neun finden im Hellen statt.'],
  ['Kurse', 'Pokern für Ehrliche. Dauert nie lange.'],
  ['Leseabend', '„Der lange Ritt“, Band eins bis neun. Decken werden gestellt.'],
  ['Bücherei', 'Das Buch ist wieder da! Bitte der Reihe nach.'],
  ['Bücherei', 'Letzte Seite von „Wer war der Dieb?“ gesucht. Wir platzen vor Neugier.'],
  ['Strickclub', 'Wir stricken Mützen für Kakteen. Fingerhüte sind Pflicht.'],
  ['Angelverein', 'Der größte Fisch war sooo groß. Leider ist diese Spalte zu schmal.'],
  ['Schachclub', 'Beide Mitglieder treffen sich am Dienstag. Zuschauer bitte leise gähnen.'],
  ['Turnverein', 'Hufeisenwerfen am Sonntag. Bitte vorher das Pferd entfernen.'],
  ['Blaskapelle', 'Wer hat unseren Takt gesehen? Er ist uns beim Marschieren entwischt.'],
  ['Musikverein', 'Banjospieler sucht Zuhörer. Zahle gut.'],
  ['Schwimmkurs', 'Wir beginnen am Ufer. Wer dort bleibt, hat bestanden.'],
  ['Wanderverein', 'Rundweg am Sonntag. Letztes Jahr fehlt uns noch.'],

  /* Bühne */
  ['Theater', 'Heute: „Der Mann mit dem Bart“. Morgen: „Der Mann ohne Bart“.'],
  ['Kirche', 'Der Chor sucht jemanden, der singen kann. Bitte dringend melden.'],
  ['Theater', 'Das Stück „Die große Stille“ wurde wegen Lärms abgebrochen.'],
  ['Theater', 'Rolle frei: „Dritter Kaktus von links“. Stehvermögen erwünscht.'],
  ['Theater', 'Der Vorhang klemmt. Das Publikum lobte trotzdem den Stoff.'],
  ['Oper', 'Die Sängerin traf jeden Ton. Einige haben sich noch nicht erholt.'],
  ['Zauberer', 'Ich lasse Dinge verschwinden. Zuletzt leider meinen Koffer.'],
  ['Wahrsagerin', 'Ich wusste, dass Sie das lesen.'],
  ['Wahrsagerin', 'Heute geschlossen, wegen unvorhergesehener Umstände.'],
  ['Wahrsagerin', 'Zukunft 10 Cent. Gute Zukunft 20 Cent.'],
  ['Zirkus', 'Stärkster Mann der Welt sucht Hilfe mit einem Gurkenglas.'],
  ['Zirkus', 'Der Löwe sucht einen neuen Dompteur. Den alten mochte er sehr.'],
  ['Zirkus', 'Heute tritt der Unsichtbare auf. Er war gestern auch schon da.'],
  ['Zirkus', 'Der Seiltänzer lässt sich entschuldigen. Er hängt gerade etwas in der Luft.'],

  /* Reise */
  ['Kutsche', 'Abfahrt um neun. Oder wenn das Pferd möchte.'],
  ['Kutsche', 'Jetzt täglich nach Osten! An der Rückfahrt arbeiten wir noch.'],
  ['Eisenbahn', 'Unsere Sitzplätze gibt es jetzt auch zum Sitzen.'],
  ['Wegweiser', 'Das Schild „Rostwasser 2 Meilen“ stimmt nur aus einer Richtung.'],
  ['Planwagen', 'Gebraucht, sechs Sitze, drei Räder. Fährt am besten bergab.'],
  ['Reisegefährte', 'Gesucht für die Fahrt nach Kalifornien. Sie schieben, ich lenke.'],
  ['Umzüge', 'Wir packen alles ein. Auch Sie, wenn Sie nicht aufpassen.'],
  ['Landkarten', 'Völlig neu gezeichnet! Die Berge sind jetzt an der richtigen Stelle.'],
  ['Kompass', 'Zu verkaufen. Zeigt zuverlässig zum nächsten Saloon.'],
  ['Reisebericht', 'Ich war in der Nachbarstadt. Dort ist es genauso, nur mit Zaun.'],
  ['Hotel', 'Alle Zimmer mit Bett. Fast alle Betten mit Matratze.'],
  ['Hotel', 'Gäste werden gebeten, ihre Pferde nicht mit aufs Zimmer zu nehmen.'],
  ['Hotel', 'Weckdienst: Wir haben einen Hahn und eine Trompete. Sie haben die Wahl.'],
  ['Post', 'Brief für „den Langen mit dem Hut“ liegt bereit. Es kommen 40 Leute infrage.'],
  ['Telegraf', 'Stopp. Bitte nicht nach jedem Wort Stopp sagen. Stopp.'],
  ['Post', 'Eilbriefe kommen jetzt noch am selben Tag weg. Wann sie ankommen, bleibt spannend.'],

  /* Goldgräber und Erfinder */
  ['Goldgräber', 'Verkaufe Mine. Sehr tief, sehr dunkel, sehr leer.'],
  ['Goldgräber', 'Suche Leiter. Es eilt. Bin unten.'],
  ['Goldgräber', 'Sieb zu verkaufen. Hat viele Löcher, aber das gehört so.'],
  ['Katzengold', 'Günstig abzugeben. Die Katze weiß von nichts.'],
  ['Erfinder', 'Neu: der Handventilator! Man wedelt mit dem Hut.'],
  ['Erfinder', 'Mein Flugapparat ist fertig. Verkaufe außerdem Scheune ohne Dach.'],
  ['Erfinder', 'Das Rad ist erfunden. Ich war leider wieder zu spät.'],
  ['Zu verkaufen', 'Fernrohr. Man sieht damit sehr weit und sehr verschwommen.'],

  /* Zu verkaufen, Häuser, Stellen */
  ['Zu verkaufen', 'Leiter, eine Sprosse fehlt. Welche, merkt man dann.'],
  ['Zu verkaufen', 'Klavier, zwei Tasten fehlen. Es waren sowieso die falschen.'],
  ['Zu verkaufen', 'Schaukelstuhl, sehr bequem. Abholung, sobald ich wach bin.'],
  ['Zu verkaufen', 'Ein Glas Stille. Bitte nicht schütteln.'],
  ['Haus zu verkaufen', 'Mit viel Licht. Das Dach folgt.'],
  ['Haus zu verkaufen', 'Ruhige Lage, nächster Nachbar 40 Meilen. Er ist trotzdem zu laut.'],
  ['Grundstück', 'Mit Blick auf den Fluss. Bei Hochwasser auch mit Fluss.'],
  ['Stelle frei', 'Nachtwächter gesucht. Schlaf am Tag wird gestellt.'],
  ['Stelle frei', 'Vogelscheuche. Bewerber stellen sich bitte einfach ins Feld.'],
  ['Stelle frei', 'Glöckner gesucht. Bewerbung bitte laut. WIE BITTE?'],
  ['Stelle frei', 'Vorkoster beim Koch. Der Posten wird häufig neu besetzt.'],
  ['Stelle gesucht', 'Kann alles außer früh aufstehen, lange stehen und spät gehen.'],
  ['Stelle gesucht', 'Erfahrener Faulenzer sucht Hängematte mit Familienanschluss.'],
  ['Versicherung', 'Wir zahlen bei Feuer, Wasser und Kojoten. Fast.'],

  /* Gesundheit */
  ['Zahnarzt', 'Dr. Reiß zieht diese Woche um. Und Zähne. Mit Musik kostet es das Doppelte.'],
  ['Arzt', 'Husten, Schnupfen, Kaktus? Wir ziehen alles.'],
  ['Arzt', 'Täglich einen Löffel nehmen. Aber bitte wieder zurückbringen.'],
  ['Arzt', 'Lachen ist gesund. Kostet bei uns trotzdem 20 Cent.'],

  /* Grüße und Nachbarn */
  ['Bekanntschaft', 'Cowboy sucht Dame mit Ranch. Bitte ein Bild der Ranch beilegen.'],
  ['Bekanntschaft', 'Einsamer Reiter sucht zweiten einsamen Reiter. Dann wären wir zwei.'],
  ['Brieffreund', 'Schreibe gern lange Briefe. Lese ungern lange Briefe.'],
  ['Grüße', 'An Tante Hortensia: Das Paket ist angekommen. Was ist es?'],
  ['Grüße', 'Lieber Nachbar: dein Hahn. Mehr sage ich dazu nicht.'],
  ['Danksagung', 'Danke an alle, die beim Umzug halfen. Wo ist mein Klavier?'],
  ['Entschuldigung', 'Das Schild „Bitte nicht füttern“ galt dem Pferd, nicht dem Bürgermeister.'],
  ['Entschuldigung', 'Gestern stand an dieser Stelle Unsinn. Heute auch.'],
  ['Glückwunsch', 'Großvater wird 90. Er sagt 60. Wir lassen ihn.'],
  ['Nachbarschaft', 'Wer nachts Banjo spielt, möge bitte ein zweites Lied lernen.'],
  ['Einladung', 'Überraschungsfeier für den Postmeister. Bitte nicht per Brief antworten.'],

  /* Wetter, Sterne, Weisheiten */
  ['Wetter', 'Staub, später Staub. Gegen Abend örtlich Staub.'],
  ['Wetter', 'Sonne. Wer Regen bestellt hat, wende sich bitte an die Kirche.'],
  ['Wetter', 'Wind aus Westen. Hüte bitte im Osten abholen.'],
  ['Wetter', 'So heiß, dass die Hühner hart gekochte Eier legen.'],
  ['Wetter', 'Morgen wie heute, nur einen Tag später.'],
  ['Horoskop', 'Widder: Heute nicht mit dem Kopf durch die Wand. Stier: Halten Sie die Tür auf.'],
  ['Horoskop', 'Skorpion: Schauen Sie vor dem Anziehen in Ihren Stiefel. Im Ernst.'],
  ['Horoskop', 'Fische: Ungünstige Lage. Sie wohnen in der Wüste.'],
  ['Horoskop', 'Waage: Sie wissen nicht, ob Sie das glauben sollen. Oder doch?'],
  ['Witz des Tages', 'Geht ein Cowboy zum Friseur. Kommt er wieder raus: Pony weg.'],
  ['Weisheit', 'Reite nie schneller, als dein Hut fliegen kann.'],
  ['Weisheit', 'Wer zuletzt lacht, hat den Witz nicht gleich verstanden.'],
  ['Weisheit', 'Auch der längste Weg beginnt mit der Suche nach dem zweiten Stiefel.'],

  /* Aus der Redaktion */
  ['Berichtigung', 'In der letzten Ausgabe stand „Ente gut“. Gemeint war „Ende gut“.'],
  ['Berichtigung', 'Das Bild auf Seite eins zeigte nicht den Bürgermeister, sondern eine Kartoffel.'],
  ['In eigener Sache', 'Uns fehlt der Buchstabe E. Wir bittn um Vrständnis.'],
  ['In eigener Sache', 'Diese Zeitung eignet sich auch zum Fischeinwickeln. Der Fisch ist zufrieden.'],
  ['In eigener Sache', 'Reporter gesucht. Muss schnell schreiben und noch schneller rennen können.'],
  ['Abonnement', 'Zwölf Ausgaben zum Preis von zwölf. Nur diese Woche!'],
  ['Leserbrief', '„Warum hören Ihre Artikel immer mitten im“'],
  ['Leserbrief', '„Früher war mehr Staub.“ Ein treuer Leser.'],
  ['Kreuzworträtsel', 'Waagerecht: Wüstenpflanze mit sechs Buchstaben. Senkrecht: Aua.'],
  ['Wette', 'Ich wette einen Dollar, dass niemand diese Anzeige liest.'],
];

/* ------------------------------------------------------------------
   Ziehen, ohne dass sich etwas wiederholt
------------------------------------------------------------------ */
const SPEICHER = 'rostwasser-kleinanzeigen';
const wuerfeln = (n) => Math.floor(Math.random() * n);

// Aus lager.gezeigt (schon gezeigte Nummern) und lager.seiten (Ausgabe → Nummern) n neue ziehen.
// Dieselbe Ausgabe zeigt immer dieselben, auch wenn die Leinwand neu geladen wird.
export function ziehen(lager, ausgabe, n = 3, zufall = wuerfeln) {
  if (lager.seiten[ausgabe]) return lager.seiten[ausgabe];
  const seite = [];
  while (seite.length < n) {
    let frei = KLEINANZEIGEN.map((_, i) => i).filter((i) => !lager.gezeigt.includes(i));
    if (!frei.length) { lager.gezeigt = [...seite]; frei = KLEINANZEIGEN.map((_, i) => i).filter((i) => !seite.includes(i)); }
    // Zweimal dieselbe Überschrift nebeneinander sieht nach Versehen aus
    const anders = frei.filter((i) => !seite.some((s) => KLEINANZEIGEN[s][0] === KLEINANZEIGEN[i][0])), wahl = anders.length ? anders : frei;
    const i = wahl[zufall(wahl.length)];
    seite.push(i); lager.gezeigt.push(i);
  }
  const alte = Object.keys(lager.seiten); if (alte.length > 30) delete lager.seiten[alte[0]];
  return (lager.seiten[ausgabe] = seite);
}

let lager = null;
// ausgabe: Kennzeichen dieser Zeitung, z. B. Partie und Tag. Ergebnis: [[Überschrift, Text], …]
export function kleinanzeigenFuer(ausgabe, n = 3) {
  if (!lager) {
    try { const d = JSON.parse(localStorage.getItem(SPEICHER)); if (Array.isArray(d?.gezeigt) && d.seiten && typeof d.seiten === 'object') lager = { gezeigt: d.gezeigt.filter((i) => KLEINANZEIGEN[i]), seiten: Object.fromEntries(Object.entries(d.seiten).filter(([, s]) => s.every((i) => KLEINANZEIGEN[i]))) }; } catch (e) {}
    lager = lager || { gezeigt: [], seiten: {} };
  }
  const seite = ziehen(lager, ausgabe, n);
  try { localStorage.setItem(SPEICHER, JSON.stringify(lager)); } catch (e) {}
  return seite.map((i) => KLEINANZEIGEN[i]);
}
