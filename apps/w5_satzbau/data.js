/* DaZ: neu – Satzvorrat und Prüfung der Satzbau-Werkstatt W5 (DAZ-LERNAPPS.md B3 W5).
   Satz: { id, stufe, niveau, typ: aussage|jn|w|ns, karten: [{ text, rolle }], vor?, start?, bild, ende }
   Rollen: subj, verb (gelb), verb2 (gelb, zweiter Verbteil), obj, adv, zeit, frage (grün), konj (grau).
   Stufen (Grießhaber): 1 Zwei-/Dreiwortsatz · 2 vier Satzglieder, Ja/Nein-Frage · 3 W-Frage · 4 Satzklammer · 5 Umstellung (start = Karte fürs Vorfeld) · 6 Nebensatz.
   pruefe(satz, order, zeichen?) → { ok, errorCode? } über LA.grammatik.pruefeStellung (Verbstellung; Mittelfeld frei), dann Satzzeichen. */
(function (g) {
  'use strict';
  const LA = g.LA = g.LA || {};
  /** „Lea:subj|malt:verb“ → Karten */
  const K = s => s.split('|').map(x => { const i = x.lastIndexOf(':'); return { text: x.slice(0, i), rolle: x.slice(i + 1) }; });
  const S = (id, stufe, typ, karten, bild, extra) => Object.assign({ id, stufe, niveau: stufe <= 3 ? 1 : 2, typ, karten: K(karten), bild, ende: typ === 'jn' || typ === 'w' ? '?' : '.' }, extra || {});

  const SAETZE = [
    /* Stufe 1: Zwei- und Dreiwortsätze */
    S('s1_malt', 1, 'aussage', 'Lea:subj|malt:verb', 'malen'),
    S('s1_lacht', 1, 'aussage', 'Jonas:subj|lacht:verb', 'lachen'),
    S('s1_weint', 1, 'aussage', 'das Baby:subj|weint:verb', 'weinen'),
    S('s1_liest', 1, 'aussage', 'Ali:subj|liest:verb|ein Buch:obj', 'buch'),
    S('s1_milch', 1, 'aussage', 'Mira:subj|trinkt:verb|Milch:obj', 'milch'),
    S('s1_apfel', 1, 'aussage', 'Ben:subj|isst:verb|einen Apfel:obj', 'apfel'),
    S('s1_brille', 1, 'aussage', 'Opa:subj|trägt:verb|eine Brille:obj', 'brille'),
    S('s1_schere', 1, 'aussage', 'Noah:subj|braucht:verb|eine Schere:obj', 'schere'),
    S('s1_deutsch', 1, 'aussage', 'die Kinder:subj|lernen:verb|Deutsch:obj', 'lernen'),
    S('s1_schwimmt', 1, 'aussage', 'Elif:subj|schwimmt:verb', 'schwimmen'),
    /* Stufe 2: vier Satzglieder, Ja/Nein-Fragen */
    S('s2_bild', 2, 'aussage', 'Lea:subj|malt:verb|heute:zeit|ein Bild:obj', 'bild'),
    S('s2_saft', 2, 'aussage', 'Ali:subj|trinkt:verb|in der Pause:zeit|Saft:obj', 'saft'),
    S('s2_buch', 2, 'aussage', 'Mira:subj|liest:verb|jetzt:zeit|ein Buch:obj', 'buch'),
    S('s2_nudeln', 2, 'aussage', 'Ben:subj|isst:verb|in der Mensa:adv|Nudeln:obj', 'nudel'),
    S('s2_familie', 2, 'aussage', 'Oma:subj|besucht:verb|heute:zeit|die Familie:obj', 'familie'),
    S('s2_ball', 2, 'aussage', 'Noah:subj|spielt:verb|auf dem Schulhof:adv|Fangen:obj', 'schulhof'),
    S('j_malt', 2, 'jn', 'malt:verb|Lea:subj|ein Bild:obj', 'malen'),
    S('j_milch', 2, 'jn', 'trinkt:verb|Ali:subj|Milch:obj', 'milch'),
    S('j_stift', 2, 'jn', 'hast:verb|du:subj|einen Stift:obj', 'stift'),
    S('j_buch', 2, 'jn', 'liest:verb|Mira:subj|ein Buch:obj', 'buch'),
    S('j_hilft', 2, 'jn', 'hilft:verb|Jonas:subj|der Lehrerin:obj', 'lehrerin'),
    S('j_apfel', 2, 'jn', 'isst:verb|Elif:subj|einen Apfel:obj', 'apfel'),
    /* Stufe 3: W-Fragen */
    S('w_wohnt', 3, 'w', 'wo:frage|wohnt:verb|Lea:subj', 'wohnen'),
    S('w_malt', 3, 'w', 'was:frage|malt:verb|Ben:subj', 'malen'),
    S('w_heisst', 3, 'w', 'wie:frage|heißt:verb|du:subj', 'heissen'),
    S('w_isst', 3, 'w', 'was:frage|isst:verb|Mira:subj', 'essen'),
    S('w_trinkt', 3, 'w', 'was:frage|trinkt:verb|Ali:subj', 'trinken'),
    S('w_toilette', 3, 'w', 'wo:frage|ist:verb|die Toilette:subj', 'toilette'),
    S('w_sport', 3, 'w', 'wann:frage|hast:verb|du:subj|Sport:obj', 'sport'),
    S('w_hilft', 3, 'w', 'wer:frage|hilft:verb|dir:obj', 'helfen'),
    /* Stufe 4: Satzklammer (Modalverb, Perfekt, trennbares Verb) */
    S('k_malen', 4, 'aussage', 'Lea:subj|will:verb|ein Bild:obj|malen:verb2', 'malen'),
    S('k_essen', 4, 'aussage', 'Mira:subj|möchte:verb|einen Apfel:obj|essen:verb2', 'apfel'),
    S('k_schreiben', 4, 'aussage', 'Elif:subj|muss:verb|die Hausaufgabe:obj|schreiben:verb2', 'hausaufgabe'),
    S('k_gelesen', 4, 'aussage', 'Ben:subj|hat:verb|ein Buch:obj|gelesen:verb2', 'lesen'),
    S('k_getrunken', 4, 'aussage', 'Ali:subj|hat:verb|Milch:obj|getrunken:verb2', 'milch'),
    S('k_gegangen', 4, 'aussage', 'die Kinder:subj|sind:verb|in die Turnhalle:adv|gegangen:verb2', 'turnhalle'),
    S('k_kreuzt', 4, 'aussage', 'Jonas:subj|kreuzt:verb|die Antwort:obj|an:verb2', 'ankreuzen'),
    S('k_zieht', 4, 'aussage', 'Noah:subj|zieht:verb|die Jacke:obj|an:verb2', 'anziehen'),
    S('k_malt_aus', 4, 'aussage', 'Sara:subj|malt:verb|das Bild:obj|aus:verb2', 'ausmalen'),
    S('k_schwimmen', 4, 'aussage', 'Elif:subj|kann:verb|gut:adv|schwimmen:verb2', 'schwimmen'),
    /* Stufe 5: Umstellung – Zeit oder Ort ins Vorfeld, Verb bleibt an Platz 2 */
    S('u_haus', 5, 'aussage', 'Ali:subj|malt:verb|heute:zeit|ein Haus:obj', 'haus', { start: 2 }),
    S('u_saft', 5, 'aussage', 'Mira:subj|trinkt:verb|in der Pause:zeit|Saft:obj', 'saft', { start: 2 }),
    S('u_buch', 5, 'aussage', 'Ben:subj|liest:verb|jetzt:zeit|ein Buch:obj', 'buch', { start: 2 }),
    S('u_nudeln', 5, 'aussage', 'Lea:subj|isst:verb|in der Mensa:adv|Nudeln:obj', 'mensa', { start: 2 }),
    S('u_familie', 5, 'aussage', 'Oma:subj|besucht:verb|heute:zeit|die Familie:obj', 'familie', { start: 2 }),
    S('u_muetze', 5, 'aussage', 'Jonas:subj|trägt:verb|heute:zeit|eine Mütze:obj', 'muetze', { start: 2 }),
    S('u_sport', 5, 'aussage', 'Elif:subj|hat:verb|morgen:zeit|Sport:obj', 'sport', { start: 2 }),
    S('u_deutsch', 5, 'aussage', 'die Kinder:subj|lernen:verb|in der Schule:adv|Deutsch:obj', 'schule', { start: 2 }),
    S('u_fangen', 5, 'aussage', 'Noah:subj|spielt:verb|auf dem Schulhof:adv|Fangen:obj', 'schulhof', { start: 2 }),
    /* Stufe 6: Nebensatz mit weil, wenn, dass – Hauptsatz steht fest davor */
    S('n_durst', 6, 'ns', 'weil:konj|ich:subj|Durst:obj|habe:verb', 'durst', { vor: 'Ich trinke Wasser,' }),
    S('n_hunger', 6, 'ns', 'weil:konj|sie:subj|Hunger:obj|hat:verb', 'hunger', { vor: 'Lea isst einen Apfel,' }),
    S('n_muetze', 6, 'ns', 'weil:konj|es:subj|kalt:adv|ist:verb', 'muetze', { vor: 'Ben trägt eine Mütze,' }),
    S('n_traurig', 6, 'ns', 'weil:konj|sie:subj|traurig:adv|ist:verb', 'traurig', { vor: 'Mira weint,' }),
    S('n_froh', 6, 'ns', 'weil:konj|ihre Freundin:subj|heute:zeit|kommt:verb', 'froh', { vor: 'Elif ist froh,' }),
    S('n_jacke', 6, 'ns', 'wenn:konj|es:subj|kalt:adv|ist:verb', 'jacke', { vor: 'Ich ziehe die Jacke an,' }),
    S('n_melden', 6, 'ns', 'wenn:konj|er:subj|eine Frage:obj|hat:verb', 'melden', { vor: 'Jonas meldet sich,' }),
    S('n_mensa', 6, 'ns', 'wenn:konj|wir:subj|Hunger:obj|haben:verb', 'mensa', { vor: 'Wir essen in der Mensa,' }),
    S('n_baby', 6, 'ns', 'dass:konj|das Baby:subj|lacht:verb', 'baby', { vor: 'Mama sieht,' }),
    S('n_muede', 6, 'ns', 'dass:konj|du:subj|müde:adv|bist:verb', 'muede', { vor: 'Ich sehe,' })
  ];
  /** Satzbau-Wörter außerhalb von Wortliste und Grundwortschatz (Modalverben, Zeit, Spiele). */
  const EXTRA = ['will', 'möchte', 'muss', 'kann', 'gut', 'morgen', 'wann', 'sich', 'fangen', 'wenn', 'dass'];

  const gross1 = s => s.charAt(0).toUpperCase() + s.slice(1);
  /** Satz als Text: „Ich trinke Wasser, weil ich Durst habe.“ */
  function text(satz, order) {
    const k = (order || satz.karten.map((_, i) => i)).map(i => satz.karten[i].text).join(' ');
    return (satz.vor ? satz.vor + ' ' + k : gross1(k)) + satz.ende;
  }
  /** N1: W-Frage als Chunk – Fragewort und Verb auf einer Karte („Wo wohnt“ + „Lea“). */
  function chunk(satz) {
    if (satz.typ !== 'w') return satz;
    const k = satz.karten;
    return Object.assign({}, satz, { chunk: true, karten: [{ text: k[0].text + ' ' + k[1].text, rolle: 'frage' }].concat(k.slice(2)) });
  }
  function pruefe(satz, order, zeichen) {
    let r;
    if (satz.chunk) r = order[0] === 0 ? { ok: true } : { ok: false, errorCode: 'FRAGE_STELLUNG' };
    else r = LA.grammatik.pruefeStellung(satz.karten, order, satz.typ);
    if (!r.ok) return r;
    // Subjekt nicht im Vorfeld → direkt nach dem Verb („Heute malt Ali …“, nicht „Heute malt ein Haus Ali.“; „Hast du …?“, nicht „Hast einen Stift du?“)
    const si = satz.karten.findIndex(k => k.rolle === 'subj');
    if (satz.typ !== 'ns' && si >= 0 && order[0] !== si) {
      const vi = satz.chunk ? 0 : satz.karten.findIndex(k => k.rolle === 'verb');
      if (order[order.indexOf(vi) + 1] !== si) return { ok: false, errorCode: satz.typ === 'aussage' ? 'INVERSION_FEHLT' : 'FRAGE_STELLUNG' };
    }
    if (zeichen != null && zeichen !== satz.ende) return { ok: false, errorCode: 'SATZZEICHEN' };
    return { ok: true };
  }
  /** Typische Lernerstellungen eines Satzes: [{ order, code }] (Satz-Detektiv). */
  function fehlstellungen(satz) {
    const o = satz.karten.map((_, i) => i), last = o.length - 1, out = [];
    const zug = (von, nach) => { const a = o.slice(); const [x] = a.splice(von, 1); a.splice(nach, 0, x); return a; };
    const v = satz.karten.findIndex(k => k.rolle === 'verb'), v2 = satz.karten.findIndex(k => k.rolle === 'verb2');
    if (satz.typ === 'aussage' && o.length >= 3) {
      if (o.length >= 4) out.push(zug(v, 2));
      out.push(v2 < 0 ? zug(v, last) : zug(v2, v2 - 1));
      if (satz.start != null) out.push([satz.start].concat(o.filter(i => i !== satz.start)));
    }
    if (satz.typ === 'jn') out.push(zug(0, last));                  // „Lea ein Bild malt?“ (nicht „Lea malt ein Bild?“ – gesprochen richtig)
    if (satz.typ === 'w') out.push(zug(1, last));
    if (satz.typ === 'ns') out.push(zug(last, 1));
    return out.map(order => ({ order, code: pruefe(satz, order).errorCode })).filter(f => f.code);
  }
  LA.w5 = { SAETZE, EXTRA, K, text, chunk, pruefe, fehlstellungen };
  if (typeof module !== 'undefined') module.exports = LA.w5;
})(typeof globalThis !== 'undefined' ? globalThis : this);
