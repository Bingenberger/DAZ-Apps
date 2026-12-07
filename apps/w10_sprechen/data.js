/* DaZ: neu – Daten der Werkstatt W10 „Sprechen im Alltag“ (DAZ-LERNAPPS.md B3 W10, D3.4): Redemittel als feste Wendungen (Chunks)
   in 6 Stufen × 8 Situationen. Jede Situation: Bild, Gegenüber (Figur), Beschreibung („Du hast Durst.“), höfliches Redemittel (satz),
   unhöfliche Variante (grob, nur wo eindeutig), kleines Gespräch (Zeile des Kindes = satz an Stelle kern).
   „nicht“: Situationen derselben Stufe, deren Redemittel hier auch passen könnten – nie als Ablenker (symmetrisch).
   Antworten des Gegenübers nennen das Thema, damit in „Lücke im Gespräch“ nur ein Satz passt. Erwachsene werden gesiezt. */
(function (g) {
  'use strict';
  const LA = g.LA = g.LA || {};

  /** Figuren: Kind (du, links) und Gegenüber; sie = wird gesiezt. */
  const FIGUREN = {
    du: { wort: 'kind', name: 'Du' },
    lehrerin: { wort: 'lehrerin', name: 'Lehrerin', sie: true },
    mutter: { wort: 'mutter', name: 'Mama' },
    oma: { wort: 'oma', name: 'Oma' },
    freund: { wort: 'freund', name: 'Freund' },
    freundin: { wort: 'freundin', name: 'Freundin' },
    frau: { wort: 'frau', name: 'Frau', sie: true },
    mann: { wort: 'mann', name: 'Mann', sie: true },
    arzt: { wort: 'arzt', name: 'Arzt', sie: true }
  };

  // s(id, stufe, bild, partner, situation, satz, grob, gespräch, nicht) – im Gespräch: 'd:' Kind, 'p:' Gegenüber, '*' = Redemittel des Kindes
  const roh = [
    /* S1 Grundbedürfnisse */
    ['toilette', 1, 'toilette', 'lehrerin', 'Du musst auf die Toilette.', 'Darf ich bitte auf die Toilette gehen?', 'Lass mich sofort raus!',
      ['*', 'p:Ja, die Toilette ist im Flur.', 'd:Danke!'], ['bauchweh']],
    ['durst', 1, 'wasser', 'lehrerin', 'Du hast Durst.', 'Darf ich bitte etwas trinken?', 'Gib mir Wasser!',
      ['*', 'p:Ja, trink einen Schluck Wasser.', 'd:Danke, jetzt geht es mir besser.'], ['fenster']],
    ['hilfe', 1, 'helfen', 'lehrerin', 'Du brauchst Hilfe bei der Aufgabe.', 'Können Sie mir bitte helfen?', 'Mach das für mich!',
      ['*', 'p:Ja, ich helfe dir. Schau, die Aufgabe geht so.', 'd:Ah, jetzt kann ich es.'], ['pflaster', 'bauchweh']],
    ['bauchweh', 1, 'bauchschmerzen', 'lehrerin', 'Dir geht es nicht gut. Du hast Bauchweh.', 'Ich habe Bauchweh.', null,
      ['*', 'p:Oh je! Hast du etwas Falsches gegessen?', 'd:Nein. Ich glaube, ich bin krank.'], ['toilette', 'hilfe']],
    ['kopfweh', 1, 'kopf', 'mutter', 'Dein Kopf tut weh.', 'Mama, mir tut der Kopf weh.', null,
      ['*', 'p:Oh, dein Kopf ist ganz heiß. Ruh dich aus.', 'd:Danke, Mama.']],
    ['pflaster', 1, 'pflaster', 'lehrerin', 'Du bist hingefallen. Dein Knie blutet.', 'Haben Sie bitte ein Pflaster für mich?', 'Pflaster her!',
      ['*', 'p:Ja, hier ist ein Pflaster für dein Knie.', 'd:Danke!'], ['hilfe']],
    ['hunger', 1, 'brot', 'mutter', 'Du hast Hunger.', 'Mama, ich habe Hunger. Kann ich bitte ein Brot haben?', 'Ich will jetzt sofort ein Brot!',
      ['*', 'p:Ja, ich mache dir ein Brot.', 'd:Danke, Mama!']],
    ['fenster', 1, 'fenster', 'lehrerin', 'Dir ist sehr warm in der Klasse.', 'Darf ich bitte das Fenster aufmachen?', 'Mach das Fenster auf!',
      ['*', 'p:Ja, mach das Fenster ruhig auf.', 'd:Danke, jetzt ist es besser.'], ['durst']],

    /* S2 Schulsachen ausleihen, Fragen im Unterricht */
    ['radiergummi', 2, 'radiergummi', 'freund', 'Du hast deinen Radiergummi vergessen.', 'Leihst du mir bitte deinen Radiergummi?', 'Gib mir deinen Radiergummi!',
      ['*', 'p:Ja, hier ist mein Radiergummi.', 'd:Danke! Du bekommst ihn gleich zurück.']],
    ['stift', 2, 'stift', 'freundin', 'Du hast keinen Stift.', 'Hast du bitte einen Stift für mich?', 'Her mit dem Stift!',
      ['*', 'p:Ja, nimm den blauen Stift.', 'd:Danke, das ist nett.'], ['spitzer']],
    ['schere', 2, 'schere', 'freund', 'Du brauchst eine Schere.', 'Gibst du mir bitte die Schere?', 'Gib mir die Schere!',
      ['*', 'p:Ja, hier ist die Schere. Pass auf, sie ist spitz.', 'd:Danke, ich passe auf.']],
    ['spitzer', 2, 'spitzer', 'freundin', 'Dein Bleistift ist nicht mehr spitz.', 'Darf ich bitte deinen Spitzer benutzen?', 'Spitzer her, sofort!',
      ['*', 'p:Ja, hier ist mein Spitzer.', 'd:Danke! Jetzt ist mein Stift wieder spitz.'], ['stift']],
    ['kleber', 2, 'kleber', 'freund', 'Du möchtest etwas aufkleben. Du hast keinen Kleber.', 'Leihst du mir bitte deinen Kleber?', 'Ich nehme jetzt deinen Kleber.',
      ['*', 'p:Ja, hier ist der Kleber.', 'd:Danke! Ich gebe ihn dir gleich zurück.']],
    ['frage', 2, 'melden', 'lehrerin', 'Du möchtest etwas fragen. Du meldest dich.', 'Entschuldigung, darf ich etwas fragen?', 'Hey, du! Komm mal her!',
      ['*', 'p:Ja, was möchtest du wissen?', 'd:Was sollen wir auf dieser Seite machen?'], ['seite']],
    ['hausaufgabe', 2, 'hausaufgabe', 'lehrerin', 'Du hast die Hausaufgabe zu Hause vergessen.', 'Entschuldigung, ich habe meine Hausaufgabe vergessen.', null,
      ['*', 'p:Bring die Hausaufgabe bitte morgen mit.', 'd:Ja, das mache ich.']],
    ['seite', 2, 'buch', 'lehrerin', 'Du findest die Seite im Buch nicht.', 'Auf welcher Seite sind wir, bitte?', null,
      ['*', 'p:Wir sind auf Seite zwölf.', 'd:Danke, jetzt habe ich die Seite.'], ['frage']],

    /* S3 Spielen und Pause */
    ['mitspielen', 3, 'fussball', 'freund', 'Die anderen Kinder spielen Fußball. Du möchtest mitspielen.', 'Darf ich mitspielen?', 'Her mit dem Ball! Ich spiele jetzt mit!',
      ['*', 'p:Ja, klar! Du bist in unserem Team.', 'd:Super, danke!'], ['schaukel', 'verstecken']],
    ['schaukel', 3, 'schaukel', 'freundin', 'Du möchtest auch schaukeln.', 'Darf ich auch mal schaukeln?', 'Runter da! Jetzt bin ich dran!',
      ['*', 'p:Ja, gleich. Noch dreimal schaukeln, dann bist du dran.', 'd:Okay, ich warte.'], ['mitspielen']],
    ['geburtstag', 3, 'geburtstag', 'freund', 'Du hast bald Geburtstag. Du möchtest deinen Freund einladen.', 'Kommst du zu meinem Geburtstag?', null,
      ['*', 'p:Ja, sehr gerne! Wann ist die Feier?', 'd:Am Samstag um drei Uhr.'], ['spielplatz']],
    ['verstecken', 3, 'verstecken', 'freundin', 'Du möchtest Verstecken spielen.', 'Wollen wir Verstecken spielen?', null,
      ['*', 'p:Ja! Ich zähle bis zehn.', 'd:Und ich verstecke mich.'], ['mitspielen', 'spielplatz']],
    ['rutsche', 3, 'rutsche', 'freund', 'Ein Kind drängelt sich an der Rutsche vor. Du warst zuerst da.', 'Stopp, bitte! Ich war zuerst da.', 'Hau ab!',
      ['*', 'p:Oh, Entschuldigung. Du bist dran.', 'd:Danke. Du kommst nach mir.'], ['wuerfel']],
    ['spielplatz', 3, 'spielplatz', 'freundin', 'Du willst nach der Schule auf den Spielplatz gehen.', 'Kommst du mit auf den Spielplatz?', null,
      ['*', 'p:Ja, ich frage schnell meine Mama.', 'd:Toll! Ich warte hier.'], ['geburtstag', 'verstecken']],
    ['ballzurueck', 3, 'ball', 'mann', 'Dein Ball ist in einen Garten geflogen. Ein Mann steht im Garten.', 'Entschuldigung, können Sie mir bitte den Ball geben?', 'Gib meinen Ball zurück!',
      ['*', 'p:Ja, hier ist dein Ball. Pass gut auf!', 'd:Vielen Dank!']],
    ['wuerfel', 3, 'wuerfel', 'freund', 'Ihr spielt ein Würfelspiel. Du weißt nicht, wer dran ist.', 'Wer ist jetzt dran?', null,
      ['*', 'p:Du bist dran. Würfle!', 'd:Juhu, eine Sechs!'], ['rutsche']],

    /* S4 Gefühle und Streit lösen */
    ['turm', 4, 'entschuldigen', 'freund', 'Du hast aus Versehen den Turm von deinem Freund umgeworfen.', 'Entschuldigung, das wollte ich nicht.', 'Ist mir doch egal!',
      ['p:Hey! Mein Turm ist kaputt!', '*', 'p:Schon gut. Wir bauen ihn zusammen neu.', 'd:Ja, gerne!'], ['vertragen']],
    ['traurig', 4, 'traurig', 'freundin', 'Deine Freundin weint.', 'Was ist los? Bist du traurig?', 'Hör auf zu weinen!',
      ['*', 'p:Ja. Mein Hamster ist krank.', 'd:Oh, das tut mir leid.', 'p:Danke, dass du fragst.']],
    ['stopp', 4, 'wuetend', 'freund', 'Ein Kind nimmt dir immer wieder den Stift weg. Du bist wütend.', 'Stopp! Ich möchte das nicht.', null,
      ['*', 'p:Aber ich habe keinen Stift.', 'd:Dann frag mich bitte vorher.', 'p:Okay. Leihst du mir deinen Stift?']],
    ['angst', 4, 'angst', 'mutter', 'Es ist Nacht. Du hast Angst im Dunkeln.', 'Mama, ich habe Angst. Bleibst du bitte bei mir?', null,
      ['*', 'p:Ja, ich bleibe noch ein bisschen bei dir.', 'd:Danke, Mama. Gute Nacht.', 'p:Gute Nacht, schlaf gut.']],
    ['streit', 4, 'streiten', 'lehrerin', 'Zwei Kinder streiten auf dem Schulhof. Du holst Hilfe.', 'Kommen Sie bitte schnell? Zwei Kinder streiten.', null,
      ['*', 'p:Danke, dass du Bescheid sagst. Wo sind die Kinder?', 'd:Sie sind auf dem Schulhof.', 'p:Ich komme sofort.']],
    ['stolz', 4, 'stolz', 'lehrerin', 'Du hast ein schönes Bild gemalt. Du bist stolz.', 'Schauen Sie mal, ich habe ein Bild gemalt!', null,
      ['*', 'p:Oh, das Bild ist aber schön!', 'd:Danke! Das ist mein Haus.']],
    ['tragen', 4, 'helfen', 'freundin', 'Deine Freundin trägt viele schwere Bücher.', 'Soll ich dir beim Tragen helfen?', null,
      ['*', 'p:Ja, bitte! Die Bücher sind so schwer.', 'd:Gib mir ein paar Bücher.', 'p:Danke, du bist nett.']],
    ['vertragen', 4, 'freund', 'freund', 'Ihr habt gestritten. Jetzt möchtest du dich wieder vertragen.', 'Es tut mir leid. Wollen wir wieder Freunde sein?', 'Ich rede nie wieder mit dir!',
      ['*', 'p:Ja, mir tut es auch leid.', 'd:Komm, wir spielen zusammen.'], ['turm']],

    /* S5 Einkaufen und Weg (N2) */
    ['baeckerei', 5, 'baeckerei', 'frau', 'Du bist in der Bäckerei. Du möchtest ein Brot kaufen.', 'Ich hätte gern ein Brot, bitte.', 'Brot! Schnell!',
      ['*', 'p:Gern. Das Brot kostet drei Euro.', 'd:Hier sind drei Euro.', 'p:Danke schön. Tschüss!'], ['fahrkarte', 'bezahlen']],
    ['aepfel', 5, 'apfel', 'frau', 'Du suchst im Supermarkt die Äpfel.', 'Entschuldigung, wo finde ich die Äpfel?', 'Zeig mir sofort die Äpfel!',
      ['*', 'p:Die Äpfel sind dort hinten beim Obst.', 'd:Vielen Dank!']],
    ['bus', 5, 'haltestelle', 'mann', 'Du wartest an der Haltestelle. Du weißt nicht, wann der Bus kommt.', 'Entschuldigung, wann kommt der Bus?', null,
      ['*', 'p:Der Bus kommt in fünf Minuten.', 'd:Danke schön!']],
    ['schulweg', 5, 'schule', 'frau', 'Du suchst den Weg zur Schule.', 'Entschuldigung, wie komme ich zur Schule?', 'Sag mir sofort den Weg zur Schule!',
      ['*', 'p:Geh geradeaus und dann links. Dann siehst du die Schule.', 'd:Geradeaus und dann links. Danke!'], ['verlaufen']],
    ['ampel', 5, 'ampel', 'freund', 'Dein Freund will bei Rot über die Straße gehen.', 'Warte! Die Ampel ist rot.', null,
      ['*', 'p:Oh, danke! Das habe ich nicht gesehen.', 'd:Bei Grün gehen wir zusammen.']],
    ['bezahlen', 5, 'supermarkt', 'frau', 'Du bist an der Kasse. Du weißt nicht, was der Saft kostet.', 'Wie viel kostet der Saft, bitte?', null,
      ['*', 'p:Der Saft kostet zwei Euro.', 'd:Hier sind zwei Euro.', 'p:Danke. Einen schönen Tag noch!'], ['baeckerei', 'fahrkarte']],
    ['verlaufen', 5, 'polizei', 'frau', 'Du hast dich verlaufen. Du siehst eine Polizistin.', 'Können Sie mir bitte helfen? Ich habe mich verlaufen.', null,
      ['*', 'p:Natürlich. Wie heißt deine Straße?', 'd:Ich wohne in der Gartenstraße.', 'p:Die Gartenstraße ist gleich hier rechts.'], ['schulweg']],
    ['fahrkarte', 5, 'bus', 'mann', 'Du steigst in den Bus ein. Du brauchst eine Fahrkarte.', 'Eine Fahrkarte für ein Kind, bitte.', 'Fahrkarte! Aber schnell!',
      ['*', 'p:Die Fahrkarte kostet einen Euro.', 'd:Hier ist ein Euro.', 'p:Danke. Setz dich bitte hin.'], ['baeckerei', 'bezahlen']],

    /* S6 Telefon und Termine (N2) */
    ['oma', 6, 'oma', 'oma', 'Du rufst deine Oma an.', 'Hallo Oma, ich bin es!', null,
      ['*', 'p:Hallo, mein Schatz! Wie geht es dir?', 'd:Gut, danke. Und dir?', 'p:Mir geht es auch gut.'], ['omageburtstag', 'treffen', 'absagen']],
    ['krankmelden', 6, 'sekretariat', 'frau', 'Du bist krank. Du rufst mit Mama in der Schule an.', 'Guten Morgen, ich bin krank. Ich kann heute nicht in die Schule kommen.', null,
      ['*', 'p:Oh, gute Besserung! Ich sage es deiner Lehrerin.', 'd:Danke. Auf Wiederhören!'], ['absagen', 'arzt']],
    ['arzt', 6, 'arzt', 'arzt', 'Du bist beim Arzt. Du hast Fieber.', 'Ich habe Fieber und Husten.', null,
      ['*', 'p:Oh je. Mit Fieber musst du im Bett bleiben.', 'd:Wie lange denn?', 'p:Bis Montag. Dann kommst du wieder zu mir.'], ['krankmelden']],
    ['treffen', 6, 'uhr', 'freund', 'Du möchtest dich heute mit deinem Freund treffen.', 'Hast du heute Nachmittag Zeit?', null,
      ['*', 'p:Ja! Wann treffen wir uns?', 'd:Um drei Uhr auf dem Spielplatz.', 'p:Super, bis später!'], ['omageburtstag', 'oma']],
    ['absagen', 6, 'freundin', 'freundin', 'Du kannst heute nicht zu deiner Freundin kommen.', 'Es tut mir leid, ich kann heute nicht kommen.', null,
      ['*', 'p:Schade! Hast du morgen Zeit?', 'd:Ja, morgen habe ich Zeit.', 'p:Gut, dann bis morgen!'], ['krankmelden', 'oma']],
    ['omageburtstag', 6, 'geburtstag', 'oma', 'Du möchtest Oma zu deinem Geburtstag einladen.', 'Oma, kommst du am Sonntag zu meinem Geburtstag?', null,
      ['*', 'p:Ja, sehr gerne! Um wie viel Uhr?', 'd:Um drei Uhr. Es gibt Kuchen.', 'p:Prima, ich bringe ein Geschenk mit.'], ['oma', 'treffen']],
    ['telefonlaut', 6, 'ohr', 'mann', 'Am Telefon rauscht es. Du verstehst den Mann nicht.', 'Entschuldigung, ich verstehe Sie nicht. Können Sie bitte lauter sprechen?', 'Rede gefälligst lauter!',
      ['*', 'p:Oh, Entschuldigung! Ist es jetzt besser?', 'd:Ja, jetzt höre ich Sie gut.', 'p:Gut. Ist deine Mama zu Hause?']],
    ['papa', 6, 'vater', 'frau', 'Jemand ruft an und möchte deinen Papa sprechen. Papa ist nicht da.', 'Mein Papa ist nicht da. Soll ich ihm etwas sagen?', null,
      ['*', 'p:Ja, bitte. Er soll mich zurückrufen.', 'd:Okay, ich sage es ihm.', 'p:Danke, tschüss!']]
  ];

  const SITUATIONEN = roh.map(([id, stufe, bild, partner, situation, satz, grob, zeilen, nicht]) => {
    const gespraech = zeilen.map(z => (z === '*' ? { wer: 'du', text: satz } : { wer: z[0] === 'd' ? 'du' : 'p', text: z.slice(2) }));
    return { id, stufe, bild, partner, situation, satz, grob, gespraech, kern: zeilen.indexOf('*'), nicht: nicht || [] };
  });
  const situation = id => SITUATIONEN.find(s => s.id === id) || null;
  /** Situationen einer Stufe für den Lernweg: N1 (F) nur S1–S4. */
  const situationen = (stufe, lp) => (lp === 'F' && stufe > 4 ? [] : SITUATIONEN.filter(s => s.stufe === stufe));
  /** n andere Situationen derselben Stufe als Ablenker (ohne „nicht“). */
  function ablenker(s, n, rng) {
    const kand = SITUATIONEN.filter(x => x.stufe === s.stufe && x.id !== s.id && !s.nicht.includes(x.id));
    return rng.shuffle(kand.slice()).slice(0, n);
  }
  /** „Höflich oder nicht?“: Situationen mit unhöflicher Variante bis zur Stufe. */
  const hoeflichPool = stufe => SITUATIONEN.filter(s => s.grob && s.stufe <= stufe);

  /** Ich verstehe nicht: was das Gegenüber sagt, das Problem, die passende Nachfrage und eine klar unpassende Nachfrage (gleiche Anrede). */
  const NACHFRAGEN = [
    { id: 'n1', art: 'wort', bild: 'lineal', partner: 'lehrerin', wort: 'Lineal', sagt: 'Holt bitte euer Lineal heraus.', problem: 'Du kennst das Wort Lineal nicht.', richtig: 'Was ist ein Lineal?', falsch: 'Können Sie bitte lauter sprechen?' },
    { id: 'n2', art: 'leise', bild: 'buch', partner: 'lehrerin', sagt: 'Schlagt das Buch auf Seite acht auf.', problem: 'Die Lehrerin spricht sehr leise. Du verstehst sie nicht.', richtig: 'Können Sie bitte lauter sprechen?', falsch: 'Was ist ein Buch?' },
    { id: 'n3', art: 'schnell', bild: 'spielplatz', partner: 'freund', sagt: 'Kommst du nachher mit zum Spielplatz? Wir spielen Fangen!', problem: 'Dein Freund spricht sehr schnell.', richtig: 'Kannst du bitte langsamer sprechen?', falsch: 'Kannst du bitte lauter sprechen?' },
    { id: 'n4', art: 'gehoert', bild: 'turnschuh', partner: 'lehrerin', sagt: 'Bringt morgen eure Turnschuhe mit.', problem: 'Du hast nicht zugehört.', richtig: 'Können Sie das bitte noch einmal sagen?', falsch: 'Was ist ein Lineal?' },
    { id: 'n5', art: 'aufgabe', bild: 'heft', partner: 'lehrerin', sagt: 'Unterstreicht alle Verben im Text.', problem: 'Du verstehst die Aufgabe nicht.', richtig: 'Ich verstehe die Aufgabe nicht. Können Sie mir das bitte erklären?', falsch: 'Können Sie bitte lauter sprechen?' },
    { id: 'n6', art: 'wort', bild: 'spitzer', partner: 'freundin', wort: 'Anspitzer', sagt: 'Hast du einen Anspitzer für mich?', problem: 'Du kennst das Wort Anspitzer nicht.', richtig: 'Was ist ein Anspitzer?', falsch: 'Kannst du bitte langsamer sprechen?' },
    { id: 'n7', art: 'wort', bild: 'schulhof', partner: 'lehrerin', wort: 'Reihe', sagt: 'Stellt euch bitte in einer Reihe auf.', problem: 'Du kennst das Wort Reihe nicht.', richtig: 'Was heißt Reihe?', falsch: 'Können Sie bitte langsamer sprechen?' },
    { id: 'n8', art: 'leise', bild: 'freund', partner: 'freund', sagt: 'Ich habe ein Geheimnis für dich.', problem: 'Dein Freund flüstert ganz leise.', richtig: 'Kannst du bitte lauter sprechen?', falsch: 'Kannst du bitte langsamer sprechen?' },
    { id: 'n9', art: 'schnell', bild: 'stuhl', partner: 'lehrerin', sagt: 'Packt eure Sachen ein, stellt die Stühle hoch und stellt euch an der Tür auf.', problem: 'Die Lehrerin spricht sehr schnell.', richtig: 'Können Sie bitte langsamer sprechen?', falsch: 'Was ist ein Stuhl?' },
    { id: 'n10', art: 'gehoert', bild: 'geburtstag', partner: 'freundin', sagt: 'Kommst du morgen zu meinem Geburtstag?', problem: 'Auf dem Schulhof ist es sehr laut. Du hast nichts gehört.', richtig: 'Kannst du das bitte noch einmal sagen?', falsch: 'Was heißt Geburtstag?' }
  ];
  /** Sätze aus anderen Situationen (ohne Anrede) als dritte Karte bei „Ich verstehe nicht“. */
  const FREMD = ['Darf ich bitte auf die Toilette gehen?', 'Darf ich bitte etwas trinken?', 'Darf ich bitte das Fenster aufmachen?'];

  LA.w10 = { FIGUREN, SITUATIONEN, situation, situationen, ablenker, hoeflichPool, NACHFRAGEN, FREMD };
})(typeof globalThis !== 'undefined' ? globalThis : this);
