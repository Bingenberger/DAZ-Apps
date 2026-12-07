/* DaZ: neu – Daten der Adjektiv-Werkstatt W7 (DAZ-LERNAPPS.md B3 W7): LA.w7
   Farben, Gegensatz-Paare (nur Paare mit Bild für beide Wörter), Steigerung (feste Superlativ-Tabelle), Merkmale der Rätsel-Nomen
   (nur, was im BildWort-Bild sichtbar oder allgemein wahr ist), Nomen zum Malen und für Endungen, Prüfungen. */
(function (g) {
  'use strict';
  const LA = g.LA = g.LA || {};
  const W = id => (LA.data && LA.data.woerter && LA.data.woerter[id]) || {};

  const FARBEN = ['rot', 'blau', 'gelb', 'gruen', 'schwarz', 'weiss', 'braun', 'lila', 'rosa', 'grau'];
  const FARBEN_N1 = FARBEN.slice(0, 6);
  const FARBE_HEX = { rot: '#e53935', blau: '#1e73d8', gelb: '#fdd835', gruen: '#43a047', schwarz: '#2b2b2b', weiss: '#ffffff', braun: '#8d5524', lila: '#8e44ad', rosa: '#f48fb1', grau: '#9e9e9e' };
  /** lila, rosa: umgangssprachlich undekliniert – nicht in Endungs-Aufgaben. */
  const END_FARBEN = FARBEN.filter(f => f !== 'lila' && f !== 'rosa');

  const PAARE = [['gross', 'klein'], ['lang', 'kurz'], ['alt', 'neu'], ['warm', 'kalt'], ['froh', 'traurig'], ['dick', 'duenn'], ['schwer', 'leicht'],
    ['schnell', 'langsam'], ['laut', 'leise'], ['satt', 'hungrig'], ['frueh', 'spaet'], ['suess', 'sauer']];
  const gegenteil = id => { const p = PAARE.find(x => x.includes(id)); return p ? p[1 - p.indexOf(id)] : null; };
  /** N1: nur Paare aus Niveau-1-Wörtern. */
  const paare = lp => PAARE.filter(([a, b]) => lp !== 'F' || (W(a).niveau === 1 && W(b).niveau === 1));

  /* Superlativ als Tabelle (keine Regel: groß – am größten, neu – am neuesten). */
  const SUPERLATIV = { gross: 'größten', klein: 'kleinsten', lang: 'längsten', kurz: 'kürzesten', alt: 'ältesten', neu: 'neuesten', warm: 'wärmsten', kalt: 'kältesten',
    dick: 'dicksten', duenn: 'dünnsten', schwer: 'schwersten', leicht: 'leichtesten', schnell: 'schnellsten', langsam: 'langsamsten', laut: 'lautesten', leise: 'leisesten',
    suess: 'süßesten', sauer: 'sauersten', frueh: 'frühesten', spaet: 'spätesten', traurig: 'traurigsten', hungrig: 'hungrigsten' };
  const STEIGBAR = Object.keys(SUPERLATIV);
  /** Zulässige Nebenformen – nie als Fehlform anbieten. */
  const NEBENFORM = { neu: 'neusten', frueh: 'frühsten' };
  /** [Grundform, Komparativ, „am …sten“] */
  const steigerung = id => [W(id).wort, W(id).komparativ, 'am ' + SUPERLATIV[id]];
  const OHNE_UML = { ä: 'a', ö: 'o', ü: 'u' };
  const ohneUmlaut = s => s.replace(/[äöü]/g, c => OHNE_UML[c]);
  /** Zwei typische Fehlformen: st 1 Komparativ („großer“ ohne Umlaut / „mehr groß“), st 2 Superlativ („am größer“, „am größesten“ / „am großten“). */
  function steigFehler(id, st) {
    const [pos, komp, sup] = steigerung(id), out = [];
    const add = f => { if (f && f !== [pos, komp, sup][st] && !out.includes(f)) out.push(f); };
    if (st === 1) { add(ohneUmlaut(komp)); add(komp + 'er'); add('mehr ' + pos); }
    else {
      add('am ' + komp);
      const s = SUPERLATIV[id], kipp = /esten$/.test(s) ? s.replace(/esten$/, 'sten') : s.replace(/sten$/, 'esten');
      if (kipp !== NEBENFORM[id]) add('am ' + kipp);
      add('am ' + ohneUmlaut(s));
      add('am ' + komp + 'sten');
    }
    return out.slice(0, 2);
  }

  /* Merkmale der Rätsel-Nomen: Farbe aus dem Bild, dazu, was allgemein stimmt (Apfel süß, Elefant schwer). */
  const MERKMALE = {
    apfel: ['rot', 'rund', 'suess'], banane: ['gelb', 'lang', 'suess'], sonne: ['gelb', 'rund', 'warm'], ball: ['rund', 'rot', 'blau'], schnee: ['kalt'],
    eis: ['kalt'], elefant: ['grau', 'gross', 'schwer'], maus: ['grau', 'klein', 'leicht'], tomate: ['rot', 'rund'], gurke: ['gruen', 'lang'],
    zitrone: ['gelb', 'sauer'], erdbeere: ['rot', 'suess'], kaese: ['gelb'], moehre: ['lang'], schwein: ['rosa'], schaf: ['weiss'], kuh: ['schwarz', 'weiss'],
    feuerwehr: ['rot', 'laut', 'schnell'], fisch: ['blau']
  };
  /** Relative Wörter: stimmen für viele Bilder (eine Maus ist klein – ein Apfel auch) – nie im Rätsel. */
  const RELATIV = ['gross', 'klein', 'schwer', 'leicht', 'schnell', 'laut'];
  /** Was im BildWort-Bild auch zu sehen ist (Blätter, Kopf, Räder) oder das Bild anders zeigt (Schnee: blaue Wolke) – nie als falsche Wahl. */
  const NICHT_ABLENKEN = { schnee: ['blau', 'weiss', 'grau'], eis: ['blau', 'weiss'], tomate: ['gruen'], apfel: ['gruen'], erdbeere: ['gruen', 'gelb'], moehre: ['gruen', 'orange'],
    schaf: ['grau', 'schwarz'], maus: ['rosa'], kuh: ['rosa'], feuerwehr: ['schwarz', 'grau', 'weiss', 'blau'], banane: ['braun'] };
  const raetselMerkmale = (n, lp) => MERKMALE[n].filter(m => !RELATIV.includes(m) && (lp !== 'F' || W(m).niveau === 1));
  const raetselNomen = lp => Object.keys(MERKMALE).filter(n => raetselMerkmale(n, lp).length >= 2 && (lp !== 'F' || W(n).niveau === 1));
  /** Rätsel: Nomen und zwei seiner Merkmale (keine relativen Wörter; N1 nur Niveau-1-Merkmale). */
  function raetsel(rng, lp, nomen) {
    const n = nomen || rng.pick(raetselNomen(lp));
    return { nomen: n, merkmale: rng.shuffle(raetselMerkmale(n, lp)).slice(0, 2) };
  }
  /** Trifft das Merkmal auf das Bild zu oder ist es darin zu sehen? */
  const sichtbar = (n, m) => MERKMALE[n].includes(m) || (NICHT_ABLENKEN[n] || []).includes(m);
  /** Ablenker-Nomen, auf die nicht alle Merkmale zutreffen – auch nicht im Bild. */
  const ablenkerNomen = (nomen, merkmale, k, rng, lp) => rng.shuffle(Object.keys(MERKMALE).filter(n => n !== nomen && (lp !== 'F' || W(n).niveau === 1) && !merkmale.every(m => sichtbar(n, m)))).slice(0, k);

  /* Malen und Endungen: Dinge ohne feste Farbe. */
  const MAL_NOMEN = ['ball', 'stift', 'becher', 'pullover', 'tasse', 'jacke', 'muetze', 'auto', 'heft', 'buch', 'kleid'];
  const ENDUNGEN = ['e', 'en', 'er', 'es', 'em'];
  const artikel = (genus, kasus, art) => LA.grammatik.artikel(genus, kasus, art);
  const adjNp = (nomen, adj, kasus, art) => artikel(W(nomen).genus, kasus, art) + ' ' + W(adj).wort + LA.grammatik.adjEndung(W(nomen).genus, kasus, art) + ' ' + W(nomen).wort;
  /** Endung prüfen: richtig = adjEndung; passt die Endung zu einem anderen Genus oder Artikel (Nominativ/Akkusativ Einzahl, der/ein) → ADJ_ART_KONGR, sonst ADJ_ENDUNG. */
  function pruefeEndung(x, nomen, kasus, art) {
    const ge = W(nomen).genus, richtig = LA.grammatik.adjEndung(ge, kasus, art);
    if (x === richtig) return { ok: true };
    const andere = [];
    for (const a of ['best', 'unbest']) for (const g2 of ['m', 'f', 'n']) if (a !== art || g2 !== ge) andere.push(LA.grammatik.adjEndung(g2, kasus, a));
    return { ok: false, errorCode: andere.includes(x) ? 'ADJ_ART_KONGR' : 'ADJ_ENDUNG' };
  }

  LA.w7 = { FARBEN, FARBEN_N1, FARBE_HEX, END_FARBEN, PAARE, gegenteil, paare, SUPERLATIV, STEIGBAR, steigerung, steigFehler, MERKMALE, RELATIV, NICHT_ABLENKEN, raetselMerkmale, sichtbar, raetselNomen, raetsel, ablenkerNomen,
    MAL_NOMEN, ENDUNGEN, adjNp, pruefeEndung };
})(typeof window !== 'undefined' ? window : globalThis);
