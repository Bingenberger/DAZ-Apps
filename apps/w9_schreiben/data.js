/* DaZ: neu – Daten der Schreib-Werkstatt W9 (DAZ-LERNAPPS.md B3 W9, D3.7): LA.w9
   Laute (Anlaut, Endlaut, Lücke), Rechtschreib-Tricks, Satzmuster, Mustertexte mit austauschbaren Stellen (Generative Textproduktion),
   Bildergeschichten mit Wortgeländer, Wortschatz (generiert: tools/w9_lexikon.py) und Textprüfung für freie Texte, Mappe. */
(function (g) {
  'use strict';
  const LA = g.LA = g.LA || {};
  const W = id => (LA.data && LA.data.woerter && LA.data.woerter[id]) || {};
  const ids = () => (LA.data && LA.data.manifest && LA.data.manifest.woerter) || [];
  const n1 = (lp, id) => lp !== 'F' || W(id).niveau === 1;
  const NUR_BUCHSTABEN = /^[A-Za-zÄÖÜäöüß]+$/;

  /* ---------- Wortschatz ---------- */
  /* LEXIKON-BEGINN */
  const LEXIKON = 'Abend Abende Abenden Abendessen Affe Affen Ampel Ampeln Angebot Angebote Angeboten Angst Antwort Antworten Apfel Apotheke Apotheken Arbeit Arbeiten Arbeitsblatt Arbeitsblätter Arbeitsblättern Arm Arme Armen Arzt Ast Aufgabe Aufgaben Auge Augen Ausflug Ausflüge Ausflügen Auto Autos Baby Babys Bad Badeanzug Badeanzüge Badeanzügen Badehose Badehosen Badewanne Badewannen Ball Banane Bananen Bauch Bauchschmerzen Bauer Bauern Bauernhof Bauernhöfe Bauernhöfen Baum Becher Bechern Bein Beine Beinen Beispiel Beispiele Beispielen Bett Betten Bild Bilder Bildern Birne Birnen Blatt Blei Bleistift Bleistifte Bleistiften Blitz Blitze Blitzen Blume Blumen Blätter Blättern Bohne Bohnen Brille Brillen Brot Brote Broten Bruder Brötchen Brüder Brüdern Buch Buntstift Buntstifte Buntstiften Bus Busse Bussen Butter Bäcker Bäckerei Bäckereien Bäckern Bäder Bädern Bälle Bällen Bäuche Bäuchen Bäume Bäumen Bücher Bücherei Büchereien Büchern Cent Centn Computer Computern Cousin Cousine Cousinen Cousins Daumen Deutsch Dienstag Dienstage Dienstagen Donnerstag Donnerstage Donnerstagen Dorf Dreieck Dreiecke Dreiecken Durst Ei Eichhörnchen Eier Eiern Einkaufszettel Einkaufszetteln Eis Elefant Elefanten Ellenbogen Eltern Ende Erdbeere Erdbeeren Euro Euros Fahrrad Fahrräder Fahrrädern Familie Familien Feder Federmäppchen Federn Feier Feiern Fell Felle Fellen Fenster Fenstern Ferien Fest Feste Festen Feuerwehr Feuerwehren Feuerwehrmann Feuerwehrmänner Feuerwehrmännern Fieber Finger Fingern Fisch Fische Fischen Fleisch Flur Flure Fluren Fluss Flüsse Flüssen Foto Fotos Frage Fragen Frau Frauen Freitag Freitage Freitagen Freund Freunde Freunden Freundin Freundinnen Friseurin Friseurinnen Frühling Frühstück Frühstücke Frühstücken Fuchs Fuß Fußball Fußbälle Fußbällen Füchse Füchsen Füller Füllern Füße Füßen Gabel Gabeln Garderobe Garderoben Garten Geburtstag Geburtstage Geburtstagen Gefühl Gefühle Gefühlen Geld Geldschein Geldscheine Geldscheinen Geschenk Geschenke Geschenken Geschwister Geschwistern Gesicht Gesichter Gesichtern Gewitter Gewittern Glas Gläser Gläsern Gras Großeltern Gräser Gräsern Größe Größen Gurke Gurken Gürtel Gürteln Haar Haare Haaren Hals Haltestelle Haltestellen Hand Handschuh Handschuhe Handschuhen Handtuch Handtücher Handtüchern Hase Hasen Haus Hausaufgabe Hausaufgaben Hause Hausmeister Hausmeistern Haustier Haustiere Haustieren Haut Heft Hefte Heften Hemd Hemden Herbst Herd Herde Herden Herz Herzen Himmel Himmeln Hochzeit Hochzeiten Hof Hose Hosen Huhn Hund Hunde Hunden Hunger Husten Hälse Hälsen Hände Händen Häuser Häusern Häute Häuten Höfe Höfen Hühner Hühnern Igel Igeln Jacke Jacken Jahr Jahre Jahren Joghurt Joghurts Junge Jungen Kapuze Kapuzen Kartoffel Kartoffeln Kasse Kassen Kassiererin Kassiererinnen Kastanie Kastanien Katze Katzen Kerze Kerzen Kind Kinder Kindern Kinderzimmer Kinderzimmern Kino Kissen Klasse Klassen Klebeband Klebebänder Klebebändern Kleber Klebern Klebestift Klebestifte Klebestiften Kleid Kleider Kleidern Kleidung Klettergerüst Klettergerüste Klettergerüsten Knie Knien Knochen Knopf Knöpfe Knöpfen Kopf Korb Krankenhaus Krankenhäuser Krankenhäusern Kreide Kreiden Kreis Kreise Kreisen Kuchen Kuh Kunst Käse Käsen Köpfe Köpfen Körbe Körben Körper Körpern Küche Küchen Kühe Kühen Kühlschrank Kühlschränke Kühlschränken Laden Lampe Lampen Land Lehrer Lehrerin Lehrerinnen Lehrern Lieblingsfarbe Lieblingstier Lineal Lineale Linealen Linie Linien Lippe Lippen Locher Lochern Läden Länder Ländern Löffel Löffeln Löwe Löwen Lücke Lücken Malkasten Malkästen Mama Mamas Mann Mantel Mappe Mappen Markt Mathe Maus Medikament Medikamente Medikamenten Mehl Mensa Mensen Messer Messern Milch Minute Minuten Mittag Mittage Mittagen Mittagessen Mittwoch Mittwoche Mittwochen Monat Monate Monaten Montag Montage Montagen Morgen Mund Musik Mutter Mädchen Männer Männern Mäntel Mänteln Mäppchen Märkte Märkten Mäuse Mäusen Möhre Möhren Münder Mündern Münze Münzen Müsli Müslis Mütter Müttern Mütze Mützen Nachbar Nachbarin Nachbarinnen Nachbarn Nacht Name Namen Nase Nasen Nebel Nudel Nudeln Nächte Nächten Ohr Ohren Oma Omas Onkel Onkeln Opa Opas Orange Orangen Ordner Ordnern Ostern Papa Papas Papier Papiere Papieren Park Party Partys Pause Pausen Pfanne Pfannen Pfannkuchen Pferd Pferde Pferden Pflanze Pflanzen Pflaster Pflastern Pilz Pilze Pilzen Pinsel Pinseln Plan Pläne Plänen Polizei Polizistin Polizistinnen Portemonnaie Portemonnaies Preis Preise Preisen Pullover Pullovern Puppe Puppen Radiergummi Radiergummis Ranzen Rechteck Rechtecke Rechtecken Regal Regale Regalen Regen Regenjacke Regenjacken Regenschirm Regenschirme Regenschirmen Reihenfolge Reihenfolgen Reis Reißverschluss Reißverschlüsse Reißverschlüssen Rock Roller Rollern Rutsche Rutschen Röcke Röcken Rücken Saft Salat Salate Salaten Samen Samstag Samstage Samstagen Sandale Sandalen Sandkasten Sandkästen Satz Schaf Schafe Schafen Schal Schals Schaukel Schaukeln Schere Scheren Schinken Schlafanzug Schlafanzüge Schlafanzügen Schlafzimmer Schlafzimmern Schnecke Schnecken Schnee Schnupfen Schrank Schränke Schränken Schuh Schuhe Schuhen Schule Schulen Schulhof Schulhöfe Schulhöfen Schulleiterin Schulleiterinnen Schulranzen Schultasche Schulter Schultern Schwamm Schwein Schweine Schweinen Schwester Schwestern Schwimmbad Schwämme Schwämmen Schüler Schülerin Schülerinnen Schülern Schüssel Schüsseln Seife Seifen Seite Seiten Sekretariat Sekretariate Sekretariaten Socke Socken Sofa Sofas Sohn Sommer Sonne Sonnen Sonntag Sonntage Sonntagen Spiegel Spiegeln Spielplatz Spielplätze Spielplätzen Spitzer Spitzern Sport Sprache Sprachen Stadt Stamm Stein Steine Steinen Stiefel Stiefeln Stift Stifte Stiften Stirn Stirnen Straße Straßen Strumpf Strumpfhose Strumpfhosen Strümpfe Strümpfen Stuhl Stunde Stunden Stundenplan Stundenpläne Stundenplänen Stämme Stämmen Stühle Stühlen Supermarkt Supermärkte Supermärkten Suppe Suppen Säfte Säften Sätze Sätzen Söhne Söhnen Tabelle Tabellen Tafel Tafeln Tante Tanten Tasche Taschen Tasse Tassen Teddy Teddys Teller Tellern Teppich Teppiche Teppichen Text Texte Texten Tier Tiere Tieren Tisch Tische Tischen Tochter Toilette Toiletten Tomate Tomaten Topf Traube Trauben Treppe Treppen Turnhalle Turnhallen Turnschuh Turnschuhe Turnschuhen Töchter Töchtern Töpfe Töpfen Tür Türen Tüte Tüten Uhr Uhren Unterhose Unterhosen Vater Verkäufer Verkäufern Viereck Vierecke Vierecken Vogel Väter Vätern Vögel Vögeln Wald Wand Wange Wangen Wasser Wechselgeld Weihnachten Wetter Wiese Wiesen Wind Winde Winden Winter Woche Wochen Wohnung Wohnungen Wohnzimmer Wohnzimmern Wolke Wolken Wort Wurzel Wurzeln Wälder Wäldern Wände Wänden Wörter Wörtern Würfel Würfeln Zahn Zahnbürste Zahnbürsten Zebrastreifen Zeh Zehen Zeile Zeilen Zimmer Zimmern Zitrone Zitronen Zoo Zucker Zuckerfest Zuckerfeste Zuckerfesten Zug Zunge Zungen Zwilling Zwillinge Zwillingen Zähne Zähnen Züge Zügen ab aber abgeschrieben abschreiben acht alle alles alt alte altem alten alter altes am an angekreuzt angezogen ankreuzen antworte antworten antwortest antwortet anziehen arbeite arbeiten arbeitest arbeitet auch auf aufgepasst aufgeregt aufgeregte aufgeregtem aufgeregten aufgeregter aufgeregtere aufgeregterem aufgeregteren aufgeregterer aufgeregteres aufgeregtes aufgeräumt aufgestanden aufpassen aufräumen aufstehen aus ausgeliehen ausgemalt ausgezogen ausleihen ausmalen ausziehen bei beide beiden belle bellen bellst bellt besuche besuchen besuchst besucht bewege bewegen bewegst bewegt bezahle bezahlen bezahlst bezahlt billig billige billigem billigen billiger billigere billigerem billigeren billigerer billigeres billiges bin bist bitte blau blaue blauem blauen blauer blaues bleibe bleiben bleibst bleibt brauche brauchen brauchst braucht braun braune braunem braunen brauner braunes bringe bringen bringst bringt da danach danke dann darf das decke decken deckst deckt dein deine deinen dem den denn der des dich dick dicke dickem dicken dicker dickere dickerem dickeren dickerer dickeres dickes die dir dort draußen drei du durch dusche duschen duschst duscht dünn dünne dünnem dünnen dünner dünnere dünnerem dünneren dünnerer dünneres dünnes eckig eckige eckigem eckigen eckiger eckiges ein eine einem einen einer eines eingekreist eingeladen eingeschenkt einkreisen einladen eins einschenken elf ende entschuldige entschuldigen entschuldigst entschuldigt er ergänze ergänzen ergänzt erkläre erklären erklärst erklärt erzähle erzählen erzählst erzählt es esse essen esst etwas euch euer eure fahre fahren fahrt feiere feiern feierst feiert finde finden findest findet fliege fliegen fliegst fliegt frage fragen fragst fragt fresse fressen fresst frisst froh frohe frohem frohen froher frohere froherem froheren froherer froheres frohes früh frühe frühem frühen früher frühere früherem früheren früherer früheres frühes frühstücke frühstücken frühstückst frühstückt fährst fährt fühle fühlen fühlst fühlt fünf für ganz geantwortet gearbeitet gebe gebellt geben geblieben gebracht gebraucht gebt gedeckt geduscht gefahren gefeiert geflogen gefragt gefressen gefrühstückt gefunden gefühlt gegangen gegeben gegessen gegossen gehabt gehe geheißen gehen geholfen geholt gehst geht gehört gekauft geklebt geklingelt gekocht gekommen gekonnt gekämmt gelacht gelaufen gelb gelbe gelbem gelben gelber gelbes gelegen gelegt gelernt gelesen geliebt gemacht gemalt gemeldet gemocht gemusst genommen geordnet gepasst geputzt geradeaus gerechnet geregnet gern gerne gerochen gerührt gesagt geschienen geschlafen geschmeckt geschneit geschnitten geschrieben geschwommen gesehen gesessen gespielt gesprochen gesprungen gestanden gestern gestritten gesucht gesund gesunde gesundem gesunden gesunder gesundes gesungen gesünder gesündere gesünderem gesünderen gesünderer gesünderes getanzt getragen getrunken gewachsen gewaschen geweht geweint gewesen gewinne gewinnen gewinnst gewinnt gewohnt gewollt gewonnen geworfen gezeigt gezählt geöffnet gibst gibt gieße gießen gießt glücklich glückliche glücklichem glücklichen glücklicher glücklichere glücklicherem glücklicheren glücklicherer glücklicheres glückliches gratuliere gratulieren gratulierst gratuliert grau graue grauem grauen grauer graues groß große großem großen großer großes größer größere größerem größeren größerer größeres grün grüne grünem grünen grüner grünes gut habe haben habt hallo hast hat hatte heiße heißen heißt helfe helfen helft herum heute hier hilfst hilft hinter hole holen holst holt hungrig hungrige hungrigem hungrigen hungriger hungrigere hungrigerem hungrigeren hungrigerer hungrigeres hungriges höre hören hörst hört ich ihm ihn ihnen ihr ihre ihren im immer in ins isst ist ja jetzt jung junge jungem jungen junger junges jünger jüngere jüngerem jüngeren jüngerer jüngeres kalt kalte kaltem kalten kalter kaltes kann kannst kaufe kaufen kaufst kauft kein keine keinem keinen keiner klebe kleben klebst klebt klein kleine kleinem kleinen kleiner kleinere kleinerem kleineren kleinerer kleineres kleines klingeln klingelst klingelt klingle koche kochen kochst kocht komme kommen kommst kommt krank kranke krankem kranken kranker krankes kreise kreisen kreist kreuze kreuzen kreuzt kränker kränkere kränkerem kränkeren kränkerer kränkeres kurz kurze kurzem kurzen kurzer kurzes kälter kältere kälterem kälteren kälterer kälteres kämme kämmen kämmst kämmt können könnt kürzer kürzere kürzerem kürzeren kürzerer kürzeres lache lachen lachst lacht lade laden ladet lang lange langem langen langer langes langsam langsame langsamem langsamen langsamer langsamere langsamerem langsameren langsamerer langsameres langsames laufe laufen lauft laut laute lautem lauten lauter lautere lauterem lauteren lauterer lauteres lautes lecker leckere leckerem leckeren leckerer leckerere leckererem leckereren leckererer leckereres leckeres lege legen legst legt leicht leichte leichtem leichten leichter leichtere leichterem leichteren leichterer leichteres leichtes leihe leihen leihst leiht leise leisee leiseem leiseen leiseer leisees leiser leisere leiserem leiseren leiserer leiseres lerne lernen lernst lernt lese lesen lest lieb liebe lieben lieber liebst liebsten liebt liege liegen liegst liegt liest lila lilae lilaem lilaen lilaer lilaes links los lustig lädst lädt länger längere längerem längeren längerer längeres läufst läuft mache machen machst macht mag magst male malen malst malt man mehr mein meine meinem meinen meiner meisten melde melden meldest meldet mich mir mit morgen muss musst mögen mögt müde müdee müdeem müdeen müdeer müdees müder müdere müderem müderen müderer müderes müssen müsst nach nachgesprochen nachsprechen nass nasse nassem nassen nasser nassere nasserem nasseren nasserer nasseres nasses neben nehme nehmen nehmt nein neu neue neuem neuen neuer neuere neuerem neueren neuerer neueres neues neun nicht nichts nie nimmst nimmt noch nur oder oft ohne ordne ordnen ordnest ordnet passe passen passt prima putze putzen putzt raus rechne rechnen rechnest rechnet rechts regne regnen regnest regnet rein renne rennen rennst rennt rieche riechen riechst riecht rosa rosae rosaem rosaen rosaer rosaes rot rote rotem roten roter rotes rund runde rundem runden runder rundes räume räumen räumst räumt rühre rühren rührst rührt sage sagen sagst sagt satt satte sattem satten satter sattere satterem satteren satterer satteres sattes sauer sauere sauerem saueren sauerer saueres saurer saurere saurerem saureren saurerer saureres scheine scheinen scheinst scheint schenke schenken schenkst schenkt schlafe schlafen schlaft schläfst schläft schmecke schmecken schmeckst schmeckt schneide schneiden schneidest schneidet schneie schneien schneist schneit schnell schnelle schnellem schnellen schneller schnellere schnellerem schnelleren schnellerer schnelleres schnelles schon schreibe schreiben schreibst schreibt schwarz schwarze schwarzem schwarzen schwarzer schwarzes schwer schwere schwerem schweren schwerer schwerere schwererem schwereren schwererer schwereres schweres schwimme schwimmen schwimmst schwimmt schön sechs sehe sehen sehr seht seid sein seine seinen sie sieben siehst sieht sind singe singen singst singt sitze sitzen sitzt so sonnig spiele spielen spielst spielt spreche sprechen sprecht sprichst spricht springe springen springst springt spät späte spätem späten später spätere späterem späteren späterer späteres spätes stehe stehen stehst steht stolz stolze stolzem stolzen stolzer stolzere stolzerem stolzeren stolzerer stolzeres stolzes streite streiten streitest streitet suche suchen suchst sucht super süß süße süßem süßen süßer süßere süßerem süßeren süßerer süßeres süßes tanze tanzen tanzt teuer teuere teuerem teueren teuerer teueres teurer teurere teurerem teureren teurerer teureres toll trage tragen tragt traurig traurige traurigem traurigen trauriger traurigere traurigerem traurigeren traurigerer traurigeres trauriges trinke trinken trinkst trinkt trägst trägt tschüss um und uns unser unsere unter unterstreiche unterstreichen unterstreichst unterstreicht unterstrichen verbinde verbinden verbindest verbindet verbunden vergleiche vergleichen vergleichst vergleicht verglichen verliere verlieren verlierst verliert verloren verstecke verstecken versteckst versteckt viel viele vier von vor wachse wachsen wachst wann war waren warm warme warmem warmen warmer warmes warum was wasche waschen wascht wehe wehen wehst weht weine weinen weinst weint weiß weiße weißem weißen weißer weißes wer werfe werfen werft wie wieder will willst windig windige windigem windigen windiger windigere windigerem windigeren windigerer windigeres windiges wir wirfst wirft wo wohne wohnen wohnst wohnt wollen wollt wächst wärmer wärmere wärmerem wärmeren wärmerer wärmeres wäschst wäscht wütend wütende wütendem wütenden wütender wütendere wütenderem wütenderen wütenderer wütenderes wütendes zehn zeige zeigen zeigst zeigt ziehe ziehen ziehst zieht zu zuerst zum zur zusammen zwei zwischen zwölf zähle zählen zählst zählt Ängste Ängsten Äpfel Äpfeln Ärmel Ärmeln Ärzte Ärzten Ärztin Ärztinnen Äste Ästen älter ältere älterem älteren älterer älteres ängstlich ängstliche ängstlichem ängstlichen ängstlicher ängstlichere ängstlicherem ängstlicheren ängstlicherer ängstlicheres ängstliches öffne öffnen öffnest öffnet über';
  /* LEXIKON-ENDE */
  const LEX = new Set(LEXIKON.split(' ').filter(Boolean));

  /* ---------- Laute ---------- */
  const lautWoerter = lp => ids().filter(id => W(id).wortart === 'nomen' && NUR_BUCHSTABEN.test(W(id).wort) && n1(lp, id));
  /** Anlaut als Buchstabe(ngruppe): H, Sch, Ei, Au, Eu; null bei Sp/St (gesprochen „schp/scht“) und V (Vogel: „f“). */
  function anlaut(id) {
    const w = W(id).wort || '';
    if (/^S[pt]|^V/.test(w)) return null;      // Sp/St klingen „schp/scht“, V klingt meist wie f
    const m = w.match(/^(Sch|Ei|Au|Eu|Ch)/);
    return m ? m[1] : w.charAt(0).toUpperCase();
  }
  /** Endlaut nur, wenn Schrift = Laut: nicht bei d/b/g (Hund → „t“), r (Ohr, Mutter: „a“), h (Kuh), Buchstabengruppen, Doppellauten. */
  function endlaut(id) {
    const w = (W(id).wort || '').toLowerCase();
    if (/(sch|ch|ck|ng|tz|ß|r|h|y|ei|au|eu|ie|[dbg])$/.test(w)) return null;
    return w.slice(-1);
  }
  const VOKALE = ['a', 'e', 'i', 'o', 'u'];
  /** Lücke: nur der erste Vokal (betont, gut hörbar – kein Apf_l), nicht am Wortanfang, kein Doppellaut, kein Dehnungs-h; Ablenker ergeben kein Wort. */
  function luecke(id) {
    const w = W(id).wort || '';
    if (!NUR_BUCHSTABEN.test(w)) return null;
    const i = w.search(/[aeiouäöü]/i), c = w[i];
    if (i < 1 || /[aeiouäöüh]/i.test(w[i + 1] || '')) return null;
    const vor = w.slice(0, i), nach = w.slice(i + 1);
    const ablenker = VOKALE.filter(v => v !== c && !(c === 'ä' && v === 'e') && !LEX.has(vor + v + nach)).slice(0, 2);      // langes ä ≈ e: nie e als Ablenker
    return ablenker.length === 2 ? { vor, sol: c, nach, ablenker } : null;
  }

  /* ---------- Rechtschreib-Tricks (N2) ---------- */
  const TRICKS = ['auslaut', 'gross', 'ie', 'spst', 'doppel'];
  const TRICK_WOERTER = {
    auslaut: ['hund', 'kind', 'bild', 'mund', 'hand', 'kleid', 'hemd', 'pferd', 'wind', 'zug', 'freund', 'fahrrad'],
    gross: ['ball', 'hund', 'tasse', 'buch', 'stift', 'auto', 'katze', 'maus', 'tisch', 'apfel', 'puppe', 'hose'],      // nur Nomen: „Spielen“ wäre als Nomen/Satzanfang auch richtig
    ie: ['papier', 'stiefel', 'spiegel', 'lieben', 'spielen', 'liegen', 'fliegen', 'riechen', 'viereck'],
    spst: ['stift', 'stuhl', 'sport', 'stirn', 'stiefel', 'spiegel', 'spitzer', 'strasse', 'springen', 'stehen', 'sprechen', 'spielen'],
    doppel: ['ball', 'bett', 'mappe', 'tasse', 'teller', 'brille', 'puppe', 'sonne', 'wasser', 'mutter', 'zimmer', 'messer', 'kissen', 'suppe', 'affe', 'loeffel', 'schwimmen', 'kommen']
  };
  const trickWoerter = art => TRICK_WOERTER[art].filter(id => ids().includes(id));
  const HART = { d: 't', b: 'p', g: 'k' };
  const flip = w => (w[0] === w[0].toUpperCase() ? w[0].toLowerCase() : w[0].toUpperCase()) + w.slice(1);
  /** { richtig, falsch, code, probe }: probe = Mehrzahl (Verlängern) bzw. „der Ball“ (Artikelprobe). */
  function trick(art, id) {
    const e = W(id), w = e.wort;
    if (art === 'auslaut') return { richtig: w, falsch: w.slice(0, -1) + HART[w.slice(-1)], code: 'RS_AUSLAUT', probe: e.plural };
    if (art === 'gross') return { richtig: w, falsch: flip(w), code: 'RS_GROSS', probe: e.wortart === 'nomen' ? LA.grammatik.artikel(e.genus, 'nom', 'best') + ' ' + w : null };
    if (art === 'ie') return { richtig: w, falsch: w.replace('ie', 'i'), code: 'RS_DEHNUNG', probe: null };
    if (art === 'spst') return { richtig: w, falsch: w.replace(/^([Ss])([pt])/, '$1ch$2'), code: 'RS_SP_ST', probe: null };
    return { richtig: w, falsch: w.replace(/([bdfglmnprst])\1/, '$1'), code: 'RS_DOPPEL', probe: null };
  }

  /* ---------- Sätze nach Muster ---------- */
  const FRAMES = [{ id: 'das', vorne: 'Das ist', kasus: 'nom' }, { id: 'habe', vorne: 'Ich habe', kasus: 'akk' }, { id: 'sehe', vorne: 'Ich sehe', kasus: 'akk' }];
  const MUSTER_NOMEN = ['ball', 'hund', 'katze', 'maus', 'fisch', 'pferd', 'kuh', 'schaf', 'hase', 'vogel', 'affe', 'apfel', 'banane', 'tomate', 'birne', 'stift', 'heft', 'buch',
    'schere', 'tisch', 'stuhl', 'bett', 'lampe', 'sofa', 'tasse', 'teller', 'gabel', 'loeffel', 'auto', 'puppe', 'teddy', 'hose', 'jacke', 'muetze', 'kleid', 'hemd', 'brille', 'fahrrad', 'spiegel'];
  const musterNomen = lp => MUSTER_NOMEN.filter(id => ids().includes(id) && n1(lp, id));
  /** n-Deklination: im Akkusativ „einen Hasen“ – die Grammatik kennt die Form nicht, daher nur in „Das ist …“. */
  const SCHWACH = ['hase', 'affe'];
  const passtZuFrame = (frame, id) => !(FRAMES.find(f => f.id === frame).kasus === 'akk' && SCHWACH.includes(id));
  const musterPaare = lp => FRAMES.flatMap(f => musterNomen(lp).filter(id => passtZuFrame(f.id, id)).map(id => f.id + '|' + id));
  function musterSatz(frame, id) {
    const f = FRAMES.find(x => x.id === frame), e = W(id);
    const vorne = f.vorne + ' ' + LA.grammatik.artikel(e.genus, f.kasus, 'unbest');
    return { vorne, wort: e.wort, satz: vorne + ' ' + e.wort + '.' };
  }

  /* ---------- Texte nach Muster (Generative Textproduktion) ---------- */
  const ESSEN = ['apfel', 'banane', 'tomate', 'birne', 'erdbeere', 'moehre'];
  const TIERE = ['hund', 'katze', 'pferd', 'kuh', 'schaf', 'hase', 'maus', 'vogel'];
  const MOEBEL = ['bett', 'lampe', 'sofa', 'tisch', 'stuhl', 'spiegel'];
  const SPIEL = ['ball', 'puppe', 'teddy', 'auto', 'buch', 'fahrrad'];
  const KOENNEN = ['spielen', 'springen', 'schwimmen', 'lesen', 'malen', 'singen', 'tanzen', 'laufen', 'kochen', 'fliegen'];
  const SCHUL = ['stift', 'heft', 'buch', 'schere', 'spitzer', 'mappe'];
  const KLEIDER = ['hose', 'jacke', 'muetze', 'kleid', 'hemd'];
  const NAMEN = ['Mama', 'Papa', 'Oma', 'Opa'];
  const TEXTE = [
    { id: 'mag', titel: 'Ich mag …', lp: ['F', 'S'], saetze: 'Ich mag {a}. Ich mag auch {b}. Aber ich mag keine {c}.', slots: { a: { form: 'pl', aus: ESSEN }, b: { form: 'pl', aus: ESSEN.slice(1).concat(ESSEN[0]) }, c: { form: 'pl', aus: ESSEN.slice(2).concat(ESSEN.slice(0, 2)) } } },
    { id: 'tiere', titel: 'Auf dem Bauernhof', lp: ['F', 'S'], saetze: 'Auf dem Bauernhof sehe ich {a}. Ich sehe auch {b}. Am liebsten mag ich {c}.', slots: { a: { form: 'pl', aus: TIERE.slice(3).concat(TIERE.slice(0, 3)) }, b: { form: 'pl', aus: TIERE.slice(4).concat(TIERE.slice(0, 4)) }, c: { form: 'pl', aus: TIERE } } },
    { id: 'zimmer', titel: 'Mein Zimmer', lp: ['F', 'S'], saetze: 'In meinem Zimmer ist {a}. Da ist auch {b}. Ich habe {c}.', slots: { a: { form: 'nom', aus: MOEBEL }, b: { form: 'nom', aus: MOEBEL.slice(1).concat(MOEBEL[0]) }, c: { form: 'akk', aus: SPIEL } } },
    { id: 'kann', titel: 'Das kann ich', lp: ['F', 'S'], saetze: 'Ich kann {a}. Ich kann auch {b}. Aber ich kann nicht {c}.', slots: { a: { form: 'inf', aus: KOENNEN }, b: { form: 'inf', aus: KOENNEN.slice(3).concat(KOENNEN.slice(0, 3)) }, c: { form: 'inf', aus: ['fliegen'].concat(KOENNEN.filter(x => x !== 'fliegen')) } } },
    { id: 'tasche', titel: 'In meiner Schultasche', lp: ['S'], saetze: 'In meiner Schultasche ist {a}. Da ist auch {b}. Ich brauche {c}. Ich brauche auch {d}.', slots: { a: { form: 'nom', aus: SCHUL }, b: { form: 'nom', aus: SCHUL.slice(1).concat(SCHUL[0]) }, c: { form: 'akk', aus: SCHUL.slice(3).concat(SCHUL.slice(0, 3)) }, d: { form: 'akk', aus: SCHUL.slice(4).concat(SCHUL.slice(0, 4)) } } },
    { id: 'kalt', titel: 'Heute ist es kalt', lp: ['S'], saetze: 'Heute ist es kalt. Ich ziehe {a} an. Ich ziehe auch {b} an. Dann gehe ich mit {c} raus.', slots: { a: { form: 'akk', aus: KLEIDER.slice(1).concat(KLEIDER[0]) }, b: { form: 'akk', aus: KLEIDER.slice(2).concat(KLEIDER.slice(0, 2)) }, c: { form: 'frei', beispiele: NAMEN } } },
    { id: 'wunsch', titel: 'Meine Wünsche', lp: ['S'], saetze: 'Ich wünsche mir {a}. Ich wünsche mir auch {b}. Für {c} wünsche ich mir {d}.', slots: { a: { form: 'akk', aus: SPIEL }, b: { form: 'akk', aus: SPIEL.slice(2).concat(SPIEL.slice(0, 2)) }, c: { form: 'frei', beispiele: NAMEN }, d: { form: 'akk', aus: SPIEL.slice(4).concat(SPIEL.slice(0, 4)) } } }
  ];
  const texte = lp => TEXTE.filter(x => x.lp.includes(lp));
  /** Karten einer Stelle in der passenden Form: Äpfel, ein Bett, einen Ball, spielen; frei: Beispiele. */
  function karte(form, id) {
    const e = W(id);
    if (form === 'pl') return e.plural;
    if (form === 'nom' || form === 'akk') return LA.grammatik.artikel(e.genus, form, 'unbest') + ' ' + e.wort;
    return e.wort;
  }
  const karten = slot => (slot.form === 'frei' ? slot.beispiele.slice() : slot.aus.filter(id => ids().includes(id)).map(id => karte(slot.form, id)));
  const fuelle = (tx, fills) => tx.saetze.replace(/\{(\w+)\}/g, (m, k) => fills[k] || '___');

  /* ---------- Bildergeschichten (N2) ---------- */
  const ANFAENGE = ['Zuerst', 'Dann', 'Danach', 'Am Ende'];
  const anfaenge = n => (n === 3 ? ['Zuerst', 'Dann', 'Am Ende'] : ANFAENGE.slice(0, n));
  const GESCHICHTEN = [
    { id: 'morgen', titel: 'Am Morgen', bilder: ['aufstehen', 'waschen', 'anziehen', 'fruehstuecken'],
      gelaender: [['stehe ich auf', 'steht Lea auf'], ['wasche ich meine Hände', 'wäscht Lea ihre Hände'], ['ziehe ich mich an', 'zieht Lea sich an'], ['frühstücke ich', 'frühstückt Lea']] },
    { id: 'kochen', titel: 'Wir kochen', bilder: ['kaufen', 'schneiden', 'kochen', 'essen'],
      gelaender: [['kaufe ich Tomaten', 'kauft Papa Tomaten'], ['schneide ich die Tomaten', 'schneidet Papa die Tomaten'], ['koche ich eine Suppe', 'kocht Papa eine Suppe'], ['essen wir die Suppe', 'essen wir zusammen']] },
    { id: 'tisch', titel: 'Essen ist fertig', bilder: ['decken', 'einschenken', 'essen', 'aufraeumen'],
      gelaender: [['decke ich den Tisch', 'deckt Tom den Tisch'], ['schenke ich Wasser ein', 'schenkt Tom Saft ein'], ['essen wir', 'essen wir zusammen'], ['räume ich auf', 'räumt Tom auf']] },
    { id: 'abend', titel: 'Am Abend', bilder: ['aufraeumen', 'duschen', 'lesen', 'schlafen'],
      gelaender: [['räume ich mein Zimmer auf', 'räumt Lea ihr Zimmer auf'], ['dusche ich', 'duscht Lea'], ['lese ich ein Buch', 'liest Lea ein Buch'], ['schlafe ich', 'schläft Lea']] },
    { id: 'verstecken', titel: 'Verstecken', bilder: ['verstecken', 'suchen', 'finden', 'lachen'],
      gelaender: [['verstecke ich mich', 'versteckt sich Ali'], ['sucht mich Mia', 'sucht Mia Ali'], ['findet mich Mia', 'findet Mia Ali'], ['lachen wir', 'lachen beide']] },
    { id: 'basteln', titel: 'Wir basteln', bilder: ['schneiden', 'kleben', 'zeigen'],
      gelaender: [['schneide ich Papier', 'schneidet Ali Papier'], ['klebe ich ein Bild', 'klebt Ali ein Bild'], ['zeige ich das Bild', 'zeigt Ali das Bild']] }
  ];

  /* ---------- Textprüfung für freie Texte: nur Fragen, nie Fehler ---------- */
  function abstand(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev = Array.from({ length: b.length + 1 }, (x, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[b.length];
  }
  const klein1 = w => w.charAt(0).toLowerCase() + w.slice(1);
  /** Wortschatz-Wort, das einem unbekannten Wort ähnelt: gleicher Anfangsbuchstabe in gleicher Schreibung (groß bleibt groß – Namen und Nomen
      werden nie zu kleinen Wörtern, kleine nie zu Nomen – auch am Satzanfang, wo Namen häufig sind), ab 4 Buchstaben, Abstand 1 (ab 8 Buchstaben 2). */
  function aehnlich(t) {
    if (t.length < 4) return null;
    const max = t.length >= 8 ? 2 : 1, tl = t.toLowerCase();
    let best = null, bd = max + 1;
    for (const w of LEX) {
      if (w[0] !== t[0]) continue;
      const d = abstand(tl, w.toLowerCase(), max);
      if (d < bd) { bd = d; best = w; }
    }
    return best;
  }
  /** { leer, satzEnde, woerter: [{ text, start, ende, frage }] } – frage: Vorschlag „Meinst du …?“. */
  function pruefeText(s) {
    const text = String(s || ''), woerter = [];
    let letzteEnde = 0;
    for (const m of text.matchAll(/[A-Za-zÄÖÜäöüß]+/g)) {
      const t = m[0], start = m.index, zwischen = text.slice(letzteEnde, start);
      const satzStart = woerter.length === 0 || /[.!?]/.test(zwischen);
      letzteEnde = start + t.length;
      let frage = null;
      if (!(LEX.has(t) || (satzStart && LEX.has(klein1(t))))) {
        if (LEX.has(flip(t))) frage = flip(t);
        else frage = aehnlich(t);
        if (frage && satzStart && frage === klein1(t)) frage = null;
      }
      woerter.push({ text: t, start, ende: start + t.length, frage });
    }
    return { leer: !text.trim(), satzEnde: /[.!?]\s*$/.test(text), woerter };
  }

  /* ---------- Mappe (bleibt lokal: nicht in SCORM, nicht im CSV) ---------- */
  const MAPPE_MAX = 40;
  function inMappe(pd, eintrag) {
    pd.mappe = (pd.mappe || []).concat([{ titel: eintrag.titel, text: eintrag.text, art: eintrag.art, datum: new Date().toISOString().slice(0, 10) }]).slice(-MAPPE_MAX);
    return pd.mappe;
  }

  LA.w9 = { LEX, lautWoerter, anlaut, endlaut, luecke, TRICKS, trickWoerter, trick, FRAMES, musterNomen, musterSatz, SCHWACH, musterPaare, passtZuFrame, TEXTE, texte, karten, fuelle,
    ANFAENGE, anfaenge, GESCHICHTEN, pruefeText, aehnlich, inMappe, MAPPE_MAX };
})(typeof window !== 'undefined' ? window : globalThis);
