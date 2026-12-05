/* DaZ: neu */
/* grammatik.js – Grammatik der DaZ-Apps (DAZ-LERNAPPS.md T3, T3.2):
   Mehrzahl aus Pluralmuster, Artikel und Adjektivendungen (Nom/Akk/Dat), Nominalgruppen, Verbformen, Satzstellung.
   Reine Logik ohne DOM; bekommt Wortlisten-Einträge (daten/woerter.json) übergeben, hängt nicht von der Wortliste ab. */
(function (g) {
  'use strict';
  const LA = g.LA = g.LA || {};

  const UML = { a: 'ä', o: 'ö', u: 'ü', A: 'Ä', O: 'Ö', U: 'Ü' };
  /** Umlaut auf den letzten umlautfähigen Vokal (au → äu). */
  function umlaut(w) {
    for (let i = w.length - 1; i >= 0; i--) {
      const c = w[i];
      if (!UML[c]) continue;
      if ((c === 'u' || c === 'U') && i > 0 && /[aA]/.test(w[i - 1])) return w.slice(0, i - 1) + UML[w[i - 1]] + w.slice(i);
      return w.slice(0, i) + UML[c] + w.slice(i + 1);
    }
    return w;
  }
  /** Muster: e | en | n | er | s | 0, jeweils optional mit ¨ (Umlaut); x = Ausnahme (Mehrzahl steht in der Wortliste). */
  function bildePlural(wort, muster) {
    if (muster === 'x') return null;
    const um = muster.startsWith('¨'), end = muster.replace('¨', '');
    const stamm = um ? umlaut(wort) : wort;
    return stamm + (end === '0' ? '' : end);
  }

  const ART = {
    best: { nom: { m: 'der', f: 'die', n: 'das', pl: 'die' }, akk: { m: 'den', f: 'die', n: 'das', pl: 'die' }, dat: { m: 'dem', f: 'der', n: 'dem', pl: 'den' } },
    unbest: { nom: { m: 'ein', f: 'eine', n: 'ein', pl: '' }, akk: { m: 'einen', f: 'eine', n: 'ein', pl: '' }, dat: { m: 'einem', f: 'einer', n: 'einem', pl: '' } },
    kein: { nom: { m: 'kein', f: 'keine', n: 'kein', pl: 'keine' }, akk: { m: 'keinen', f: 'keine', n: 'kein', pl: 'keine' }, dat: { m: 'keinem', f: 'keiner', n: 'keinem', pl: 'keinen' } }
  };
  const artikel = (genus, kasus, art) => ART[art][kasus][genus];

  const SCHWACH = { nom: { m: 'e', f: 'e', n: 'e', pl: 'en' }, akk: { m: 'en', f: 'e', n: 'e', pl: 'en' }, dat: { m: 'en', f: 'en', n: 'en', pl: 'en' } };
  const GEMISCHT = { nom: { m: 'er', f: 'e', n: 'es', pl: 'en' }, akk: { m: 'en', f: 'e', n: 'es', pl: 'en' }, dat: { m: 'en', f: 'en', n: 'en', pl: 'en' } };
  const STARK = { nom: { m: 'er', f: 'e', n: 'es', pl: 'e' }, akk: { m: 'en', f: 'e', n: 'es', pl: 'e' }, dat: { m: 'em', f: 'er', n: 'em', pl: 'en' } };
  /** art: best (schwach) · unbest/kein (gemischt; unbest Mehrzahl = ohne Artikel → stark) · ohne (stark) */
  function adjEndung(genus, kasus, art) {
    if (art === 'best') return SCHWACH[kasus][genus];
    if (art === 'ohne' || (art === 'unbest' && genus === 'pl')) return STARK[kasus][genus];
    if (art === 'kein' && genus === 'pl') return SCHWACH[kasus][genus];
    return GEMISCHT[kasus][genus];
  }

  /** Nominalgruppe: np(eintrag, {kasus, art, zahl, adj}) → „einen roten Ball“. Dativ Mehrzahl bekommt -n (außer nach -n/-s). */
  function np(e, o) {
    o = o || {};
    const kasus = o.kasus || 'nom', art = o.art || 'best', pl = o.zahl === 'pl';
    const genus = pl ? 'pl' : e.genus;
    let nomen = pl ? e.plural : e.wort;
    if (pl && kasus === 'dat' && !/[ns]$/.test(nomen)) nomen += 'n';
    const a = artikel(genus, kasus, art);
    const adj = o.adj ? o.adj + adjEndung(genus, kasus, art) : '';
    return [a, adj, nomen].filter(Boolean).join(' ');
  }

  const HILFS = { haben: ['habe', 'hast', 'hat', 'haben', 'habt', 'haben'], sein: ['bin', 'bist', 'ist', 'sind', 'seid', 'sind'] };
  const konj = (e, person) => e.praesens[person];
  const perfekt = (e, person) => [HILFS[e.hilfsverb][person], e.partizip];

  /* ---------- Satzstellung ----------
     Karte = { text, rolle: subj | verb | verb2 | obj | adv | zeit | ort | frage | konj }
     verb = finites Verb, verb2 = Infinitiv/Partizip/Präfix (rechte Satzklammer). */
  const VERBAL = r => r === 'verb' || r === 'verb2';
  /** Mittelfeld-Varianten: Vorlagenreihenfolge und „Zeit vor Rest“. */
  function mittelfeld(idx, karten) {
    const zeitVorn = idx.filter(i => karten[i].rolle === 'zeit').concat(idx.filter(i => karten[i].rolle !== 'zeit'));
    return [idx, zeitVorn];
  }
  function uniq(list) { const seen = new Set(); return list.filter(o => { const k = o.join(','); if (seen.has(k)) return false; seen.add(k); return true; }); }

  /** Zulässige Reihenfolgen (Kartenindizes) für einen Satztyp: aussage | jn | w | ns */
  function stellungen(karten, typ) {
    const all = karten.map((k, i) => i);
    const find = r => all.find(i => karten[i].rolle === r);
    const v = find('verb'), v2 = find('verb2');
    const tail = v2 == null ? [] : [v2];
    const out = [];
    if (typ === 'aussage') {
      for (const vf of all.filter(i => !VERBAL(karten[i].rolle))) {
        const rest = all.filter(i => i !== vf && !VERBAL(karten[i].rolle));
        for (const m of mittelfeld(rest, karten)) out.push([vf, v, ...m, ...tail]);
      }
    } else if (typ === 'jn') {
      const rest = all.filter(i => !VERBAL(karten[i].rolle));
      for (const m of mittelfeld(rest, karten)) out.push([v, ...m, ...tail]);
    } else if (typ === 'w') {
      const f = find('frage'), rest = all.filter(i => i !== f && !VERBAL(karten[i].rolle));
      for (const m of mittelfeld(rest, karten)) out.push([f, v, ...m, ...tail]);
    } else if (typ === 'ns') {
      const k = find('konj'), s = find('subj'), rest = all.filter(i => i !== k && i !== s && !VERBAL(karten[i].rolle));
      for (const m of mittelfeld(rest, karten)) out.push([k, s, ...m, ...tail, v]);
    }
    return uniq(out);
  }

  /** Prüft eine gelegte Reihenfolge. Richtig ist jede Stellung mit korrekten Verbpositionen; das Mittelfeld darf beliebig geordnet sein
      (DaZ-Schwerpunkt ist die Verbstellung, nicht die Abfolge im Mittelfeld). Fehlercodes in fester Prüfreihenfolge. */
  function pruefeStellung(karten, order, typ) {
    const r = i => karten[order[i]].rolle, last = order.length - 1;
    const pos = rolle => order.findIndex(i => karten[i].rolle === rolle);
    const v = pos('verb'), v2 = pos('verb2');
    if (typ === 'jn' && v !== 0) return { ok: false, errorCode: 'FRAGE_STELLUNG' };
    if (typ === 'w' && (r(0) !== 'frage' || v !== 1)) return { ok: false, errorCode: 'FRAGE_STELLUNG' };
    if (typ === 'ns') {
      if (v !== last) return { ok: false, errorCode: 'NS_VERB' };
      if (v2 >= 0 && v2 !== last - 1) return { ok: false, errorCode: 'KLAMMER_OFFEN' };
      if (r(0) !== 'konj') return { ok: false };
      return { ok: true };
    }
    if (v2 >= 0 && v2 !== last) return { ok: false, errorCode: 'KLAMMER_OFFEN' };
    if (typ === 'aussage') {
      if (v === last && v2 < 0 && order.length > 2) return { ok: false, errorCode: 'V_ENDE_HS' };
      if (r(0) !== 'subj' && r(1) === 'subj' && v === 2) return { ok: false, errorCode: 'INVERSION_FEHLT' };
      if (v !== 1) return { ok: false, errorCode: 'V2_FEHLT' };
    }
    return { ok: true };
  }

  LA.grammatik = { umlaut, bildePlural, artikel, adjEndung, np, konj, perfekt, HILFS, stellungen, pruefeStellung };
  if (typeof module !== 'undefined' && module.exports) module.exports = LA.grammatik;
})(typeof globalThis !== 'undefined' ? globalThis : this);
