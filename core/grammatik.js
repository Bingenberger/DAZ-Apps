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

  /* DaZ W2: Mehrzahl-Diagnose (vorher in apps/_kiste/app.js), gemeinsam für Themenkisten und Mehrzahl-Werkstatt. */
  const OHNE_UML = s => s.replace(/[äöü]/g, c => ({ ä: 'a', ö: 'o', ü: 'u' }[c])).replace(/[ÄÖÜ]/g, c => ({ Ä: 'A', Ö: 'O', Ü: 'U' }[c]));
  /** Fehlercode einer Mehrzahlform (Anhang 1: PL_*). */
  function pluralFehler(a, e) {
    const z = e.plural;
    if (a === z) return null;
    if (a.toLowerCase() === z.toLowerCase()) return 'RS_GROSS';
    if (OHNE_UML(a) === OHNE_UML(z)) return 'PL_UMLAUT';
    const END = ['e', 'en', 'n', 'er', 's'], eineEndung = [e.wort, umlaut(e.wort)].some(st => a.startsWith(st) && END.includes(a.slice(st.length)));      // „Hunden“, „Bällen“: eine falsche Endung, nicht doppelt (Final W2)
    if (z !== e.wort && a.startsWith(z) && END.includes(a.slice(z.length)) && !eineEndung) return 'PL_DOPPELT';      // DaZ W2: Endung an die Mehrzahl („Kinderen“, Spec B3 W2)
    if (/s$/.test(a) && !/s$/.test(z)) return 'PL_S_UEBER';
    return 'PL_ENDUNG';
  }
  /** Endungen, die an diesem Wort lautlich möglich sind (keine „Schereen“, kein „Stiftn“). */
  function moeglicheEndungen(w) {
    if (/e$/.test(w)) return ['s', 'n'];
    if (/en$/.test(w)) return ['s', 'e'];
    if (/(er|el)$/.test(w)) return ['s', 'n'];
    if (/[aiouy]$/.test(w)) return ['s', 'e', 'en'];
    return ['e', 'en', 'er', 's'];
  }
  /** Fehlformen, die echte Wörter mit anderer Bedeutung sind, nie anbieten (Final W2: „Busen“, „Cousine“, „Schale“). */
  const ECHTE_WOERTER = new Set(['Busen', 'Cousine', 'Schale']);
  /** Zwei typische Fehlformen: fehlender Umlaut, -s, falsche Endung, unveränderte Einzahl – nie die richtige Form, jede mit PL_*-Code. */
  function pluralFehlformen(e, rng) {
    const z = e.plural, out = [];
    const add = f => { if (f && f !== z && !out.includes(f) && !ECHTE_WOERTER.has(f) && /^PL_/.test(pluralFehler(f, e) || '')) out.push(f); };
    if (e.plMuster.includes('¨')) add(OHNE_UML(z));
    else if (/en$/.test(e.wort)) add(umlaut(e.wort));             // Schulränzen statt Schulranzen
    rng.shuffle(moeglicheEndungen(e.wort)).forEach(x => add(e.wort + x));
    add(e.wort);
    return out.slice(0, 2);
  }
  const ART = {
    best: { nom: { m: 'der', f: 'die', n: 'das', pl: 'die' }, akk: { m: 'den', f: 'die', n: 'das', pl: 'die' }, dat: { m: 'dem', f: 'der', n: 'dem', pl: 'den' } },
    unbest: { nom: { m: 'ein', f: 'eine', n: 'ein', pl: '' }, akk: { m: 'einen', f: 'eine', n: 'ein', pl: '' }, dat: { m: 'einem', f: 'einer', n: 'einem', pl: '' } },
    kein: { nom: { m: 'kein', f: 'keine', n: 'kein', pl: 'keine' }, akk: { m: 'keinen', f: 'keine', n: 'kein', pl: 'keine' }, dat: { m: 'keinem', f: 'keiner', n: 'keinem', pl: 'keinen' } },
    mein: { nom: { m: 'mein', f: 'meine', n: 'mein', pl: 'meine' }, akk: { m: 'meinen', f: 'meine', n: 'mein', pl: 'meine' }, dat: { m: 'meinem', f: 'meiner', n: 'meinem', pl: 'meinen' } }      // DaZ K5: „Mein Knie tut weh.“
  };
  const artikel = (genus, kasus, art) => ART[art][kasus][genus];

  const SCHWACH = { nom: { m: 'e', f: 'e', n: 'e', pl: 'en' }, akk: { m: 'en', f: 'e', n: 'e', pl: 'en' }, dat: { m: 'en', f: 'en', n: 'en', pl: 'en' } };
  const GEMISCHT = { nom: { m: 'er', f: 'e', n: 'es', pl: 'en' }, akk: { m: 'en', f: 'e', n: 'es', pl: 'en' }, dat: { m: 'en', f: 'en', n: 'en', pl: 'en' } };
  const STARK = { nom: { m: 'er', f: 'e', n: 'es', pl: 'e' }, akk: { m: 'en', f: 'e', n: 'es', pl: 'e' }, dat: { m: 'em', f: 'er', n: 'em', pl: 'en' } };
  /** art: best (schwach) · unbest/kein (gemischt; unbest Mehrzahl = ohne Artikel → stark) · ohne (stark) */
  function adjEndung(genus, kasus, art) {
    if (art === 'best') return SCHWACH[kasus][genus];
    if (art === 'ohne' || (art === 'unbest' && genus === 'pl')) return STARK[kasus][genus];
    if ((art === 'kein' || art === 'mein') && genus === 'pl') return SCHWACH[kasus][genus];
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
    } else if (typ === 'imp') {                          // Aufforderung: Verb vorn, Präfix am Ende
      const rest = all.filter(i => !VERBAL(karten[i].rolle));
      for (const m of mittelfeld(rest, karten)) out.push([v, ...m, ...tail]);
    } else if (typ === 'ns') {
      const k = find('konj'), s = find('subj'), rest = all.filter(i => i !== k && i !== s && !VERBAL(karten[i].rolle));
      for (const m of mittelfeld(rest, karten)) out.push([k, s, ...m, ...tail, v]);
    }
    const sj = find('subj');                             // DaZ K3: Subjekt vorn oder direkt nach dem Verb (wie pruefeStellung)
    return uniq(out.filter(o => typ === 'ns' || typ === 'imp' || sj == null || o[0] === sj || o[o.indexOf(v) + 1] === sj));
  }

  /** Prüft eine gelegte Reihenfolge. Richtig ist jede Stellung mit korrekten Verbpositionen; das Mittelfeld darf beliebig geordnet sein
      (DaZ-Schwerpunkt ist die Verbstellung, nicht die Abfolge im Mittelfeld). Fehlercodes in fester Prüfreihenfolge. */
  function pruefeStellung(karten, order, typ) {
    const r = i => karten[order[i]].rolle, last = order.length - 1;
    const pos = rolle => order.findIndex(i => karten[i].rolle === rolle);
    const v = pos('verb'), v2 = pos('verb2');
    if (typ === 'jn' && v !== 0) return { ok: false, errorCode: 'FRAGE_STELLUNG' };
    if (typ === 'imp' && v !== 0) return { ok: false, errorCode: 'V2_FEHLT' };
    if (typ === 'w' && (r(0) !== 'frage' || v !== 1)) return { ok: false, errorCode: 'FRAGE_STELLUNG' };
    if (typ === 'ns') {
      if (v !== last) return { ok: false, errorCode: 'NS_VERB' };
      if (v2 >= 0 && v2 !== last - 1) return { ok: false, errorCode: 'KLAMMER_OFFEN' };
      if (r(0) !== 'konj') return { ok: false };
      const sp = pos('subj');                              // DaZ K1: Pronomen-Subjekt direkt nach der Konjunktion („weil ich wenig schlafe“)
      if (sp > 1 && /^(ich|du|er|sie|es|wir|ihr)$/i.test(karten[order[sp]].text)) return { ok: false };
      return { ok: true };
    }
    if (v2 >= 0 && v2 !== last) return { ok: false, errorCode: 'KLAMMER_OFFEN' };
    if (typ === 'aussage') {
      if (v === last && v2 < 0 && order.length > 2) return { ok: false, errorCode: 'V_ENDE_HS' };
      if (r(0) !== 'subj' && r(1) === 'subj' && v === 2) return { ok: false, errorCode: 'INVERSION_FEHLT' };
      if (v !== 1) return { ok: false, errorCode: 'V2_FEHLT' };
    }
    const sp = pos('subj');                                // DaZ K3: Subjekt nicht vorn → direkt nach dem Verb („In der zweiten Stunde haben wir Sport.“, nicht „… haben Sport wir.“)
    if (typ !== 'imp' && sp > 0 && sp !== v + 1) return { ok: false, errorCode: typ === 'aussage' ? 'INVERSION_FEHLT' : 'FRAGE_STELLUNG' };
    return { ok: true };
  }

  /* ---------- Satzvorlagen (T3.2) ----------
     Vorlage: { id, typ: aussage|jn|w|imp, ende?, teile: [Teil], slots: { name: { wortart, merkmale?, nur?, ohne?, werte? } } }
     Teil = eine Satzstreifen-Karte (Satzglied): { rolle, text } fest · { rolle, slot, kasus, art, zahl?, zahlwort?, praep? } Nominalgruppe
     · { rolle, slot } Wahlwort (slot mit werte) · { rolle: 'verb', verb, nach } Verb in 3. Person, Zahl wie die Nominalgruppe im Slot „nach“
     · { rolle: 'verb', slot, form: '3' | '3pl' | 'ich' | 'du' | 'imp', nach? } Verb-Slot (DaZ K0/K1); trennbares Präfix als Karte verb2 am Satzende
     · Slot mit Adjektiv/Funktionswort: das Wort selbst · Teil zeichen: Satzzeichen an der Karte („hallo,“)
     Vorlage typ imp (Aufforderung) · vor: fester Hauptsatz vor dem Satz, {n} = Wort im Slot n („Ich bin müde, weil …“). */
  const VERSCHMELZ = { 'in dem': 'im', 'in das': 'ins', 'an dem': 'am', 'an das': 'ans', 'zu dem': 'zum', 'zu der': 'zur', 'von dem': 'vom', 'bei dem': 'beim' };
  function ngruppe(e, t, adj) {                         // DaZ K11: adj = festes attributives Adjektiv („einen großen Kreis“)
    const pl = t.zahl === 'pl', kasus = t.kasus || 'nom';
    let text;
    if (t.art === 'ohne') {
      let nomen = pl ? e.plural : e.wort;
      if (pl && kasus === 'dat' && !/[ns]$/.test(nomen)) nomen += 'n';
      text = [t.zahlwort, adj ? adj + adjEndung(pl ? 'pl' : e.genus, kasus, 'ohne') : null, nomen].filter(Boolean).join(' ');
    } else text = np(e, { kasus, art: t.art || 'best', zahl: t.zahl, adj });
    if (t.praep) {
      const [a1, ...rest] = text.split(' '), v = VERSCHMELZ[t.praep + ' ' + a1];
      text = v ? [v, ...rest].join(' ') : t.praep + ' ' + text;
    }
    return text;
  }
  function satz(vorlage, belegung, woerter) {
    const zahlVon = slot => ((vorlage.teile.find(t => t.slot === slot) || {}).zahl === 'pl' ? 'pl' : 'sg');
    const klammer = [];                                  // Präfixe trennbarer Verben (rechte Satzklammer, Karte am Satzende)
    const karten = vorlage.teile.map(t => {
      if (t.verb) return { text: woerter[t.verb].praesens[zahlVon(t.nach) === 'pl' ? 5 : 2], rolle: t.rolle };
      if (t.form) {                                      // Verb-Slot: form '3' = 3. Person (Zahl wie Slot „nach“), 'imp' = Imperativ (du)
        const e = woerter[belegung[t.slot]];
        const PERSON = { ich: 0, du: 1, '3pl': 5 };            // DaZ K1: ich heiße, du heißt, die Kinder streiten
        const text = t.form === 'imp' ? String(e.imperativ || e.wort).split(' ')[0] : t.form in PERSON ? e.praesens[PERSON[t.form]] : e.praesens[zahlVon(t.nach) === 'pl' ? 5 : 2];
        if (e.trennbar) klammer.push({ text: e.trennbar, rolle: 'verb2' });
        return { text, rolle: t.rolle, slot: t.slot };
      }
      if (!t.slot) return { text: t.text, rolle: t.rolle };
      const def = vorlage.slots[t.slot], wert = belegung[t.slot], e = woerter[wert];
      const text = def.werte ? wert : e.wortart !== 'nomen' ? e.wort : ngruppe(e, t, t.adj ? woerter[t.adj].wort : null);      // Adjektiv, Funktionswort: das Wort selbst (K1)
      return { text: text + (t.zeichen || ''), rolle: t.rolle, slot: t.slot };
    });
    karten.push(...klammer);
    const roh = karten.map(k => k.text).join(' ');
    const ende = vorlage.ende || (vorlage.typ === 'w' || vorlage.typ === 'jn' ? '?' : '.');
    if (vorlage.vor) {                                    // fester Hauptsatz vor dem Nebensatz (K1: „Ich bin traurig, weil …“)
      const v0 = vorlage.vor.replace('{n}', belegung.n && woerter[belegung.n] ? woerter[belegung.n].wort : '');
      const vor = v0.charAt(0).toUpperCase() + v0.slice(1);
      return { text: vor + ' ' + roh + ende, vor, karten, typ: vorlage.typ || 'aussage', ende, vorlage: vorlage.id, belegung };
    }
    return { text: roh.charAt(0).toUpperCase() + roh.slice(1) + ende, karten, typ: vorlage.typ || 'aussage', ende, vorlage: vorlage.id, belegung };
  }
  /** Alle zulässigen Belegungen einer Vorlage mit Wörtern aus ids (Reihenfolge der Slots, verschiedene Wörter je Slot). */
  function belegungen(vorlage, ids, woerter) {
    const namen = Object.keys(vorlage.slots || {});
    const plSlots = new Set(vorlage.teile.filter(t => t.slot && t.zahl === 'pl').map(t => t.slot));
    const kandidaten = namen.map(n => {
      const d = vorlage.slots[n];
      if (d.werte) return d.werte.slice();
      return ids.filter(id => {
        const e = woerter[id];
        if (!e || (d.wortart && e.wortart !== d.wortart)) return false;
        if (d.nur && !d.nur.includes(id)) return false;
        if (d.ohne && d.ohne.includes(id)) return false;
        if (d.merkmale && !d.merkmale.every(m => (e.merkmale || []).includes(m))) return false;
        if (plSlots.has(n) && (e.nurEinzahl || !e.plural)) return false;
        if (e.wortart === 'nomen' && !plSlots.has(n) && e.nurMehrzahl) return false;
        return true;
      });
    });
    const out = [];
    (function rec(i, b) {
      if (i === namen.length) { out.push(Object.assign({}, b)); return; }
      for (const k of kandidaten[i]) {
        if (!vorlage.slots[namen[i]].werte && namen.slice(0, i).some(n => b[n] === k)) continue;
        b[namen[i]] = k; rec(i + 1, b);
      }
      delete b[namen[i]];
    })(0, {});
    return out;
  }

  LA.grammatik = { umlaut, bildePlural, pluralFehler, pluralFehlformen, ohneUmlaut: OHNE_UML, artikel, adjEndung, np, konj, perfekt, HILFS, stellungen, pruefeStellung, satz, belegungen };
  if (typeof module !== 'undefined' && module.exports) module.exports = LA.grammatik;
})(typeof globalThis !== 'undefined' ? globalThis : this);
