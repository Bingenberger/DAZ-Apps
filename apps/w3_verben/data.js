/* DaZ: neu – Verbdaten und Prüfung der Verben-Werkstatt W3 (DAZ-LERNAPPS.md B3 W3).
   Personen 0–5 = ich, du, er/sie/es, wir, ihr, sie (wie praesens in daten/woerter.json). Endungs-Bausteine -e, -st, -t, -en.
   zerlege(verb, p) → { stamm, endung, infStamm, vokal } nur, wenn die Form genau „Stamm + Baustein“ ist (kein e-Einschub, kein s-Laut);
   partizipTeile(verb) → { vor, stamm, endung } mit Partizip = vor + „ge“ + stamm + endung.
   Satzvorräte: LUECKE (Verb + Rest; Subjekte aus SUBJ), KLAMMER (Stufe 5 trennbar, Stufe 6 Modalverb). */
(function (g) {
  'use strict';
  const LA = g.LA = g.LA || {};
  const ENDUNG = ['e', 'st', 't', 'en', 't', 'en'];
  /** Personen-Kärtchen: id, Person 0–5, Wort, Bild (Strichmännchen in app.js). */
  const PERSONEN = [
    { id: 'ich', p: 0, text: 'ich' }, { id: 'du', p: 1, text: 'du' }, { id: 'er', p: 2, text: 'er' }, { id: 'sie1', p: 2, text: 'sie' }, { id: 'es', p: 2, text: 'es' },
    { id: 'wir', p: 3, text: 'wir' }, { id: 'ihr', p: 4, text: 'ihr' }, { id: 'sie', p: 5, text: 'sie' }
  ];
  /** Subjekte im Lückensatz und im Perfekt. */
  const SUBJ = [
    { text: 'ich', p: 0 }, { text: 'du', p: 1 }, { text: 'Ali', p: 2 }, { text: 'Lea', p: 2 }, { text: 'wir', p: 3 }, { text: 'ihr', p: 4 }, { text: 'die Kinder', p: 5 }
  ];
  const infinitiv = e => (e.trennbar ? e.wort.slice(e.trennbar.length) : e.wort);
  const infStamm = e => { const i = infinitiv(e); return i.endsWith('en') ? i.slice(0, -2) : null; };
  /** Vokalwechsel: ein Vokal des Infinitivstamms wird zu ä, äu, ö, i oder ie (fahr → fähr, geb → gib, seh → sieh). */
  function vokalwechsel(a, b) {
    const ersetze = (von, zu) => { const i = a.indexOf(von); return i < 0 ? null : a.slice(0, i) + zu + a.slice(i + von.length); };
    return [['au', 'äu'], ['a', 'ä'], ['o', 'ö'], ['e', 'ie'], ['e', 'i']].some(([v, z]) => ersetze(v, z) === b);
  }
  function zerlege(e, p) {
    const form = e.praesens[p], end = ENDUNG[p], is = infStamm(e);
    if (!is || !form.endsWith(end)) return null;
    const stamm = form.slice(0, -end.length);
    if (stamm === is) return { stamm, endung: end, infStamm: is, vokal: false };
    return vokalwechsel(is, stamm) ? { stamm, endung: end, infStamm: is, vokal: true } : null;
  }
  /** Vokalwechsel bei du/er (fahren – fährt, lesen – liest). */
  const UNREGELMAESSIG = ['haben', 'sein'];      // DaZ Final: hast/hat ist kein Vokalwechsel
  const hatVokalwechsel = e => { const is = infStamm(e); return !!is && !UNREGELMAESSIG.includes(e.wort) && [1, 2].some(p => !e.praesens[p].startsWith(is)) && e.praesens[0].startsWith(is); };
  function partizipTeile(e) {
    const vor = e.trennbar || '', rest = e.partizip.slice(vor.length);
    if (!e.partizip.startsWith(vor) || !rest.startsWith('ge')) return null;
    const endung = rest.endsWith('en') ? 'en' : rest.endsWith('t') ? 't' : null;
    if (!endung) return null;
    const stamm = rest.slice(2, -endung.length);
    return stamm ? { vor, stamm, endung } : null;
  }
  const OHNE_PERFEKT = ['koennen', 'wollen', 'muessen', 'sein', 'haben'];
  const verben = () => Object.keys((LA.data && LA.data.woerter) || {}).filter(id => LA.data.woerter[id].wortart === 'verb');
  /** Verben fürs Perfekt: mit Bild, Partizip aus ge- + Stamm + -t/-en, ohne Modalverben und sein/haben. */
  const perfektVerben = () => verben().filter(id => LA.data.woerter[id].bild && !OHNE_PERFEKT.includes(id) && !NUR_FORSCHER.includes(id) && partizipTeile(LA.data.woerter[id]));

  const LUECKE = [
    ['spielen', 'im Hof'], ['kochen', 'eine Suppe'], ['kaufen', 'Brot'], ['machen', 'die Hausaufgabe'], ['suchen', 'den Stift'], ['holen', 'die Jacke'],
    ['lernen', 'Deutsch'], ['malen', 'ein Bild'], ['trinken', 'Milch'], ['schwimmen', 'heute'], ['lachen', 'jetzt'], ['singen', 'heute'],
    ['tanzen', 'in der Pause'], ['schreiben', 'einen Satz'], ['fragen', 'die Lehrerin'], ['zeigen', 'das Bild'], ['hoeren', 'Musik'], ['gehen', 'in die Schule'],
    ['finden', 'die Tasche'], ['oeffnen', 'das Fenster'], ['kommen', 'heute'],
    ['fahren', 'heute'], ['laufen', 'auf dem Schulhof'], ['schlafen', 'im Zimmer'], ['waschen', 'die Hände'], ['lesen', 'ein Buch'], ['essen', 'einen Apfel'],
    ['sehen', 'die Tafel'], ['nehmen', 'den Stift'], ['helfen', 'Mama'], ['tragen', 'die Tasche'], ['sprechen', 'Deutsch'],
    ['sein', 'müde'], ['haben', 'Hunger']
  ].map(([verb, rest]) => ({ verb, rest }));

  /** „Lea:subj|steht:verb|jetzt:zeit|auf:verb2“ → Karten */
  const K = s => s.split('|').map(x => { const i = x.lastIndexOf(':'); return { text: x.slice(0, i), rolle: x.slice(i + 1) }; });
  const S = (id, stufe, verb, karten, bild) => ({ id, stufe, verb, karten: K(karten), bild: bild || verb });
  const KLAMMER = [
    S('t_zimmer', 5, 'aufraeumen', 'ich:subj|räume:verb|das Zimmer:obj|auf:verb2'),
    S('t_aufstehen', 5, 'aufstehen', 'Lea:subj|steht:verb|jetzt:zeit|auf:verb2'),
    S('t_jacke', 5, 'anziehen', 'Ali:subj|zieht:verb|die Jacke:obj|an:verb2'),
    S('t_schuhe', 5, 'ausziehen', 'du:subj|ziehst:verb|die Schuhe:obj|aus:verb2'),
    S('t_kreuzen', 5, 'ankreuzen', 'wir:subj|kreuzen:verb|das Wort:obj|an:verb2'),
    S('t_kreisen', 5, 'einkreisen', 'Mira:subj|kreist:verb|den Satz:obj|ein:verb2'),
    S('t_text', 5, 'abschreiben', 'ihr:subj|schreibt:verb|den Text:obj|ab:verb2'),
    S('t_malen', 5, 'ausmalen', 'Ben:subj|malt:verb|das Bild:obj|aus:verb2'),
    S('t_buch', 5, 'ausleihen', 'ich:subj|leihe:verb|ein Buch:obj|aus:verb2'),
    S('t_passen', 5, 'aufpassen', 'die Kinder:subj|passen:verb|jetzt:zeit|auf:verb2'),
    S('m_bild', 6, 'wollen', 'ich:subj|will:verb|ein Bild:obj|malen:verb2', 'malen'),
    S('m_laufen', 6, 'koennen', 'du:subj|kannst:verb|schnell:adv|laufen:verb2', 'laufen'),
    S('m_aufgabe', 6, 'muessen', 'Ali:subj|muss:verb|die Hausaufgabe:obj|machen:verb2', 'machen'),
    S('m_schwimmen', 6, 'wollen', 'wir:subj|wollen:verb|heute:zeit|schwimmen:verb2', 'schwimmen'),
    S('m_deutsch', 6, 'koennen', 'Lea:subj|kann:verb|Deutsch:obj|sprechen:verb2', 'sprechen'),
    S('m_aufraeumen', 6, 'muessen', 'ihr:subj|müsst:verb|jetzt:zeit|aufräumen:verb2', 'aufraeumen'),
    S('m_pause', 6, 'wollen', 'die Kinder:subj|wollen:verb|in der Pause:zeit|spielen:verb2', 'spielen'),
    S('m_haende', 6, 'muessen', 'ich:subj|muss:verb|die Hände:obj|waschen:verb2', 'waschen'),
    S('m_apfel', 6, 'wollen', 'Mira:subj|will:verb|einen Apfel:obj|essen:verb2', 'essen'),
    S('m_hof', 6, 'koennen', 'wir:subj|können:verb|im Hof:adv|spielen:verb2', 'spielen')
  ];
  /** DaZ Final: Ergänzung für Verben, die ohne Objekt unvollständig klingen („Sie öffnet.“) – passend zum Bild. */
  const OBJEKT = {
    machen: 'die Hausaufgabe', finden: 'den Stift', nehmen: 'den Apfel', geben: 'Mama den Apfel', oeffnen: 'die Tür', holen: 'das Buch', tragen: 'die Tasche',
    zeigen: 'das Bild', anziehen: 'die Jacke', ausziehen: 'den Pullover', kaufen: 'Brot', suchen: 'den Stift', ankreuzen: 'das Wort', einkreisen: 'den Satz',
    ausleihen: 'ein Buch', abschreiben: 'den Text', ausmalen: 'das Bild', aufraeumen: 'das Zimmer', kochen: 'eine Suppe', waschen: 'die Möhre', lesen: 'ein Buch',
    essen: 'einen Apfel', trinken: 'Milch', schreiben: 'einen Satz', malen: 'ein Bild', fragen: 'die Lehrerin', helfen: 'Mama', hoeren: 'Musik', sehen: 'die Tafel',
    lernen: 'Deutsch', sprechen: 'Deutsch'
  };
  /** Nur im Verb-Forscher (kein passendes Objekt im Wortschatz). */
  const NUR_FORSCHER = ['werfen'];
  const gross1 = s => s.charAt(0).toUpperCase() + s.slice(1);
  const text = (x, order) => gross1((order || x.karten.map((_, i) => i)).map(i => x.karten[i].text).join(' ')) + '.';

  /* ---------- Prüfung ---------- */
  /** Verbform zur Person p: KONJ_INF (Infinitiv statt Personalform), KONJ_VOKAL (Vokalwechsel fehlt), KONJ_PERSON (Form einer anderen Person), sonst Schreibfehler-Code. */
  function pruefeForm(e, p, antwort) {
    const a = String(antwort || '').trim().toLowerCase(), sol = e.praesens[p].toLowerCase();
    if (a === sol) return { ok: true };
    if (a === infinitiv(e).toLowerCase() && p !== 3 && p !== 5) return { ok: false, errorCode: 'KONJ_INF' };
    const is = infStamm(e);
    if (is && (p === 1 || p === 2) && hatVokalwechsel(e) && [is + 'st', is + 't', is + 'est', is + 'et'].includes(a)) return { ok: false, errorCode: 'KONJ_VOKAL' };
    if (e.praesens.some(f => f.toLowerCase() === a)) return { ok: false, errorCode: 'KONJ_PERSON' };
    if (is && ENDUNG.some(x => a === is + x)) return { ok: false, errorCode: 'KONJ_PERSON' };
    const r = LA.schreibcheck ? LA.schreibcheck.pruefe(String(antwort || '').trim(), e.praesens[p]) : { codes: [] };
    return { ok: false, errorCode: (r.codes && r.codes[0]) || 'KONJ_PERSON', stellen: r.stellen };
  }
  /** Satzklammer: zweiter Verbteil direkt vor dem Verb (trennbar) → TRENN_NICHT; nicht am Ende → KLAMMER_FALSCH; sonst Verbstellung. */
  function pruefeKlammer(x, order) {
    const iv = x.karten.findIndex(k => k.rolle === 'verb'), i2 = x.karten.findIndex(k => k.rolle === 'verb2');
    const v = order.indexOf(iv), v2 = order.indexOf(i2);
    if (x.stufe === 5 && v2 === v - 1) return { ok: false, errorCode: 'TRENN_NICHT' };
    if (v2 !== order.length - 1) return { ok: false, errorCode: 'KLAMMER_FALSCH' };
    const r = LA.grammatik.pruefeStellung(x.karten, order, 'aussage');
    if (r.ok) return { ok: true };
    return { ok: false, errorCode: r.errorCode === 'KLAMMER_OFFEN' ? 'KLAMMER_FALSCH' : (r.errorCode || 'V2_FEHLT') };
  }
  /** Perfekt: { hilfs: 'haben' | 'sein', endung: 't' | 'en' } – HILFSV vor PART_FORM. */
  function pruefePerfekt(e, a) {
    const pt = partizipTeile(e);
    if (!a || a.hilfs !== e.hilfsverb) return { ok: false, errorCode: 'HILFSV' };
    if (a.endung !== pt.endung) return { ok: false, errorCode: 'PART_FORM' };
    return { ok: true };
  }

  LA.w3 = { ENDUNG, PERSONEN, SUBJ, LUECKE, KLAMMER, OBJEKT, NUR_FORSCHER, infinitiv, infStamm, vokalwechsel, zerlege, hatVokalwechsel, partizipTeile, perfektVerben, verben, text,
    pruefeForm, pruefeKlammer, pruefePerfekt };
})(typeof globalThis !== 'undefined' ? globalThis : this);
