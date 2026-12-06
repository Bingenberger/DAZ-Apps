/* DaZ: neu – Daten der Lese-Werkstatt W8 (DAZ-LERNAPPS.md B3 W8): LA.w8
   Texte (20 N1 Stufe 4, 20 N2 Stufe 5/6) mit Fragen (stelle = Satz-Kennungen, ebene → LV_*), Satz-Bild-Aufgaben (Menge, Ding, Ort),
   Lies und mach (Szene wie K2), Bildergeschichten, Lesetheater; Wortschatz-Prüfung (Grundwortschatz + W8-Liste + Manifest-Wörter) und Wort-Hilfe. */
(function (g) {
  'use strict';
  const LA = g.LA = g.LA || {};
  const W = id => LA.woerter.get(id);

  /* ---------- Wortschatz ---------- */
  /** Grundwortschatz der Kisten (tools/kiste_pruefen.js) – hier wiederholt, weil die App ihn ohne Node braucht. */
  const GWS_KISTE = ('der die das den dem des ein eine einen einem einer eines kein keine keinen keinem keiner ' +
    'ich du er sie es wir ihr mich dich ihn uns euch mir dir ihm ihnen mein meine meinen meinem meiner dein deine deinen deinem ihre ihren ihrem sein seine seinen ' +
    'in im ins an am ans auf unter über vor hinter neben zwischen mit bei von vom zu zum zur aus nach für ' +
    'und oder aber dann jetzt heute auch nicht noch schon nur sehr hier da dort wo was wer wie warum wohin zuerst danach ja nein oh alle viele weil ' +
    'bin bist ist sind seid habe hast hat haben habt eins zwei drei vier fünf erste ersten zweite zweiten dritte dritten vierte vierten fünfte fünften tut tun weh zehn').split(' ');
  /** W8: häufige Wörter der Klassen 1/2 ohne Bild (Funktionswörter, häufige Verbformen, Grüße) – lesbar ohne Wort-Hilfe. */
  const GWS_W8 = ('gern gut gute guten guter toll schön viel mehr immer wieder zusammen lange bald endlich so ganz denn als wenn dass mal man jeden jede jedes jeder ' +
    'morgen morgens mittags abend abends nacht oben unten links rechts weg los nichts etwas alles beide beiden beim fertig richtig falsch hause ' +
    'sich seinem seiner ihrer diese dieser dieses diesen andere anderen manche ohne oft darum dabei besser bisschen allein kaputt kaputten weit sofort gleich einmal ' +
    'wichtig schmutzig schmutzige schmutzigen sauber voll leise laut langsam nett na mmh komm schau zieh danke bitte hallo tschüss draußen ' +
    'neu neue neuen neues sechs sieben acht neun ganze ganzen werden vielen tag womit wofür wann worum text passiert ordne anfang ende ' +
    'sagt sagen sage sagst ruft rufen fragt fragen frage fragst geht gehen gehe gehst kommt kommen komme kommst macht machen mache machst gemacht gibt geben ' +
    'will willst wollen kann kannst können könnt muss musst müssen darf soll sollen wird möchte möchten sieht siehst sehen sehe hört hören höre zu weiß wissen ' +
    'mag magst mögen nimmt nehmen bringt bringen bringe liegt liegen steht stehen sitzt sitzen wohnt heißt heiße freut lernen lernt lerne zeigt zeigen ' +
    'legt legen lege bleibt denkt streiten weint').split(' ');
  const GWS = new Set(GWS_KISTE.concat(GWS_W8));
  const NAMEN = ['Ali', 'Lea', 'Mira', 'Jonas', 'Elif', 'Milan', 'Sara', 'Noah', 'Amina', 'Ben', 'Simon'];
  const ENDUNGEN = ['e', 'en', 'er', 'es', 'em'];
  /** Formen eines Worts (klein): Grundform, Mehrzahl (+n im Dativ), Partizip, Präsens; Adjektive mit Endungen. */
  function formenVon(id, eintrag) {
    const e = eintrag || W(id);
    if (!e) return [];
    const f = [e.wort, e.plural, e.partizip, ...(e.praesens || [])].filter(Boolean);
    if (e.plural && !/[ns]$/.test(e.plural)) f.push(e.plural + 'n');
    if (e.wortart === 'adjektiv') ENDUNGEN.forEach(x => f.push(e.wort + x));
    return [...new Set(f.flatMap(x => x.split(' ')).map(x => x.toLowerCase()))];
  }
  let INDEX = null;                                                  // Wortform → Wort-ID (nur Wörter dieser App)
  function index() {
    if (!INDEX) { INDEX = {}; for (const id of LA.woerter.ids()) for (const f of formenVon(id)) if (!INDEX[f] || W(id).bild) INDEX[f] = id; }
    return INDEX;
  }
  const tokens = s => s.match(/[A-Za-zÄÖÜäöüß]+(?:-[A-Za-zÄÖÜäöüß]+)*/g) || [];
  const istName = w => NAMEN.includes(w) || (w.endsWith('s') && NAMEN.includes(w.slice(0, -1)));      // „Leas Ranzen“
  /** Wörter, die weder Grundwortschatz noch Name noch Form eines App-Worts sind. */
  function fremdeWoerter(saetze) {
    const ix = index();
    return [...new Set(saetze.flatMap(tokens).filter(w => !istName(w) && !GWS.has(w.toLowerCase()) && !ix[w.toLowerCase()]))];
  }
  /** Wort-Hilfe: Nomen mit Bild (Ding, Person, Ort) – Verben und Adjektive sind häufig und stünden sonst in jeder Zeile. */
  function neuFuer(saetze) {
    const ix = index(), neu = {};
    for (const w of saetze.flatMap(tokens)) { const id = ix[w.toLowerCase()]; if (id && W(id).bild && W(id).wortart === 'nomen' && !GWS.has(w.toLowerCase())) neu[w] = id; }
    return neu;
  }

  /* ---------- Texte ---------- */
  const B = (frage, antworten, richtig, stelle, ebene) => ({ frage, art: 'bild', antworten, richtig, stelle, ebene: ebene || 'lokal' });
  const A = (frage, antworten, richtig, stelle, ebene) => ({ frage, art: 'auswahl', antworten, richtig, stelle, ebene: ebene || 'lokal' });
  const RF = (frage, richtig, stelle, ebene) => ({ frage, art: 'rf', antworten: [], richtig, stelle, ebene: ebene || 'lokal' });
  const R = (frage, antworten, stelle) => ({ frage, art: 'reihe', antworten, richtig: null, stelle, ebene: 'reihe' });
  const GLOBAL = 'Worum geht es in dem Text?';
  const T = (id, stufe, art, titel, saetze, fragen) => ({ id, stufe, art, titel, saetze, fragen });

  const N1 = [
    T('ranzen', 4, 'erz', 'Leas Schulranzen', ['Lea hat einen Schulranzen.', 'Im Schulranzen sind ein Buch und ein Heft.', 'Der Stift ist auch im Schulranzen.', 'Der Schulranzen ist rot.', 'Lea geht in die Schule.'],
      [B('Was ist im Schulranzen?', ['buch', 'apfel', 'schuh'], 'buch', [1]), RF('Der Schulranzen ist blau.', false, [3]), B('Wohin geht Lea?', ['schule', 'zimmer', 'schulhof'], 'schule', [4])]),
    T('pause', 4, 'erz', 'In der Pause', ['Es ist Pause.', 'Die Kinder gehen auf den Schulhof.', 'Ali isst einen Apfel.', 'Mira trinkt Saft.', 'Dann spielen Ali und Mira zusammen.'],
      [B('Was isst Ali?', ['apfel', 'brot', 'banane'], 'apfel', [2]), B('Was trinkt Mira?', ['saft', 'milch', 'wasser'], 'saft', [3]),
        R('Was passiert zuerst? Ordne.', ['Die Kinder gehen auf den Schulhof.', 'Ali isst einen Apfel.', 'Ali und Mira spielen zusammen.'], [1, 2, 4])]),
    T('kalt', 4, 'erz', 'Heute ist es kalt', ['Heute ist es kalt.', 'Ben zieht eine Jacke an.', 'Er zieht auch eine Mütze an.', 'Jetzt ist ihm warm.'],
      [B('Was zieht Ben zuerst an?', ['jacke', 'hose', 'schuh'], 'jacke', [1]), RF('Heute ist es warm.', false, [0]), B('Was zieht Ben auch an?', ['muetze', 'schal', 'pullover'], 'muetze', [2])]),
    T('koerper', 4, 'sach', 'Hände und Beine', ['Wir haben einen Kopf.', 'Wir haben zwei Hände.', 'Mit den Händen malen wir.', 'Wir haben zwei Beine.', 'Mit den Beinen laufen wir.'],
      [B('Womit malen wir?', ['hand', 'bein', 'kopf'], 'hand', [2]), B('Womit laufen wir?', ['bein', 'hand', 'bauch'], 'bein', [4]), B('Wir haben einen …', ['kopf', 'bauch', 'zahn'], 'kopf', [0])]),
    T('oma', 4, 'erz', 'Omas Geburtstag', ['Heute hat Oma Geburtstag.', 'Die Familie kommt zu Oma.', 'Mama kocht eine Suppe.', 'Alle singen für Oma.', 'Oma ist froh.'],
      [B('Wer hat Geburtstag?', ['oma', 'opa', 'mama'], 'oma', [0]), B('Was kocht Mama?', ['suppe', 'brot', 'ei'], 'suppe', [2]), B('Wie ist Oma?', ['froh', 'traurig', 'muede'], 'froh', [4])]),
    T('brot', 4, 'sach', 'Brot', ['Brot ist lecker.', 'Es gibt Brot mit Käse.', 'Es gibt auch Brot mit Ei.', 'Viele Kinder essen Brot in der Pause.'],
      [RF('Brot ist lecker.', true, [0]), B('Was ist auf dem Brot?', ['kaese', 'apfel', 'suppe'], 'kaese', [1]), B('Wann essen viele Kinder Brot?', ['pause', 'geburtstag', 'schulhof'], 'pause', [3])]),
    T('baby', 4, 'erz', 'Noahs Bruder', ['Noah hat einen kleinen Bruder.', 'Der Bruder ist ein Baby.', 'Das Baby schläft viel.', 'Noah liest dem Baby ein Buch vor.', 'Das Baby lacht.'],
      [B('Wer ist der Bruder?', ['baby', 'opa', 'papa'], 'baby', [1]), B('Was macht das Baby viel?', ['schlafen', 'laufen', 'malen'], 'schlafen', [2]), RF('Das Baby weint.', false, [4])]),
    T('schule', 4, 'sach', 'In der Schule', ['In der Schule sind viele Kinder.', 'Sie lesen und schreiben.', 'Sie malen auch.', 'Die Lehrerin hilft den Kindern.'],
      [RF('In der Schule sind viele Kinder.', true, [0]), B('Was machen die Kinder in der Schule?', ['lesen', 'schlafen', 'kochen'], 'lesen', [1]), B('Wer hilft den Kindern?', ['lehrerin', 'mama', 'oma'], 'lehrerin', [3])]),
    T('apfel', 4, 'sach', 'Der Apfel', ['Ein Apfel ist rot.', 'Er ist lecker.', 'Kinder essen gern Äpfel.', 'Ein Apfel ist gut für die Zähne.'],
      [RF('Der Apfel ist blau.', false, [0]), B('Wofür ist ein Apfel gut?', ['zahn', 'schuh', 'stift'], 'zahn', [3]), B('Was ist ein Apfel?', ['apfel', 'banane', 'ei'], 'apfel', [0], 'wort')]),
    T('muede', 4, 'erz', 'Mira ist müde', ['Mira ist müde.', 'Sie geht ins Zimmer.', 'Mira schläft schnell ein.', 'Am Morgen ist Mira froh.'],
      [B('Wie ist Mira zuerst?', ['muede', 'froh', 'traurig'], 'muede', [0]), B('Wohin geht Mira?', ['zimmer', 'schule', 'schulhof'], 'zimmer', [1]), B('Wie ist Mira am Morgen?', ['froh', 'muede', 'traurig'], 'froh', [3])]),
    T('wasser', 4, 'sach', 'Wasser', ['Wasser trinken ist gut.', 'Kinder brauchen viel Wasser.', 'Beim Laufen trinken wir viel Wasser.', 'Wasser ist auch in der Suppe.'],
      [B('Was brauchen Kinder viel?', ['wasser', 'saft', 'milch'], 'wasser', [1]), RF('In der Suppe ist Wasser.', true, [3]), B('Wann trinken wir viel Wasser?', ['laufen', 'schlafen', 'lesen'], 'laufen', [2])]),
    T('papa', 4, 'erz', 'Papa kocht', ['Papa kocht heute.', 'Es gibt Suppe und Brot.', 'Lea hilft Papa.', 'Die Suppe ist lecker.', 'Alle essen zusammen.'],
      [B('Wer kocht heute?', ['papa', 'mama', 'oma'], 'papa', [0]), B('Was gibt es?', ['suppe', 'kaese', 'apfel'], 'suppe', [1]), RF('Lea hilft Papa.', true, [2]), B('Was machen alle am Ende?', ['essen', 'schlafen', 'tanzen'], 'essen', [4])]),
    T('freundin', 4, 'erz', 'Elif und Sara', ['Elif hat eine Freundin.', 'Die Freundin heißt Sara.', 'Elif und Sara spielen zusammen.', 'Sie lachen viel.'],
      [RF('Die Freundin heißt Mira.', false, [1]), B('Was machen Elif und Sara?', ['spielen', 'schlafen', 'kochen'], 'spielen', [2]), B('Was machen sie viel?', ['lachen', 'schlafen', 'schreiben'], 'lachen', [3])]),
    T('kleidung', 4, 'sach', 'Jacke, Mütze, Schal', ['Wenn es kalt ist, brauchen wir eine Jacke.', 'Eine Mütze ist für den Kopf.', 'Ein Schal ist auch warm.'],
      [B('Was brauchen wir, wenn es kalt ist?', ['jacke', 'hose', 'schuh'], 'jacke', [0]), B('Wofür ist die Mütze?', ['kopf', 'hand', 'bein'], 'kopf', [1]), B('Was ist ein Schal?', ['schal', 'muetze', 'jacke'], 'schal', [2], 'wort')]),
    T('tafel', 4, 'erz', 'An der Tafel', ['Die Lehrerin schreibt an die Tafel.', 'Dann schreiben alle Kinder ins Heft.', 'Ben schreibt mit dem Stift.'],
      [B('Wo schreibt die Lehrerin?', ['tafel', 'heft', 'buch'], 'tafel', [0]), B('Wohin schreiben die Kinder?', ['heft', 'tafel', 'tisch'], 'heft', [1]), B('Womit schreibt Ben?', ['stift', 'schere', 'buch'], 'stift', [2])]),
    T('tanzen', 4, 'erz', 'Singen und tanzen', ['Die Kinder singen und tanzen.', 'Mira tanzt mit Jonas.', 'Ali singt sehr gern.', 'Alle sind froh.'],
      [B('Was macht Mira mit Jonas?', ['tanzen', 'kochen', 'lesen'], 'tanzen', [1]), B('Was macht Ali gern?', ['singen', 'schlafen', 'malen'], 'singen', [2]), B('Wie sind alle?', ['froh', 'traurig', 'muede'], 'froh', [3])]),
    T('haende', 4, 'sach', 'Hände waschen', ['Vor dem Essen waschen wir die Hände.', 'Wir waschen sie mit Wasser.', 'Dann essen wir.'],
      [B('Was waschen wir vor dem Essen?', ['hand', 'kopf', 'bein'], 'hand', [0]), B('Womit waschen wir die Hände?', ['wasser', 'milch', 'saft'], 'wasser', [1]), RF('Wir waschen die Hände mit Saft.', false, [1])]),
    T('stift', 4, 'erz', 'Wo ist der Stift?', ['Jonas sucht seinen Stift.', 'Der Stift ist nicht auf dem Tisch.', 'Mira hilft beim Suchen.', 'Der Stift ist unter dem Stuhl!', 'Jonas ist froh.'],
      [B('Was sucht Jonas?', ['stift', 'heft', 'schere'], 'stift', [0]), B('Wo ist der Stift?', ['stuhl', 'tisch', 'regal'], 'stuhl', [3]),
        R('Was passiert zuerst? Ordne.', ['Jonas sucht seinen Stift.', 'Mira hilft beim Suchen.', 'Jonas ist froh.'], [0, 2, 4])]),
    T('familie', 4, 'sach', 'Die Familie', ['Eine Familie kann groß sein.', 'Eine Familie kann auch klein sein.', 'In der Familie helfen alle.', 'Oma und Opa sind auch Familie.'],
      [RF('Eine Familie ist immer groß.', false, [0, 1]), B('Was machen alle in der Familie?', ['helfen', 'schlafen', 'tanzen'], 'helfen', [2]), B('Was ist eine Familie?', ['familie', 'kind', 'baby'], 'familie', [0], 'wort')]),
    T('schulhof', 4, 'erz', 'Auf dem Schulhof', ['Ali und Ben spielen auf dem Schulhof.', 'Sie laufen viel.', 'Dann klingelt es.', 'Die Kinder gehen in die Klasse.'],
      [B('Wo spielen Ali und Ben?', ['schulhof', 'zimmer', 'tisch'], 'schulhof', [0]), B('Was machen sie viel?', ['laufen', 'schlafen', 'kochen'], 'laufen', [1]),
        R('Was passiert zuerst? Ordne.', ['Ali und Ben spielen.', 'Es klingelt.', 'Die Kinder gehen in die Klasse.'], [0, 2, 3])])
  ];

  const N2 = [
    T('milan', 5, 'erz', 'Das neue Kind', ['Heute kommt ein neues Kind in die Klasse.', 'Es heißt Milan.', 'Milan ist ein bisschen traurig.', 'Er hat noch keinen Freund.',
      'In der Pause fragt Noah: „Spielst du mit mir?“', 'Milan sagt: „Ja, gern!“', 'Die zwei Kinder spielen zusammen auf dem Schulhof.', 'Jetzt ist Milan froh.'],
      [A(GLOBAL, ['Milan findet einen Freund.', 'Milan hat Geburtstag.', 'Milan ist müde.'], 0, [4, 5, 6, 7], 'global'), B('Wie ist Milan am Anfang?', ['traurig', 'froh', 'muede'], 'traurig', [2]),
        A('Wer fragt Milan?', ['Noah', 'Lea', 'die Lehrerin'], 0, [4]), R('Was passiert zuerst? Ordne.', ['Milan kommt in die Klasse.', 'Noah fragt Milan.', 'Milan ist froh.'], [0, 4, 7])]),
    T('pausenbrot', 5, 'sach', 'Essen in der Pause', ['In der Pause essen viele Kinder ein Brot.', 'Ein Brot mit Käse ist gut.', 'Viele Kinder essen auch einen Apfel oder eine Banane.',
      'Zum Trinken gibt es Wasser oder Milch.', 'Saft ist lecker, aber Wasser ist besser.', 'Mit einem guten Essen sind Kinder in der Schule nicht müde.'],
      [A(GLOBAL, ['Was Kinder in der Pause essen und trinken.', 'Wie man eine Suppe kocht.', 'Wo die Kinder spielen.'], 0, [0, 1, 2, 3], 'global'), B('Was gibt es zum Trinken?', ['milch', 'suppe', 'kaese'], 'milch', [3]),
        RF('Wasser ist besser als Saft.', true, [4]), B('Was ist eine Banane?', ['banane', 'apfel', 'ei'], 'banane', [2], 'wort')]),
    T('schal', 5, 'erz', 'Lea hat keine Jacke', ['Am Morgen ist es kalt.', 'Lea geht ohne Jacke in die Schule.', 'In der Pause ist ihr kalt.', 'Ihre Freundin Sara hat einen Schal.',
      'Sara gibt Lea den Schal.', 'Jetzt ist ihr warm.', 'Lea sagt: „Danke, Sara!“', 'Morgen zieht Lea eine Jacke an.'],
      [A(GLOBAL, ['Lea hat keine Jacke und Sara hilft.', 'Lea hat Geburtstag.', 'Sara sucht ihren Schal.'], 0, [1, 3, 4], 'global'), B('Was gibt Sara Lea?', ['schal', 'muetze', 'jacke'], 'schal', [4]),
        RF('Lea zieht morgen eine Jacke an.', true, [7]), B('Ist Lea jetzt kalt oder warm?', ['warm', 'kalt', 'muede'], 'warm', [5]), R('Was passiert zuerst? Ordne.', ['Lea geht ohne Jacke in die Schule.', 'Sara gibt Lea den Schal.', 'Lea sagt danke.'], [1, 4, 6])]),
    T('bewegung', 5, 'sach', 'Laufen und spielen', ['Laufen, spielen und tanzen sind gut für uns.', 'Kinder sollen viel laufen und spielen.', 'Beim Laufen brauchen wir die Beine.',
      'Beim Malen und Schreiben brauchen wir die Hände.', 'Nach dem Spielen sind wir oft müde.', 'Dann hilft Schlafen.', 'Und wir brauchen viel Wasser.'],
      [A(GLOBAL, ['Laufen und Spielen sind gut für uns.', 'Kinder sollen viel schlafen.', 'Wasser ist kalt.'], 0, [0, 1], 'global'), B('Was brauchen wir beim Laufen?', ['bein', 'hand', 'kopf'], 'bein', [2]),
        B('Was brauchen wir beim Malen?', ['hand', 'bein', 'bauch'], 'hand', [3]), B('Was hilft, wenn wir müde sind?', ['schlafen', 'laufen', 'malen'], 'schlafen', [5], 'wort')]),
    T('muetze', 5, 'erz', 'Wo ist die Mütze?', ['Jonas will nach draußen gehen.', 'Aber er findet seine Mütze nicht.', 'Er sucht im Zimmer.', 'Er sucht auch im Schulranzen.',
      'Die Mütze ist nicht da.', 'Dann kommt Mama.', 'Sie lacht und sagt: „Die Mütze ist auf deinem Kopf!“', 'Jonas lacht auch.'],
      [A(GLOBAL, ['Jonas sucht seine Mütze.', 'Jonas geht in die Schule.', 'Mama kocht eine Suppe.'], 0, [1, 2], 'global'), B('Wo sucht Jonas zuerst?', ['zimmer', 'schulranzen', 'schule'], 'zimmer', [2]),
        A('Warum findet Jonas die Mütze nicht?', ['Er hat sie auf dem Kopf.', 'Sie ist im Schulranzen.', 'Mama hat sie.'], 0, [6], 'schluss'),
        R('Was passiert zuerst? Ordne.', ['Jonas sucht im Zimmer.', 'Jonas sucht im Schulranzen.', 'Mama kommt.'], [2, 3, 5])]),
    T('babys', 5, 'sach', 'Babys', ['Ein Baby ist noch sehr klein.', 'Es kann noch nicht laufen.', 'Ein Baby schläft viel.', 'Es trinkt Milch.', 'Wenn ein Baby weint, ist es oft müde.',
      'Dann singt Mama oder Papa für das Baby.', 'Große Kinder können auch gut helfen.', 'Sie spielen mit dem Baby.'],
      [A(GLOBAL, ['Was ein Baby braucht.', 'Wie Kinder auf dem Schulhof spielen.', 'Was Oma kocht.'], 0, [0, 2, 3], 'global'), B('Was trinkt ein Baby?', ['milch', 'saft', 'wasser'], 'milch', [3]),
        RF('Ein Baby kann schon laufen.', false, [1]), B('Was macht Mama, wenn das Baby weint?', ['singen', 'kochen', 'lesen'], 'singen', [5])]),
    T('ali', 5, 'erz', 'Alis Geburtstag', ['Heute hat Ali Geburtstag.', 'Er wird heute acht.', 'Ali bringt für alle Kinder Äpfel mit.', 'Die Kinder singen für Ali.', 'Die Lehrerin gibt Ali ein Buch.',
      'Ali ist sehr froh.', 'Am Abend kocht Mama eine Suppe.', 'Die ganze Familie isst zusammen.'],
      [A(GLOBAL, ['Ali hat Geburtstag.', 'Ali sucht ein Buch.', 'Ali ist müde.'], 0, [0], 'global'), B('Was bringt Ali mit?', ['apfel', 'banane', 'brot'], 'apfel', [2]),
        B('Was gibt die Lehrerin Ali?', ['buch', 'heft', 'stift'], 'buch', [4]), B('Was ist ein Geburtstag?', ['geburtstag', 'schule', 'pause'], 'geburtstag', [0], 'wort')]),
    T('hof', 5, 'sach', 'Der Schulhof', ['Der Schulhof ist draußen an der Schule.', 'In der Pause spielen hier die Kinder.', 'Sie laufen, spielen und lachen.', 'Manche Kinder essen auf dem Schulhof ihr Brot.',
      'Wenn es kalt ist, ziehen die Kinder eine Jacke an.', 'Nach der Pause gehen alle wieder in die Klasse.'],
      [A(GLOBAL, ['Was Kinder auf dem Schulhof machen.', 'Was die Lehrerin an die Tafel schreibt.', 'Was in der Klasse passiert.'], 0, [1, 2, 3], 'global'), RF('Der Schulhof ist in der Klasse.', false, [0]),
        B('Was ziehen die Kinder an, wenn es kalt ist?', ['jacke', 'hose', 'schuh'], 'jacke', [4]),
        RF('Nach der Pause gehen alle in die Klasse.', true, [5])]),
    T('sara', 5, 'erz', 'Sara ist traurig', ['Sara sitzt in der Pause allein.', 'Sie ist traurig.', 'Ihr Stift ist kaputt.', 'Elif sieht Sara und kommt zu ihr.', 'Elif fragt: „Was ist los?“',
      'Sara hat den kaputten Stift in der Hand.', 'Elif sagt: „Du kannst meinen Stift haben.“', 'Jetzt lacht Sara wieder.'],
      [A(GLOBAL, ['Elif hilft Sara.', 'Sara hat Geburtstag.', 'Elif sucht ihren Stift.'], 0, [3, 6, 7], 'global'), B('Wie ist Sara am Anfang?', ['traurig', 'froh', 'muede'], 'traurig', [1]),
        A('Warum ist Sara traurig?', ['Ihr Stift ist kaputt.', 'Sie ist müde.', 'Es ist kalt.'], 0, [2]), B('Was macht Sara am Ende?', ['lachen', 'schlafen', 'kochen'], 'lachen', [7])]),
    T('brille', 5, 'erz', 'Die neue Brille', ['Noah hat eine neue Brille.', 'Mit der Brille sieht er besser.', 'Die Brille ist blau.', 'In der Schule lacht ein Kind über die Brille.',
      'Noah ist traurig.', 'Die Lehrerin sagt: „Eine Brille ist toll!“', 'Sie hat auch eine Brille.', 'Jetzt ist Noah wieder froh.'],
      [A(GLOBAL, ['Noah hat eine neue Brille.', 'Noah hat Geburtstag.', 'Noah sucht seine Mütze.'], 0, [0], 'global'), RF('Die Brille ist rot.', false, [2]), B('Wie ist Noah, als ein Kind lacht?', ['traurig', 'froh', 'muede'], 'traurig', [4]),
        A('Warum ist Noah wieder froh?', ['Die Lehrerin hat auch eine Brille.', 'Er hat eine Jacke.', 'Es ist Pause.'], 0, [5, 6, 7], 'schluss'),
        B('Was ist eine Brille?', ['brille', 'muetze', 'schal'], 'brille', [0], 'wort')]),
    /* Stufe 6: 80–120 Wörter, Schlussfolgern */
    T('opa', 6, 'erz', 'Kochen mit Opa', ['Heute sind Lea und ihr Bruder Ben bei Opa.', 'Opa will eine Suppe kochen.', 'Zuerst waschen alle die Hände.', 'Lea hilft und bringt Wasser.',
      'Ben will auch helfen, aber er ist noch klein.', 'Er bringt Brot und Käse zum Tisch.', 'Dann ist die Suppe fertig.', 'Opa sagt: „Langsam, die Suppe ist noch sehr warm!“',
      'Alle essen zusammen am Tisch.', 'Die Suppe ist sehr lecker.', 'Ben isst ganz viel Suppe.', 'Lea isst auch viel.', 'Am Abend ist Ben sehr müde.', 'Opa lacht: „Kochen macht müde!“'],
      [A(GLOBAL, ['Die Kinder kochen mit Opa eine Suppe.', 'Opa hat Geburtstag.', 'Ben geht in die Schule.'], 0, [1, 3, 5], 'global'), B('Was bringt Lea?', ['wasser', 'milch', 'saft'], 'wasser', [3]),
        B('Was bringt Ben zum Tisch?', ['brot', 'apfel', 'ei'], 'brot', [5]),
        A('Warum ist Ben am Abend so müde?', ['Er hat viel geholfen und viel gegessen.', 'Er hat lange gelesen.', 'Er hat keine Suppe gegessen.'], 0, [4, 10, 13], 'schluss'),
        R('Was passiert zuerst? Ordne.', ['Alle waschen die Hände.', 'Die Suppe ist fertig.', 'Alle essen zusammen.'], [2, 6, 8])]),
    T('anziehen', 6, 'sach', 'Was ziehen wir an?', ['Am Morgen fragen wir: Ist es warm oder kalt?', 'Wenn es warm ist, brauchen wir keine Jacke.', 'Dann ziehen wir eine Hose und einen Pullover an.',
      'Wenn es kalt ist, ziehen wir eine Jacke an.', 'Für den Kopf gibt es eine Mütze.', 'Ein Schal ist auch warm.', 'Eine Mütze und ein Schal sind dann sehr gut.', 'Auch die Schuhe müssen warm sein.',
      'In der Schule ziehen wir die Jacke aus.', 'Nach der Schule ziehen wir sie wieder an.', 'So sind wir immer richtig angezogen.'],
      [A(GLOBAL, ['Was wir anziehen, wenn es warm oder kalt ist.', 'Wie man eine Suppe kocht.', 'Was Kinder in der Pause spielen.'], 0, [1, 3], 'global'), B('Was ist für den Kopf?', ['muetze', 'schal', 'schuh'], 'muetze', [4]),
        RF('Wenn es warm ist, brauchen wir eine Jacke.', false, [1]), B('Was muss auch warm sein?', ['schuh', 'hose', 'pullover'], 'schuh', [7]), A('Was ziehst du an, wenn es sehr kalt ist?', ['Jacke, Mütze und Schal', 'nur einen Pullover', 'keine Schuhe'], 0, [3, 4, 6], 'schluss'),
        B('Was ist ein Schal?', ['schal', 'muetze', 'jacke'], 'schal', [5], 'wort')]),
    T('stift2', 6, 'erz', 'Nur ein roter Stift', ['In der Klasse gibt es nur noch einen roten Stift.', 'Ali und Jonas wollen beide mit dem roten Stift malen.', 'Ali nimmt den Stift.',
      'Jonas ist traurig und ruft: „Ich will auch malen!“', 'Die Lehrerin kommt und fragt: „Was ist los?“', 'Die Kinder sagen es ihr.', 'Die Lehrerin sagt: „Zuerst malt Ali, dann malt Jonas.“',
      'Ali malt einen roten Apfel.', 'Dann gibt er Jonas den Stift.', 'Jonas malt einen roten Pullover.', 'Jonas sagt: „Danke, Ali!“', 'Jetzt sind beide froh.', 'Die Lehrerin sagt: „Gut gemacht!“'],
      [A(GLOBAL, ['Zwei Kinder wollen einen Stift und malen am Ende beide.', 'Ali hat Geburtstag.', 'Jonas sucht seine Mütze.'], 0, [1, 6, 11], 'global'), B('Was malt Ali?', ['apfel', 'banane', 'ei'], 'apfel', [7]),
        RF('Am Anfang hat Jonas den Stift.', false, [2]), A('Warum sind am Ende beide froh?', ['Beide können mit dem Stift malen.', 'Die Pause ist zu Ende.', 'Sie haben Geburtstag.'], 0, [6, 8, 11], 'schluss'),
        R('Was passiert zuerst? Ordne.', ['Ali nimmt den Stift.', 'Die Lehrerin kommt.', 'Jonas malt einen Pullover.'], [2, 4, 9])]),
    T('waschen', 6, 'sach', 'Warum wir die Hände waschen', ['Mit den Händen malen, schreiben und spielen wir.', 'Dabei werden die Hände schmutzig.', 'Schmutzige Hände sind nicht gut.',
      'Darum waschen wir oft die Hände.', 'Wir waschen sie vor dem Essen und nach der Pause.', 'Wir nehmen warmes Wasser.', 'Wir waschen die Hände lange und gut.',
      'Beim Kochen waschen wir die Hände zuerst.', 'Manche Kinder waschen die Hände nicht gern.', 'Aber Hände waschen ist wichtig.',
      'Auch Mama, Papa und die Lehrerin waschen oft die Hände.', 'Jetzt sind die Hände wieder sauber.'],
      [A(GLOBAL, ['Warum und wann wir die Hände waschen.', 'Wie man malt.', 'Was Kinder essen.'], 0, [2, 3, 4], 'global'), B('Was nehmen wir zum Waschen?', ['wasser', 'milch', 'saft'], 'wasser', [5]),
        RF('Schmutzige Hände sind gut.', false, [2]), A('Was machst du, wenn deine Hände schmutzig sind?', ['Ich wasche die Hände.', 'Ich schlafe.', 'Ich ziehe eine Jacke an.'], 0, [0, 1, 3], 'schluss')]),
    T('besuch', 6, 'erz', 'Bei Oma und Opa', ['Heute geht die ganze Familie zu Oma.', 'Mama, Papa, Elif und das Baby gehen zusammen.', 'Oma wohnt nicht weit weg.', 'Oma freut sich sehr.',
      'Sie hat eine Suppe gekocht.', 'Elif hilft Oma am Tisch.', 'Opa liest dem Baby ein Buch vor.', 'Das Baby lacht und lacht.', 'Nach dem Essen spielen Elif und Opa zusammen.',
      'Oma gibt Elif einen Apfel.', 'Elif isst ihn gleich.', 'Am Abend sind alle müde.', 'Elif sagt: „Tschüss, Oma! Tschüss, Opa!“', 'Zu Hause schläft das Baby sofort.'],
      [A(GLOBAL, ['Die Familie ist bei Oma und Opa.', 'Elif geht in die Schule.', 'Oma hat Geburtstag.'], 0, [0, 3], 'global'), B('Was hat Oma gekocht?', ['suppe', 'brot', 'ei'], 'suppe', [4]),
        B('Wer liest dem Baby ein Buch vor?', ['opa', 'oma', 'mama'], 'opa', [6]), A('Warum schläft das Baby zu Hause sofort?', ['Es ist sehr müde.', 'Es ist traurig.', 'Es ist kalt.'], 0, [11, 13], 'schluss'),
        R('Was passiert zuerst? Ordne.', ['Die Familie geht zu Oma.', 'Elif und Opa spielen.', 'Elif sagt tschüss.'], [0, 8, 12])]),
    T('schultag', 6, 'sach', 'Ein Tag in der Schule', ['Am Morgen gehen die Kinder in die Schule.', 'In der Klasse sagt die Lehrerin: „Guten Morgen!“', 'Zuerst lesen die Kinder ein Buch.', 'Dann schreiben sie in ihr Heft.',
      'Danach ist Pause.', 'In der Pause essen sie ihr Brot.', 'Dann spielen sie auf dem Schulhof.', 'Nach der Pause malen die Kinder.', 'Sie malen mit vielen Stiften.',
      'Die Lehrerin hilft, wenn ein Kind etwas nicht weiß.', 'Manche Kinder singen dann noch zusammen.', 'Mittags ist die Schule aus.', 'Die Kinder gehen nach Hause.', 'Viele Kinder sind dann müde und froh.'],
      [A(GLOBAL, ['Was die Kinder in der Schule machen.', 'Wie man eine Suppe kocht.', 'Was Oma macht.'], 0, [0, 2, 3, 4], 'global'),
        R('Was passiert zuerst? Ordne.', ['Die Kinder lesen.', 'Die Kinder schreiben.', 'Es ist Pause.', 'Die Kinder malen.'], [2, 3, 4, 7]), B('Was essen die Kinder in der Pause?', ['brot', 'suppe', 'ei'], 'brot', [5]),
        RF('Am Abend sind die Kinder noch in der Schule.', false, [11, 12], 'schluss'), B('Was ist ein Heft?', ['heft', 'buch', 'tafel'], 'heft', [3], 'wort')]),
    T('mira', 6, 'erz', 'Mira tanzt', ['Mira tanzt sehr gern.', 'Jeden Morgen tanzt sie in ihrem Zimmer.', 'Ihr kleiner Bruder lacht dann.', 'In der Schule tanzen auch andere Kinder.',
      'Mira will auch mit den Kindern tanzen.', 'Aber sie ist noch neu in der Klasse.', 'Sara sieht Mira und sagt: „Komm, wir tanzen zusammen!“', 'Mira tanzt mit Sara und den anderen Kindern.',
      'Alle singen und tanzen.', 'Mira ist sehr froh.', 'Zu Hause tanzt sie für Mama und Papa.', 'Ihr Bruder tanzt auch mit.', 'Mama sagt: „Du tanzt toll!“', 'Am Abend ist Mira müde.'],
      [A(GLOBAL, ['Mira tanzt gern und findet in der Schule Freunde.', 'Mira kocht eine Suppe.', 'Mira sucht ihre Mütze.'], 0, [0, 6, 7], 'global'), B('Wo tanzt Mira jeden Morgen?', ['zimmer', 'schule', 'schulhof'], 'zimmer', [1]),
        A('Wer sagt: „Komm, wir tanzen zusammen!“?', ['Sara', 'Mama', 'die Lehrerin'], 0, [6]),
        A('Warum tanzt Mira zuerst nicht mit den anderen Kindern?', ['Sie ist noch neu in der Klasse.', 'Sie ist müde.', 'Sie hat keine Schuhe.'], 0, [5], 'schluss')]),
    T('ranzen2', 6, 'sach', 'Was ist im Schulranzen?', ['Jedes Kind hat einen Schulranzen.', 'Im Schulranzen sind Bücher und Hefte.', 'Im Federmäppchen sind Stifte und eine Schere.',
      'Auch ein Brot und etwas zu trinken sind im Schulranzen.', 'Der Schulranzen darf nicht zu voll sein.', 'Am Abend fragen wir: Was brauchen wir morgen?',
      'Das Buch und das Heft kommen in den Schulranzen.', 'Am Morgen nehmen wir den Schulranzen und gehen los.', 'In der Schule legen wir die Bücher auf den Tisch.',
      'Die Schere bleibt im Federmäppchen.', 'So haben wir alles dabei.'],
      [A(GLOBAL, ['Was in den Schulranzen kommt.', 'Wie man malt.', 'Was Kinder essen.'], 0, [1, 2, 3], 'global'), B('Was ist im Federmäppchen?', ['schere', 'buch', 'brot'], 'schere', [2]),
        RF('Der Schulranzen darf sehr voll sein.', false, [4]), B('Was zum Essen ist im Schulranzen?', ['brot', 'apfel', 'suppe'], 'brot', [3]), A('Warum fragen wir am Abend: Was brauchen wir morgen?', ['So kommt nur in den Schulranzen, was wir brauchen.', 'Weil wir müde sind.', 'Weil wir Brot essen wollen.'], 0, [4, 5], 'schluss'),
        B('Was ist ein Federmäppchen?', ['federmaeppchen', 'schulranzen', 'regal'], 'federmaeppchen', [2], 'wort')]),
    T('schlafen', 6, 'erz', 'Ben kann nicht schlafen', ['Es ist Abend.', 'Ben ist in seinem Zimmer.', 'Er soll schlafen, aber er ist nicht müde.', 'Er denkt an morgen.', 'Morgen hat er Geburtstag!',
      'Ben steht noch einmal auf.', 'Er geht zu Mama und Papa.', 'Ben trinkt noch etwas Wasser.', 'Papa liest ihm ein Buch vor.', 'Mama singt leise.', 'Dann ist Ben endlich müde.',
      'Er geht wieder in sein Zimmer und schläft.', 'Am Morgen steht Ben froh auf.', 'Heute ist sein Geburtstag!', 'Die ganze Familie singt für Ben.', 'Ben ist sehr froh.'],
      [A(GLOBAL, ['Ben kann vor seinem Geburtstag nicht schlafen.', 'Ben sucht seine Mütze.', 'Ben geht in die Schule.'], 0, [2, 3, 4], 'global'), B('Was trinkt Ben?', ['wasser', 'milch', 'saft'], 'wasser', [7]),
        A('Wer liest Ben ein Buch vor?', ['Papa', 'Mama', 'Opa'], 0, [8]), A('Warum ist Ben nicht müde?', ['Er freut sich auf seinen Geburtstag.', 'Er hat zu viel Saft getrunken.', 'Er hat im Zimmer gespielt.'], 0, [3, 4], 'schluss'),
        R('Was passiert zuerst? Ordne.', ['Ben steht noch einmal auf.', 'Papa liest ein Buch vor.', 'Ben schläft.'], [5, 8, 11])]),
    T('lehrerin', 6, 'sach', 'Die Lehrerin', ['Eine Lehrerin ist jeden Morgen in der Schule.', 'Die Kinder sagen: „Guten Morgen!“', 'Sie sagt auch: „Guten Morgen!“', 'Sie hilft den Kindern beim Lernen.',
      'Sie zeigt, wie man liest und schreibt.', 'Sie schreibt an die Tafel.', 'Sie liest den Kindern vor.', 'Sie hört gut zu, wenn ein Kind etwas fragt.', 'Wenn Kinder streiten, hilft sie.',
      'Eine Lehrerin muss viel wissen.', 'Nach der Schule ist ihre Arbeit noch nicht fertig.', 'Sie liest die Hefte der Kinder.', 'Viele Lehrerinnen sind gern in der Schule.', 'Das ist schön.'],
      [A(GLOBAL, ['Was eine Lehrerin macht.', 'Wie Kinder spielen.', 'Was im Schulranzen ist.'], 0, [3, 4, 5], 'global'), B('Wo schreibt die Lehrerin?', ['tafel', 'heft', 'tisch'], 'tafel', [5]),
        RF('Nach der Schule ist die Arbeit der Lehrerin fertig.', false, [10]), A('Warum muss eine Lehrerin viel wissen?', ['Sie soll den Kindern viel zeigen.', 'Sie kocht.', 'Sie schläft viel.'], 0, [4, 9], 'schluss'),
        B('Was ist eine Tafel?', ['tafel', 'tisch', 'heft'], 'tafel', [5], 'wort')])
  ];

  /** „Wo steht das?“: Fragen mit genau einer Antwortstelle (lokal oder Wort), Indizes in t.fragen. */
  const hatWort = (satz, id) => new RegExp('(^|[^\\wäöüß])(' + formenVon(id).join('|') + ')(?![\\wäöüß])', 'i').test(satz);
  /** „Wo steht das?“: Bildfragen (lokal; Wortbedeutung hat keinen Antwortsatz), deren Antwortwort in genau einem Satz steht – der Stelle; so ist nur ein Satz richtig. Indizes in t.fragen. */
  const wostehtFragen = t => t.fragen.map((f, i) => [f, i]).filter(([f]) => f.art === 'bild' && f.stelle.length === 1 && f.ebene === 'lokal' &&
    hatWort(t.saetze[f.stelle[0]], f.richtig) && t.saetze.filter(x => hatWort(x, f.richtig)).length === 1).map(([, i]) => i);

  /* ---------- Satz – Bild (Menge, Ding, Ort) ---------- */
  const ZAEHLDINGE = ['apfel', 'stift', 'buch', 'heft', 'muetze'];
  const ORTE = ['tisch', 'stuhl'], LAGEN = ['auf', 'unter', 'neben'];
  const ZAHL = ['', 'ein', 'zwei', 'drei', 'vier'];
  const gross1 = s => s.charAt(0).toUpperCase() + s.slice(1);
  const menge = (id, n) => (n === 1 ? (W(id).genus === 'f' ? 'eine' : 'ein') : ZAHL[n]) + ' ' + (n === 1 ? W(id).wort : W(id).plural);
  const andere = (liste, x, rng) => rng.pick(liste.filter(y => y !== x));
  /** Aufgabe: { satz, bilder: [{dinge: [{id, n}], ort?, lage?}] (gemischt), richtig } – genau ein Bild passt. */
  function satzbild(stufe, rng) {
    let satz, soll, falsch;
    const art = stufe === 2 ? 'menge' : rng.pick(['ort', 'ort', 'zwei']);
    if (art === 'menge') {
      const d = rng.pick(ZAEHLDINGE), n = 1 + Math.floor(rng.next() * 4);
      satz = 'Hier ' + (n === 1 ? 'ist ' : 'sind ') + menge(d, n) + '.';
      soll = { dinge: [{ id: d, n }] };
      const n2 = n === 1 ? 2 + Math.floor(rng.next() * 3) : andere([1, 2, 3, 4], n, rng);
      falsch = [{ dinge: [{ id: d, n: n2 }] }, { dinge: [{ id: andere(ZAEHLDINGE, d, rng), n }] }];
    } else if (art === 'ort') {
      const d = rng.pick(ZAEHLDINGE), o = rng.pick(ORTE), l = rng.pick(LAGEN), e = W(d);
      satz = gross1(LA.grammatik.artikel(e.genus, 'nom', 'best')) + ' ' + e.wort + ' liegt ' + l + ' ' + LA.grammatik.artikel(W(o).genus, 'dat', 'best') + ' ' + W(o).wort + '.';
      soll = { dinge: [{ id: d, n: 1 }], ort: o, lage: l };
      falsch = [{ dinge: [{ id: d, n: 1 }], ort: o, lage: andere(LAGEN, l, rng) }, { dinge: [{ id: andere(ZAEHLDINGE, d, rng), n: 1 }], ort: o, lage: l }];
    } else {
      const [a, b] = rng.shuffle(ZAEHLDINGE.slice()).slice(0, 2), na = 2 + Math.floor(rng.next() * 2), nb = 1;
      satz = 'Hier sind ' + menge(a, na) + ' und ' + menge(b, nb) + '.';
      soll = { dinge: [{ id: a, n: na }, { id: b, n: nb }] };
      falsch = [{ dinge: [{ id: a, n: nb }, { id: b, n: na }] }, { dinge: [{ id: a, n: na }, { id: andere(ZAEHLDINGE.filter(x => x !== a), b, rng), n: nb }] }];
    }
    const bilder = rng.shuffle([soll].concat(falsch));
    return { satz, art, bilder, richtig: bilder.indexOf(soll) };
  }
  /** Unabhängige Prüfung: passt ein Bild zum Satz? (liest den Satz selbst) */
  function passt(satz, bild) {
    const ix = index(), id = w => ix[w.toLowerCase()];
    const zahl = w => ({ ein: 1, eine: 1, zwei: 2, drei: 3, vier: 4 })[w];
    let m = satz.match(/^Hier (?:ist|sind) (\S+) (\S+?)(?: und (\S+) (\S+?))?\.$/);
    if (m) {
      const soll = [{ id: id(m[2]), n: zahl(m[1]) }].concat(m[3] ? [{ id: id(m[4]), n: zahl(m[3]) }] : []);
      return !bild.ort && bild.dinge.length === soll.length && soll.every((s, i) => bild.dinge[i].id === s.id && bild.dinge[i].n === s.n);
    }
    m = satz.match(/^(?:Der|Die|Das) (\S+) liegt (auf|unter|neben) dem (\S+?)\.$/);
    if (m) return bild.dinge.length === 1 && bild.dinge[0].id === id(m[1]) && bild.dinge[0].n === 1 && bild.lage === m[2] && bild.ort === id(m[3]);
    return false;
  }

  /* ---------- Lies und mach (Szene wie K2) ---------- */
  const SZENE = { orte: [{ id: 'tisch', x: 4, y: 52, w: 44, h: 40 }, { id: 'stuhl', x: 52, y: 58, w: 20, h: 36 }, { id: 'regal', x: 76, y: 6, w: 22, h: 60 },
    { id: 'schulranzen', x: 52, y: 6, w: 20, h: 34 }, { id: 'federmaeppchen', x: 4, y: 10, w: 26, h: 24 }], dinge: ['stift', 'heft', 'buch', 'schere', 'apfel'] };
  const LEG = [{ praep: 'auf', orte: ['tisch', 'stuhl'], dinge: ['stift', 'heft', 'buch', 'schere', 'apfel'] }, { praep: 'in', orte: ['federmaeppchen'], dinge: ['stift', 'schere'] },
    { praep: 'in', orte: ['schulranzen'], dinge: ['heft', 'buch', 'apfel', 'stift'] }, { praep: 'in', orte: ['regal'], dinge: ['buch', 'heft'] }];
  function liesmach(rng) {
    const v = rng.pick(LEG), ding = rng.pick(v.dinge), ort = rng.pick(v.orte), G = LA.grammatik;
    let ortNp = G.artikel(W(ort).genus, 'akk', 'best') + ' ' + W(ort).wort;
    if (v.praep === 'in' && ortNp.startsWith('das ')) ortNp = 'ins ' + ortNp.slice(4); else ortNp = v.praep + ' ' + ortNp;
    const satz = 'Leg ' + G.artikel(W(ding).genus, 'akk', 'best') + ' ' + W(ding).wort + ' ' + ortNp + '.';
    const dinge = rng.shuffle([ding].concat(rng.shuffle(SZENE.dinge.filter(x => x !== ding)).slice(0, 3)));
    return { satz, ding, ort, dinge };
  }

  /* ---------- Bildergeschichten (Bild = Wort-ID) ---------- */
  const S = (satz, bild) => ({ satz, bild });
  const geschichten = [                                   // DaZ Final: Anfang „Zuerst“, Ende „Am Ende“, Mitte über Ursache und Folge verknüpft
    { id: 'morgen', titel: 'Am Morgen', schritte: [S('Zuerst steht Ali auf.', 'aufstehen'), S('Ali wäscht sich.', 'waschen'), S('Nach dem Waschen isst Ali ein Brot.', 'essen'), S('Am Ende geht Ali in die Schule.', 'schule')] },
    { id: 'suppe', titel: 'Papa kocht', schritte: [S('Zuerst kocht Papa eine Suppe.', 'kochen'), S('Die Suppe ist fertig.', 'suppe'), S('Alle essen die Suppe.', 'essen'), S('Am Ende sind alle froh.', 'froh')] },
    { id: 'pause', titel: 'Die Pause', schritte: [S('Zuerst klingelt es zur Pause.', 'pause'), S('Lea isst schnell ihren Apfel.', 'apfel'), S('Nach dem Essen spielt Lea mit Sara.', 'spielen'), S('Am Ende geht Lea in die Klasse.', 'klasse')] },
    { id: 'stift', titel: 'Der Stift', schritte: [S('Zuerst sucht Jonas seinen Stift.', 'suchen'), S('Jonas findet den Stift unter dem Tisch.', 'finden'), S('Jetzt schreibt Jonas mit dem Stift.', 'schreiben'), S('Am Ende ist sein Heft voll.', 'heft')] },
    { id: 'kalt', titel: 'Es ist kalt', schritte: [S('Zuerst sieht Ben: Es ist kalt.', 'kalt'), S('Ben zieht eine Jacke und eine Mütze an.', 'anziehen'), S('Jetzt ist ihm warm.', 'warm'), S('Am Ende läuft Ben nach draußen.', 'laufen')] },
    { id: 'abend', titel: 'Am Abend', schritte: [S('Mira liest ein Buch.', 'lesen'), S('Vom Lesen wird Mira müde.', 'muede'), S('Am Ende schläft Mira.', 'schlafen')] },
    { id: 'geburtstag', titel: 'Omas Geburtstag', schritte: [S('Zuerst ruft Mama: Oma hat Geburtstag!', 'geburtstag'), S('Alle singen für Oma.', 'singen'), S('Nach dem Singen tanzen alle.', 'tanzen'), S('Am Ende lacht Oma.', 'lachen')] },
    { id: 'malen', titel: 'Elif malt', schritte: [S('Zuerst nimmt Elif einen Stift.', 'stift'), S('Elif malt einen Apfel.', 'malen'), S('Elif zeigt Mama den Apfel.', 'mama'), S('Am Ende lacht Mama.', 'lachen')] },
    { id: 'haende', titel: 'Hände waschen', schritte: [S('Noah hat schmutzige Hände.', 'hand'), S('Noah wäscht die Hände.', 'waschen'), S('Am Ende isst Noah sein Brot.', 'essen')] },
    { id: 'freund', titel: 'Eine Freundin', schritte: [S('Zuerst ist Lea traurig.', 'traurig'), S('Sara kommt zu Lea.', 'freundin'), S('Sie spielen zusammen.', 'spielen'), S('Am Ende ist Lea wieder froh.', 'froh')] },
    { id: 'baby', titel: 'Das Baby', schritte: [S('Das Baby weint.', 'baby'), S('Papa gibt ihm Milch.', 'milch'), S('Am Ende schläft das Baby.', 'schlafen')] }
  ];

  /* ---------- Lesetheater (zwei Rollen, abwechselnd) ---------- */
  const theater = [
    { id: 'pause', titel: 'In der Pause', rollen: ['Lea', 'Ali'], zeilen: [[0, 'Hallo Ali! Was isst du?'], [1, 'Ich esse einen Apfel. Und du?'], [0, 'Ich habe ein Brot mit Käse.'],
      [1, 'Lecker! Spielst du mit mir?'], [0, 'Ja, gern! Was spielen wir?'], [1, 'Komm, wir laufen zusammen!']] },
    { id: 'stift', titel: 'Wo ist mein Stift?', rollen: ['Jonas', 'Mira'], zeilen: [[0, 'Mira, ich finde meinen Stift nicht.'], [1, 'Ist er im Federmäppchen?'], [0, 'Nein, da ist er nicht.'],
      [1, 'Ist er im Schulranzen?'], [0, 'Nein, da ist er auch nicht.'], [1, 'Schau, er ist unter dem Tisch!'], [0, 'Danke, Mira!']] },
    { id: 'jacke', titel: 'Zieh eine Jacke an!', rollen: ['Mama', 'Ben'], zeilen: [[0, 'Ben, es ist kalt. Zieh eine Jacke an!'], [1, 'Aber ich will keine Jacke.'], [0, 'Draußen ist es sehr kalt.'],
      [1, 'Na gut. Und eine Mütze?'], [0, 'Ja, und auch einen Schal.'], [1, 'Jetzt ist mir warm!']] },
    { id: 'neu', titel: 'Das neue Kind', rollen: ['Sara', 'Milan'], zeilen: [[0, 'Hallo! Bist du neu hier?'], [1, 'Ja, ich heiße Milan.'], [0, 'Ich heiße Sara. Magst du malen?'],
      [1, 'Ja, ich male sehr gern.'], [0, 'Komm, wir malen zusammen.'], [1, 'Danke, Sara. Du bist nett.']] },
    { id: 'kochen', titel: 'Opa kocht', rollen: ['Opa', 'Elif'], zeilen: [[0, 'Elif, hilfst du mir beim Kochen?'], [1, 'Ja, gern! Was kochen wir?'], [0, 'Wir kochen eine Suppe.'],
      [1, 'Ich bringe Wasser.'], [0, 'Danke! Jetzt ist die Suppe fertig.'], [1, 'Mmh, die Suppe ist lecker!']] },
    { id: 'geburtstag', titel: 'Geburtstag', rollen: ['Lea', 'Noah'], zeilen: [[0, 'Noah, heute hast du Geburtstag!'], [1, 'Ja! Ich bin so froh.'], [0, 'Wir singen für dich.'],
      [1, 'Danke! Das ist schön.'], [0, 'Hier ist ein Buch für dich.'], [1, 'Toll! Ich lese es gleich.']] }
  ];

  /** Fehlercode einer falschen Antwort nach Ebene der Frage (Anhang 1). */
  const LV = { lokal: 'LV_LOKAL', global: 'LV_GLOBAL', schluss: 'LV_SCHLUSS', reihe: 'LV_REIHE', wort: 'LV_WORT' };

  LA.w8 = { texte: { N1, N2 }, hatWort, geschichten, theater, SZENE, satzbild, passt, liesmach, wostehtFragen, fremdeWoerter, neuFuer, formenVon, tokens, GWS, LV, ZAEHLDINGE };
})(typeof window !== 'undefined' ? window : globalThis);
