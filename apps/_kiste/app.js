/* DaZ: neu – gemeinsame App-Logik aller Themenkisten (DAZ-LERNAPPS.md B1): Wortpakete = Stufen, Leitner je Wort über alle Übungen,
   Übungsformen in FORMEN, verteilt über task.kind (so kann eine Wiederholung in einer anderen Form kommen, T6).
   Inhalt: LA.data.kiste (daten/kisten/<id>.json), Wörter: LA.data.woerter, Wortmengen der Vorlagen: LA.kisteInhalt (data.js). */
(function (g) {
  'use strict';
  const LA = g.LA;
  const h = (...a) => LA.h(...a);
  const t = (k, v) => LA.t(k, v);
  const W = id => LA.woerter.get(id);
  const label = id => LA.woerter.label(id);
  const KISTE = LA.data.kiste;
  const NIV = { F: 'N1', S: 'N2' };

  /* ---------- Einstellungen der Lehrkraft ---------- */
  const appSet = () => (LA.profiles && LA.profiles.root && LA.profiles.settings.app) || {};

  /* ---------- Wortvorrat, Pakete, Stufen ---------- */
  const RUNDE = { F: 5, S: 8 };                         // übliche Rundengröße je Lernweg
  const K = {
    /** Wort darf erscheinen: nicht abgewählt, keine abgewählte Wortgruppe. */
    erlaubt(id) {
      const s = appSet(), e = W(id);
      return !!e && !(s.woerterAus || []).includes(id) && !(e.gruppen || []).some(gr => (s.gruppenAus || []).includes(gr));
    },
    /** Abwahl wirkt nur, solange Wörter übrig bleiben: alles abgewählt → alle Wörter (eine leere Kiste wäre nicht spielbar). */
    pakete(lp) { const roh = KISTE.pakete[NIV[lp]], p = roh.map(x => x.filter(K.erlaubt)); return p.some(x => x.length) ? p : roh.map(x => x.slice()); },
    pool(lp) { return K.pakete(lp).flat(); },
    /** Paket der Stufe; ganz abgewählt → alle übrigen Wörter. */
    stufe(level, lp) { const p = K.pakete(lp), s = level <= p.length ? p[level - 1] : p.flat(); return s.length ? s : p.flat(); },
    /** Runde nie größer als die Wörter der Stufe (kein Wort zweimal als Lösung); mit Filter nie größer als die passenden Wörter (Stufe + Auffüllung). */
    /** Je Bild nur das erste Wort (ängstlich / die Angst haben dasselbe Bild). */
    verschiedeneBilder(ids) { const da = new Set(); return ids.filter(id => { const b = W(id) && W(id).bild; if (da.has(b)) return false; da.add(b); return true; }); },
    rundengroesse(level, lp, size, filter) {
      const n = Math.min(size, K.stufe(level, lp).length);
      if (!filter) return Math.max(1, n);
      const p = K.passend(level, lp, filter).length || K.pool(lp).filter(filter).length;      // Stufe ohne passendes Wort: so viele wie der passende Vorrat (naechstes nimmt ihn)
      return Math.max(1, Math.min(n, p || n));
    },
    /** Passende Wörter einer Stufe; sind es weniger als eine Runde (K0: Nomen-Übung in einem Paket mit Verben), aufgefüllt aus dem passenden Vorrat. */
    passend(level, lp, f) {
      const st = K.stufe(level, lp), ids = st.filter(f);
      if (!KISTE.wortarten || !ids.length || ids.length >= Math.min(st.length, RUNDE[lp])) return ids;     // nur Kisten mit Verben (K0); K2 bleibt im Paket
      return ids.concat(K.pool(lp).filter(id => f(id) && !st.includes(id)));
    },
    /** Ablenker: gleiche Wortart, nie verwechselbar oder Bild-Doppelgänger, nur erlaubte Wörter der Kiste. */
    ablenker(id, n, rng, pool) { return LA.woerter.ablenker(id, n, rng, { pool: (pool || K.pool('S')).filter(K.erlaubt) }); },
    kasten() { const s = LA.shell && LA.shell.session; return s && s.pdata ? new LA.engine.Leitner(s.pdata.leitner) : null; },
    /** Jede ID genau einmal; ab 6 Karten im Kasten zu 60 % aus Fach 1–2 (neue Wörter zählen dazu), zu 40 % aus Fach 3–5. */
    reihenfolge(ids, L, rng) {
      const imKasten = L ? ids.filter(id => L.box(id) > 0).length : 0;
      if (imKasten < 6) return rng.shuffle(ids.slice());
      const lo = rng.shuffle(ids.filter(id => L.box(id) <= 2)), hi = rng.shuffle(ids.filter(id => L.box(id) >= 3)), out = [];
      while (lo.length || hi.length) out.push((lo.length && (!hi.length || rng.next() < 0.6) ? lo : hi).shift());
      return out;
    }
  };
  /* Je Runde (eigener Zufallsgenerator) ein Stapel ohne Wiederholung; leer → neu gemischt. */
  const stapel = new WeakMap();
  K.naechstes = function (kind, level, lp, rng, filter) {
    const sig = kind + '|' + level + '|' + lp;
    let s = stapel.get(rng);
    if (!s || s.sig !== sig || !s.q.length) {
      const f = filter || (() => true);
      // Stufe ohne passendes Wort (z. B. kein Satz nach Abwahl) → ganzer erlaubter Vorrat → ganzer Vorrat ohne Abwahl
      let ids = K.stufe(level, lp).filter(f), mehr = [];
      if (ids.length) { const p = K.passend(level, lp, f); mehr = p.slice(ids.length); }        // Stufenwörter zuerst, dann Auffüllung
      if (!ids.length) ids = K.pool(lp).filter(f);
      if (!ids.length) ids = KISTE.pakete[NIV[lp]].flat().filter(f);
      s = { sig, q: K.reihenfolge(ids.length ? ids : K.stufe(level, lp), K.kasten(), rng).concat(K.reihenfolge(mehr, K.kasten(), rng)) };
      stapel.set(rng, s);
    }
    return s.q.shift();
  };

  /* ---------- Gemeinsames für alle Formen ---------- */
  let cur = {};                                          // Bezug der laufenden Aufgabe (Knöpfe, Karte, Ablage, Tastatur)
  const sprichtAuto = () => !!(LA.shell && LA.shell.autoSpeak && LA.shell.autoSpeak());
  const stimme = () => !!(LA.speech && LA.speech.available && LA.speech.enabled);
  const silbenModus = ctx => (ctx && ctx.settings && ctx.settings.silben) || appSet().silben || 'boegen';
  const setPrompt = text => { if (LA.shell && LA.shell.promptEl) LA.shell.promptEl.textContent = text; };
  const KOMPETENZ = {};
  for (const c of LA.data.manifest.competences || []) for (const m of c.modes) KOMPETENZ[m] = c.id;
  /** Grundgerüst einer Aufgabe zu einem Wort. */
  function aufgabe(kind, id, extra) {
    return Object.assign({ key: kind + ':' + id, kind, answerType: 'component', wide: true, say: label(id), w: id, data: { id },
      meta: { competence: KOMPETENZ[kind] } }, extra);
  }
  const hinweise = (kind, id, h1) => [{ stage: 1, text: h1 || t('h1.' + kind), action: 'h1' }, { stage: 2, text: t('h2', { label: label(id) }), action: 'h2' }];
  /** Bildknöpfe zur Auswahl (Hör genau, Lies und zeig, Eins oder viele …). */
  function bildKnoepfe(entry, ids, submit, opts) {
    const grid = h('div', { class: 'pick-grid n' + ids.length });
    cur.picks = ids.map(id => {
      const inhalt = opts && opts.inhalt ? opts.inhalt(id) : LA.symbol(W(id).bild, '');
      const b = h('button', { type: 'button', class: 'pick', 'data-id': id, 'aria-label': opts && opts.aria ? opts.aria(id) : W(id).wort,
        onclick: () => { cur.last = b; submit(id); } }, inhalt);
      grid.append(b);
      return b;
    });
    entry.append(grid);
    return {
      mark: k => { if (k === 'ok' && cur.last) cur.last.classList.add('is-ok'); },
      solution: tk => cur.picks.forEach(b => { b.hidden = false; b.classList.toggle('is-solution', b.dataset.id === String(tk.solution)); }),
      lock: () => cur.picks.forEach(b => { b.disabled = true; })
    };
  }
  /** Hilfe 1 bei Bildknöpfen: Auswahl auf 2 verkleinern (richtig + ein anderes, das zuletzt gewählte bleibt sichtbar). */
  function aufZwei(task) {
    if (!cur.picks) return;
    const sol = String(task.solution);
    const keep = (cur.last && cur.last.dataset.id !== sol ? cur.last : null) || cur.picks.find(b => b.dataset.id !== sol);
    cur.picks.forEach(b => { if (b.dataset.id !== sol && b !== keep) b.hidden = true; });
  }
  const artikelWort = id => LA.grammatik.artikel(W(id).nurMehrzahl ? 'pl' : W(id).genus, 'nom', 'best');      // DaZ K4: Nur-Mehrzahl (die Eltern)

  /* ---------- Übungsformen ---------- */
  const FORMEN = {};
  const nichtleser = () => !!(LA.shell && LA.shell.noread);
  const mitMehrzahl = id => { const e = W(id); return !!e && e.wortart === 'nomen' && !!e.plural && !e.nurMehrzahl && !!e.bild && !(KISTE.ohneMehrzahl || []).includes(id); };      // ohneMehrzahl: Abstrakta (K1: die Angst)
  const mehrzahlBild = id => mitMehrzahl(id) && !(KISTE.bildMehrere || []).includes(id);      // DaZ K7: Bild zeigt schon mehrere (zwei Tomaten) → nicht für Eins oder viele?/Mehrzahl hören
  const nomenEinzahl = id => W(id).wortart === 'nomen' && !W(id).nurMehrzahl;
  const istLetzteStufe = (level, lp) => level > K.pakete(lp).length;
  /** Bild einmal oder dreimal (Mehrzahl). */
  function bildN(id, n) {
    const box = h('span', { class: n > 1 ? 'pick-drei' : 'pick-eins' });
    for (let i = 0; i < n; i++) box.append(LA.symbol(W(id).bild, ''));
    return box;
  }
  const zahlWahl = c => { const [id, n] = String(c).split('*'); return { id, n: Number(n || 1) }; };
  /** Bildwahl mit Anzahl (id*1 / id*3): gleiches Wort, falsche Anzahl = Mehrzahl nicht erkannt. */
  function pruefeBildZahl(task, a) {
    if (String(a) === String(task.solution)) return { ok: true };
    const x = zahlWahl(a), z = zahlWahl(task.solution);
    return { ok: false, errorCode: x.id === z.id && x.n !== z.n ? 'ART_PL' : 'WORT_VERWECHSELT' };
  }
  const bildZahlKnoepfe = (entry, task, submit) => bildKnoepfe(entry, task.data.choices, submit,
    { inhalt: c => { const x = zahlWahl(c); return bildN(x.id, x.n); }, aria: c => { const x = zahlWahl(c); return LA.woerter.label(x.id, x.n > 1 ? 'pl' : undefined); } });
  /** Hörknopf; ohne Gerätestimme steht das Gesagte geschrieben da (Prompt wird zur Leseaufgabe). */
  function hoerOderLies(stage, task, ctx, lesePrompt, text) {
    if (stimme()) {
      const b = h('button', { type: 'button', class: 'btn hoer-btn', 'aria-label': t('btn.nochmal'), onclick: () => ctx.speech.speak(task.say) });
      b.innerHTML = LA.icon('speaker');
      stage.append(b);
      if (!sprichtAuto()) ctx.speech.speak(task.say);
    } else {
      setPrompt(lesePrompt);
      stage.append(text || leseWort(task.data.id, ctx));
    }
  }
  function leseWort(id, ctx, zahl) {
    const e = W(id), pl = zahl === 'pl';
    const art = e.wortart === 'nomen' ? h('span', { class: 'art-' + (pl || e.nurMehrzahl ? 'pl' : e.genus), text: pl ? LA.grammatik.artikel('pl', 'nom', 'best') : artikelWort(id) }) : null;
    return h('div', { class: 'lese-wort' }, art, ' ', LA.Silben.render(pl ? (e.plSilben || [e.plural]) : e.silben, silbenModus(ctx)));
  }
  const grossesBild = id => h('div', { class: 'kiste-bild' }, LA.symbol(W(id).bild, ''));
  const textKnopf = (txt, cls) => h('span', { class: 'pick-wort' + (cls ? ' ' + cls : ''), text: txt });
  function nimmAblenker(id, n, rng, filter) { return K.ablenker(id, n * 3, rng).filter(filter || (() => true)).slice(0, n); }

  /* 2 Hör genau: Wort hören → Bild aus 3 (N1) / 6 (N2); N2 zu 30 % Mehrzahl (Dreifach-Bild gegen Einzelbild). */
  FORMEN.hoeren = {
    make(id, lp, rng, level, opt) {
      const n = lp === 'F' ? 3 : 6;
      const zahl = (opt && opt.zahl) || (lp === 'S' && mehrzahlBild(id) && rng.next() < 0.3 ? 'pl' : 'sg');
      if (zahl === 'pl') {
        const abl = nimmAblenker(id, n - 2, rng, mehrzahlBild);
        const choices = rng.shuffle([id + '*3', id + '*1'].concat(abl.map(a => a + (rng.next() < 0.5 ? '*3' : '*1'))));
        return aufgabe('hoeren', id, { prompt: t('p.hoeren'), say: LA.woerter.label(id, 'pl'), spoken: t('p.hoeren') + ' ' + LA.woerter.label(id, 'pl'), solution: id + '*3',
          key: 'hoeren:' + id + ':pl', data: { id, zahl, choices, ablenker: abl }, hints: hinweise('hoeren', id), praise: t('ok.pl', { label: LA.woerter.label(id, 'pl') }) });
      }
      const abl = K.ablenker(id, n - 1, rng);
      return aufgabe('hoeren', id, { prompt: t('p.hoeren'), spoken: t('p.hoeren') + ' ' + label(id), solution: id,
        data: { id, zahl, choices: rng.shuffle([id].concat(abl)), ablenker: abl }, hints: hinweise('hoeren', id) });
    },
    check: (task, a) => (task.data.zahl === 'pl' ? pruefeBildZahl(task, a) : a === task.solution ? { ok: true } : { ok: false, errorCode: 'WORT_VERWECHSELT' }),
    render(stage, task, ctx) { hoerOderLies(stage, task, ctx, t('p.lesen'), leseWort(task.data.id, ctx, task.data.zahl)); },
    input: (entry, task, submit) => (task.data.zahl === 'pl' ? bildZahlKnoepfe(entry, task, submit) : bildKnoepfe(entry, task.data.choices, submit)),
    hint(hint, task, ctx) {
      if (hint.action === 'h1') { aufZwei(task); ctx.speech.speakSlow([task.data.zahl === 'pl' ? 'die' : artikelWort(task.data.id)].concat(task.data.zahl === 'pl' ? W(task.data.id).plSilben || [] : W(task.data.id).silben)); }
    }
  };

  /* 5 Lies und zeig: Wort mit Artikel lesen (N1 mit Silbenbögen) → Bild aus 3 / 6. */
  FORMEN.lesen = {
    make(id, lp, rng) {
      const abl = K.ablenker(id, (lp === 'F' ? 3 : 6) - 1, rng);
      return aufgabe('lesen', id, { prompt: t('p.lesen'), solution: id, data: { id, choices: rng.shuffle([id].concat(abl)), ablenker: abl }, hints: hinweise('lesen', id) });
    },
    check: (task, a) => (a === task.solution ? { ok: true } : { ok: false, errorCode: 'WORT_VERWECHSELT' }),
    render(stage, task, ctx) { stage.append(leseWort(task.data.id, ctx.lp === 'F' ? { settings: { silben: 'boegen' } } : ctx)); },
    input: (entry, task, submit) => bildKnoepfe(entry, task.data.choices, submit),
    hint(hint, task, ctx) { if (hint.action === 'h1') { aufZwei(task); ctx.speech.speakSlow(W(task.data.id).silben); } }
  };

  /* 8 Was ist das? (Abdeck-Prinzip): Bild → N1 drei Wortkarten mit Artikel, N2 Artikel-Knopf + Tastatur; Nichtleser: sagen, aufdecken, selbst einschätzen. */
  const GENUS = ['m', 'f', 'n'];
  const kartenText = c => { const [id, gn] = c.split('|'); return LA.grammatik.artikel(gn, 'nom', 'best') + ' ' + W(id).wort; };
  function anlautVon(e) { const m = /^(Sch|Ei|Au|Eu|Ch)/.exec(e.wort); return m ? m[1] : e.wort[0].toUpperCase(); }
  FORMEN.wasistdas = {
    passt: nomenEinzahl,
    make(id, lp, rng) {
      const e = W(id);
      if (nichtleser()) return aufgabe('wasistdas', id, { key: 'wasistdas:' + id + ':selbst', prompt: t('p.wasistdas.sag'), solution: 'gut', data: { id, sub: 'selbst', ablenker: [] }, hints: hinweise('wasistdas', id, t('h1.wasistdas.sag')) });
      if (lp === 'F' || !NUR_BUCHSTABEN.test(e.wort) || (KISTE.bildMehrere || []).includes(id)) {      // DaZ K7: Bild mit zwei Tomaten – „die Tomaten“ wäre auch richtig      // DaZ K6: Wörter mit Bindestrich („T-Shirt“) kann die Tastatur nicht schreiben → Karten
        const abl = nimmAblenker(id, 2, rng, nomenEinzahl);
        const falsch = rng.pick(GENUS.filter(gn => gn !== e.genus && !(gn === 'f' && e.plural === e.wort && (KISTE.bildMehrere || []).includes(id))));      // DaZ K8: „die Pfannkuchen“ wäre beim Mehrfach-Bild richtig
        const zweite = rng.next() < 0.5 || abl.length < 2 ? id + '|' + falsch : abl[1] + '|' + W(abl[1]).genus;
        const choices = rng.shuffle([id + '|' + e.genus, zweite].concat(abl.slice(0, 1).map(a => a + '|' + W(a).genus)));
        return aufgabe('wasistdas', id, { key: 'wasistdas:' + id + ':karten', prompt: t('p.wasistdas'), solution: id + '|' + e.genus,
          data: { id, sub: 'karten', choices, ablenker: choices.map(c => c.split('|')[0]).filter(x => x !== id) }, hints: hinweise('wasistdas', id) });
      }
      const n = e.silben.length;
      return aufgabe('wasistdas', id, { key: 'wasistdas:' + id + ':tippen', prompt: t('p.wasistdas.tippen'), solution: label(id), data: { id, sub: 'tippen', ablenker: [] },
        hints: hinweise('wasistdas', id, t(n === 1 ? 'h1.wasistdas.1' : 'h1.wasistdas.n', { anlaut: anlautVon(e), n })) });
    },
    check(task, a) {
      const e = W(task.data.id), sub = task.data.sub;
      if (sub === 'selbst') return a === 'nochmal' ? { ok: true, obs: ['SELBST'] } : { ok: true };
      if (sub === 'karten') {
        if (a === task.solution) return { ok: true };
        const [id, gn] = String(a).split('|');
        return id !== task.data.id ? { ok: false, errorCode: 'WORT_VERWECHSELT' } : { ok: false, errorCode: 'ART_GENUS', data: { richtung: gn + '>' + e.genus } };
      }
      const m = /^\s*(der|die|das)\s+(.*)$/i.exec(String(a || '')), wort = (m ? m[2] : String(a || '')).trim();
      const gleich = Object.keys(WD()).find(x => x !== task.data.id && W(x).wortart === 'nomen' && W(x).bild && W(x).bild === e.bild && W(x).wort === wort);      // DaZ K3: gleiches Bild (der Lehrer / die Lehrerin) – auch richtig
      if (gleich && (!m || { der: 'm', die: 'f', das: 'n' }[m[1].toLowerCase()] === W(gleich).genus)) return { ok: true };
      const r = LA.schreibcheck.pruefe(wort, e.wort);
      if (!r.ok) return { ok: false, errorCode: r.codes[0] || 'RS_LAUT_FEHLT', stellen: r.stellen };
      const gn = m && { der: 'm', die: 'f', das: 'n' }[m[1].toLowerCase()];
      if (gn && gn !== e.genus) return { ok: false, errorCode: 'ART_GENUS', data: { richtung: gn + '>' + e.genus } };
      return { ok: true };
    },
    render(stage, task) { cur.bildEl = grossesBild(task.data.id); stage.append(cur.bildEl); },
    input(entry, task, submit, ctx) {
      const sub = task.data.sub, id = task.data.id;
      if (sub === 'karten') return bildKnoepfe(entry, task.data.choices, submit, { inhalt: c => textKnopf(kartenText(c), 'art-' + c.split('|')[1]), aria: kartenText });
      if (sub === 'selbst') {
        const box = h('div', { class: 'selbst-box' });
        const auf = h('button', { type: 'button', class: 'btn btn-primary', text: t('btn.aufdecken'), onclick: () => {
          auf.remove();
          box.append(leseWort(id, ctx));
          if (stimme()) ctx.speech.speak(label(id));
          cur.selbst = [['gut', '☺', t('btn.gewusst')], ['nochmal', '↻', t('btn.nochmalsagen')]].map(([v, sym, txt]) =>
            h('button', { type: 'button', class: 'btn selbst-' + v, 'aria-label': txt, onclick: () => submit(v) }, h('span', { class: 'selbst-sym', 'aria-hidden': 'true', text: sym }), ' ', txt));
          box.append(h('div', { class: 'selbst-knoepfe' }, cur.selbst));
        } });
        box.append(auf);
        entry.append(box);
        return { lock: () => { auf.disabled = true; (cur.selbst || []).forEach(b => { b.disabled = true; }); }, solution: () => {} };
      }
      const box = h('div', { class: 'merk-box' });
      cur.art = null;
      const arts = h('div', { class: 'art-knoepfe' }, GENUS.map(gn => h('button', { type: 'button', class: 'btn art-knopf art-' + gn, 'data-genus': gn, text: LA.grammatik.artikel(gn, 'nom', 'best'),
        onclick: ev => { cur.art = gn; ev.currentTarget.blur(); arts.querySelectorAll('button').forEach(b => b.classList.toggle('is-active', b === ev.currentTarget)); } })));
      box.append(arts);
      cur.kb = new LA.Keyboard(box, { layout: 'abc', maxLen: W(id).wort.length + 6,
        onOk: tx => { if (tx) submit((cur.art ? LA.grammatik.artikel(cur.art, 'nom', 'best') + ' ' : '') + tx); } });
      ctx.onLeave(() => cur.kb && cur.kb.destroy());
      entry.append(box);
      return {
        mark: k => { cur.kb.mark(k); if (k === 'again' && cur.stellen) cur.kb.markStellen(cur.stellen); },
        solution: () => { cur.kb.clear(); cur.kb.type(W(id).wort, true); cur.kb.mark(''); arts.querySelectorAll('button').forEach(b => b.classList.toggle('is-active', b.dataset.genus === W(id).genus)); },
        lock: () => { cur.kb.lock(); arts.querySelectorAll('button').forEach(b => { b.disabled = true; }); }
      };
    },
    hint(hint, task) { if (hint.action === 'h1' && task.data.sub === 'karten') aufZwei(task); }
  };

  /* 9 Der, die oder das? – Wort in die Garage; N2 zu 30 % ein/eine. */
  const GARAGEN = { best: ['m', 'f', 'n'], unbest: ['ein', 'eine'] };
  const SYM = { m: '●', f: '▲', n: '■', ein: '', eine: '' };
  FORMEN.artikel = {
    passt: nomenEinzahl,
    make(id, lp, rng, level, opt) {
      const e = W(id), sub = (opt && opt.sub) || (lp === 'S' && !e.nurEinzahl && !(KISTE.ohneMehrzahl || []).includes(id) && rng.next() < 0.3 ? 'unbest' : 'best');      // DaZ K7: nie „ein Wasser“; Final K15: nurEinzahl nie „ein Eis/ein Fieber/ein Mathe“
      const solution = sub === 'unbest' ? (e.genus === 'f' ? 'eine' : 'ein') : e.genus;
      return aufgabe('artikel', id, { prompt: t('p.artikel' + (sub === 'unbest' ? '.unbest' : '')), say: e.wort, spoken: t('p.artikel') + ' ' + e.wort, solution,
        key: 'artikel:' + id + ':' + sub, data: { id, sub, ablenker: [] }, hints: hinweise('artikel', id, t('h1.artikel')),
        praise: sub === 'unbest' ? t('ok.unbest', { np: LA.grammatik.artikel(e.genus, 'nom', 'unbest') + ' ' + e.wort }) : undefined });
    },
    check(task, a) {
      if (a === task.solution) return { ok: true };
      return task.data.sub === 'unbest' ? { ok: false, errorCode: 'ART_UNBEST' } : { ok: false, errorCode: 'ART_GENUS', data: { richtung: a + '>' + task.solution } };
    },
    render(stage, task, ctx) { cur.card = new LA.WordCard(stage, { id: task.data.id, artikel: false, rueckseite: false, silben: silbenModus(ctx) }); },
    input(entry, task, submit) {
      const e = W(task.data.id), zonen = GARAGEN[task.data.sub];
      const chip = h('div', { class: 'art-chip', 'aria-label': e.wort }, LA.symbol(e.bild, ''), h('span', { text: e.wort }));
      cur.garagen = {};
      const reihe = h('div', { class: 'garagen n' + zonen.length }, zonen.map(z => (cur.garagen[z] = h('div', { class: 'garage art-' + (GENUS.includes(z) ? z : 'unbest'), 'data-z': z, role: 'button', 'aria-label': t('garage.' + z) },
        h('span', { class: 'garage-dach', 'aria-hidden': 'true' }), h('span', { class: 'garage-art', text: t('garage.' + z) }), h('span', { class: 'garage-sym', 'aria-hidden': 'true', text: SYM[z] })))));
      entry.append(h('div', { class: 'art-pool' }, chip), reihe);
      cur.dz = new LA.DropZones(entry, { items: [{ id: 'w', el: chip }], zones: zonen.map(z => ({ id: z, el: cur.garagen[z] })), onDrop: (i, z) => { cur.lastZ = z; submit(z); } });
      return {
        mark: k => { if (k === 'ok') cur.garagen[cur.lastZ].classList.add('is-ok'); },
        retry: () => cur.dz.setValue({}),
        solution: tk => { Object.values(cur.garagen).forEach(gEl => { gEl.hidden = false; }); cur.dz.setValue({ w: tk.solution }); cur.garagen[tk.solution].classList.add('is-solution'); },
        lock: () => cur.dz.lock()
      };
    },
    hint(hint, task) {
      if (hint.action !== 'h1' || !cur.garagen || task.data.sub === 'unbest') return;
      const weg = GENUS.find(gn => gn !== task.solution && gn !== cur.lastZ) || GENUS.find(gn => gn !== task.solution);
      cur.garagen[weg].hidden = true;
    }
  };

  /* 6 Eins oder viele? – N1: hören/lesen (der Stift / die Stifte) → Einzel- oder Dreifachbild; N2: Mehrzahl bilden (Auswahl, Stufe „Alle Wörter“: Tastatur). */
  const OHNE_UML = s => s.replace(/[äöü]/g, c => ({ ä: 'a', ö: 'o', ü: 'u' }[c])).replace(/[ÄÖÜ]/g, c => ({ Ä: 'A', Ö: 'O', Ü: 'U' }[c]));
  /** Fehlercode einer Mehrzahlform (Anhang 1: PL_*). */
  function pluralFehler(a, e) {
    const z = e.plural;
    if (a === z) return null;
    if (a.toLowerCase() === z.toLowerCase()) return 'RS_GROSS';
    if (OHNE_UML(a) === OHNE_UML(z)) return 'PL_UMLAUT';
    const endung = e.plMuster.replace('¨', '').replace('0', '').replace('x', '');
    if (z !== e.wort && a.startsWith(z) && a.length > z.length) { const rest = a.slice(z.length); if (rest === 's' || (endung && rest === endung)) return 'PL_DOPPELT'; }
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
  /** Zwei typische Fehlformen: fehlender Umlaut, -s, falsche Endung, unveränderte Einzahl – nie die richtige Form, jede mit PL_*-Code. */
  function fehlformen(e, rng) {
    const z = e.plural, out = [];
    const add = f => { if (f && f !== z && !out.includes(f) && /^PL_/.test(pluralFehler(f, e) || '')) out.push(f); };
    if (e.plMuster.includes('¨')) add(OHNE_UML(z));
    else if (/en$/.test(e.wort)) add(LA.grammatik.umlaut(e.wort));             // Schulränzen statt Schulranzen
    rng.shuffle(moeglicheEndungen(e.wort)).forEach(x => add(e.wort + x));
    add(e.wort);
    return out.slice(0, 2);
  }
  FORMEN.einsviele = {
    passt: mehrzahlBild,
    make(id, lp, rng, level, opt) {
      const e = W(id);
      if (lp === 'F') {
        const zahl = (opt && opt.zahl) || (rng.next() < 0.5 ? 'pl' : 'sg');
        const anderes = nimmAblenker(id, 1, rng, mehrzahlBild);
        const choices = rng.shuffle([id + '*1', id + '*3'].concat(anderes.flatMap(a => [a + '*1', a + '*3'])));
        const say = LA.woerter.label(id, zahl === 'pl' ? 'pl' : undefined);
        return aufgabe('einsviele', id, { prompt: t('p.einsviele'), say, spoken: t('p.einsviele') + ' ' + say, solution: id + (zahl === 'pl' ? '*3' : '*1'),
          key: 'einsviele:' + id + ':' + zahl, data: { id, zahl, sub: 'zeigen', choices, ablenker: anderes }, hints: hinweise('einsviele', id, t('h1.einsviele')),
          praise: zahl === 'pl' ? t('ok.pl', { label: say }) : undefined });
      }
      const tippen = istLetzteStufe(level || 1, lp) && NUR_BUCHSTABEN.test(e.plural);      // DaZ K6: „T-Shirts“ wählen statt tippen
      const data = { id, zahl: 'pl', sub: tippen ? 'tippen' : 'waehlen', ablenker: [] };
      if (!tippen) data.choices = rng.shuffle([e.plural].concat(fehlformen(e, rng)));
      return aufgabe('einsviele', id, { prompt: t('p.einsviele.bilden'), say: label(id), solution: e.plural, key: 'einsviele:' + id + ':bilden', data,
        hints: [{ stage: 1, text: t('h1.einsviele.bilden'), action: 'h1' }, { stage: 2, text: t('h2.pl', { label: LA.woerter.label(id, 'pl') }), action: 'h2' }],
        praise: t('ok.pl', { label: LA.woerter.label(id, 'pl') }) });
    },
    check(task, a) {
      if (task.data.sub === 'zeigen') return pruefeBildZahl(task, a);
      const code = pluralFehler(String(a || '').trim(), W(task.data.id));
      return code ? { ok: false, errorCode: code } : { ok: true };
    },
    render(stage, task, ctx) {
      const id = task.data.id;
      if (task.data.sub === 'zeigen') return hoerOderLies(stage, task, ctx, t('p.einsviele.lesen'), leseWort(id, ctx, task.data.zahl));
      const e = W(id);
      stage.append(h('div', { class: 'ev-paar' },
        h('div', { class: 'ev-eins' }, bildN(id, 1), leseWort(id, ctx)),
        h('div', { class: 'ev-viele' }, bildN(id, 3), h('div', { class: 'lese-wort' }, h('span', { class: 'art-pl', text: LA.grammatik.artikel('pl', 'nom', 'best') }), ' ', h('span', { class: 'ev-luecke', text: '?' })))));
      if (stimme() && !sprichtAuto()) ctx.speech.speak(label(id));
      cur.e = e;
    },
    input(entry, task, submit, ctx) {
      if (task.data.sub === 'zeigen') return bildZahlKnoepfe(entry, task, submit);
      if (task.data.sub === 'waehlen') return bildKnoepfe(entry, task.data.choices, submit, { inhalt: c => textKnopf(c), aria: c => c });
      const box = h('div', { class: 'merk-box' });
      cur.kb = new LA.Keyboard(box, { layout: 'abc', maxLen: W(task.data.id).plural.length + 6, onOk: tx => { if (tx) submit(tx); } });
      ctx.onLeave(() => cur.kb && cur.kb.destroy());
      entry.append(box);
      return { mark: k => cur.kb.mark(k), solution: tk => { cur.kb.clear(); cur.kb.type(tk.solution, true); cur.kb.mark(''); }, lock: () => cur.kb.lock() };
    },
    hint(hint, task, ctx) {
      if (hint.action !== 'h1') return;
      if (task.data.sub === 'zeigen') { aufZwei(task); if (stimme()) ctx.speech.speak(task.say); }
      if (task.data.sub === 'waehlen') aufZwei(task);
    }
  };

  /* 10 Merkwort: anschauen, abdecken, schreiben (Tastatur nach Einstellung: N1 Anlauttabelle oder ABC, N2 ABC; „nur Großbuchstaben“). */
  const NUR_BUCHSTABEN = /^[A-Za-zÄÖÜäöüß]+$/;
  const gross = () => !!appSet().gross;
  FORMEN.merkwort = {
    passt: id => NUR_BUCHSTABEN.test(W(id).wort),
    make(id) { return aufgabe('merkwort', id, { prompt: t('p.merkwort'), spoken: t('p.merkwort') + ' ' + label(id), solution: gross() ? W(id).wort.toUpperCase() : W(id).wort, data: { id, ablenker: [] }, hints: hinweise('merkwort', id) }); },
    check(task, a) {
      const r = gross() ? LA.schreibcheck.pruefe(String(a || '').toUpperCase(), W(task.data.id).wort.toUpperCase()) : LA.schreibcheck.pruefe(String(a || ''), W(task.data.id).wort);
      return r.ok ? { ok: true } : { ok: false, errorCode: r.codes[0] || 'RS_LAUT_FEHLT', stellen: r.stellen };
    },
    render(stage, task, ctx) { cur.card = new LA.WordCard(stage, { id: task.data.id, rueckseite: false, silben: silbenModus(ctx) }); },
    input(entry, task, submit, ctx) {
      const e = W(task.data.id), lp = ctx.lp;
      const box = h('div', { class: 'merk-box' });
      const go = h('button', { type: 'button', class: 'btn btn-primary merk-go', text: t('btn.gemerkt'), onclick: () => {
        cur.card.cover(true);
        cur.stage = ctx.stage; if (cur.stage) cur.stage.classList.add('is-schreiben');
        setPrompt(t('p.merkwort.schreiben'));
        go.remove();
        const layout = lp === 'F' && appSet().tastatur !== 'abc' ? 'anlaut' : 'abc';
        cur.kb = new LA.Keyboard(box, { layout, gross: gross() ? 'immer' : 'auto', ersterGross: !gross() && e.wortart === 'nomen' && lp === 'F', maxLen: e.wort.length + 6, onOk: tx => { if (tx) submit(tx); } });
        ctx.onLeave(() => cur.kb && cur.kb.destroy());
      } });
      box.append(go);
      entry.append(box);
      return {
        mark: k => { if (!cur.kb) return; cur.kb.mark(k); if (k === 'again' && cur.stellen) cur.kb.markStellen(cur.stellen); },
        solution: tk => { cur.card.cover(false); if (cur.kb) { cur.kb.clear(); cur.kb.type(tk.solution, true); cur.kb.mark(''); } },
        lock: () => { if (cur.kb) cur.kb.lock(); go.disabled = true; }
      };
    },
    hint(hint, task, ctx) { if (hint.action === 'h1' && cur.card && cur.kb) LA.Cover.flash(cur.card, 1500, ctx.onLeave); }
  };

  /* 11 Silben und Laute: im Wechsel Silben zählen (1–4), Anlaut hören (Buchstabe aus 3), Wort aus Silbenkarten legen. */
  const ANLAUTE = ['A', 'B', 'D', 'E', 'F', 'G', 'H', 'K', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'W', 'Z', 'Sch', 'Ei', 'Au'];
  const wechsel = new WeakMap();
  FORMEN.silben = {
    make(id, lp, rng, level, opt) {
      const e = W(id), mehr = e.silben.length > 1;
      let sub = opt && opt.sub;
      if (!sub) { const i = wechsel.get(rng) || 0; wechsel.set(rng, i + 1); sub = ['zahl', 'anlaut', 'legen'][i % 3]; }
      if (sub === 'legen' && !mehr) sub = 'zahl';
      const base = { data: { id, sub, ablenker: [] }, key: 'silben:' + id + ':' + sub, hints: hinweise('silben', id, t('h1.silben.' + sub)) };
      if (sub === 'zahl') return aufgabe('silben', id, Object.assign(base, { prompt: t('p.silben.zahl'), solution: e.silben.length, data: Object.assign(base.data, { choices: [0, 1, 2, 3].map(i => Math.max(1, e.silben.length - 3) + i) }) }));      // DaZ K3: vier Zahlen mit der Lösung (Se-kre-ta-ri-at → 2–5)
      if (sub === 'anlaut') {
        const sol = anlautVon(e), andere = rng.shuffle(ANLAUTE.filter(x => x !== sol && x[0] !== sol[0])).slice(0, 2);
        return aufgabe('silben', id, Object.assign(base, { prompt: t('p.silben.anlaut'), solution: sol, data: Object.assign(base.data, { choices: rng.shuffle([sol].concat(andere)) }) }));
      }
      return aufgabe('silben', id, Object.assign(base, { prompt: t('p.silben.legen'), solution: e.wort, data: Object.assign(base.data, { seed: Math.floor(rng.next() * 1e6) }) }));
    },
    check(task, a) {
      if (String(a) === String(task.solution)) return { ok: true };
      return { ok: false, errorCode: task.data.sub === 'legen' ? 'RS_DREHER' : 'RS_LAUT_FEHLT' };
    },
    render(stage, task, ctx) {
      stage.append(grossesBild(task.data.id));
      if (stimme()) {
        const b = h('button', { type: 'button', class: 'btn hoer-btn klein', 'aria-label': t('btn.nochmal'), onclick: () => ctx.speech.speak(label(task.data.id)) });
        b.innerHTML = LA.icon('speaker');
        stage.append(b);
        if (!sprichtAuto()) ctx.speech.speak(label(task.data.id));
      }
    },
    input(entry, task, submit) {
      const sub = task.data.sub, e = W(task.data.id);
      if (sub === 'zahl') return bildKnoepfe(entry, task.data.choices, n => submit(Number(n)), { inhalt: n => h('span', { class: 'silb-zahl' }, h('span', { class: 'silb-punkte', 'aria-hidden': 'true', text: '●'.repeat(n) }), h('b', { text: String(n) })), aria: n => String(n) });
      if (sub === 'anlaut') return bildKnoepfe(entry, task.data.choices, submit, { inhalt: c => textKnopf(c, 'gross'), aria: c => c });
      cur.ss = new LA.SentenceStrip(entry, { karten: e.silben.map(s => ({ text: s, rolle: 'silbe' })), platz2: false, seed: task.data.seed,
        onChange: order => { if (order) submit(order.map(i => e.silben[i]).join('')); } });
      return {
        retry: () => cur.ss.setValue([]),
        solution: () => cur.ss.setValue(e.silben.map((s, i) => i)),
        lock: () => cur.ss.lock()
      };
    },
    hint(hint, task, ctx) {
      if (hint.action !== 'h1') return;
      if (task.data.sub === 'legen') { if (cur.ss) cur.ss.setValue([0]); }
      else if (task.data.sub === 'anlaut') aufZwei(task);
      ctx.speech.speakSlow(W(task.data.id).silben);
    }
  };

  /* 12 Wort-Blitz (N2, mit Zeit): Bild 1 Sekunde, dann Wort aus 4. */
  FORMEN.blitz = {
    make(id, lp, rng) {
      const abl = K.ablenker(id, 3, rng);
      return aufgabe('blitz', id, { prompt: t('p.blitz'), solution: id, data: { id, choices: rng.shuffle([id].concat(abl)), ablenker: abl }, hints: hinweise('blitz', id) });
    },
    check: (task, a) => (a === task.solution ? { ok: true } : { ok: false, errorCode: 'WORT_VERWECHSELT' }),
    render(stage, task, ctx) {
      const bild = grossesBild(task.data.id);
      stage.append(bild);
      const tm = setTimeout(() => bild.classList.add('is-weg'), 1000);
      if (ctx.onLeave) ctx.onLeave(() => clearTimeout(tm));
      cur.bildEl = bild;
    },
    input: (entry, task, submit) => bildKnoepfe(entry, task.data.choices, submit, { inhalt: id => textKnopf(label(id)), aria: id => label(id) }),
    hint(hint) { if (hint.action === 'h1' && cur.bildEl) { cur.bildEl.classList.remove('is-weg'); aufZwei(cur.task); } }
  };

  /* ---------- Leitner fortschreiben (nur bei abgeschlossener Aufgabe) ---------- */
  function onResult(task, res) {
    if (res.check && res.check.stellen) cur.stellen = res.check.stellen;
    if (res.result !== 'ok' && res.result !== 'solution') return;
    const s = LA.shell && LA.shell.session;
    if (!s || !s.pdata || !task.w) return;
    const L = new LA.engine.Leitner(s.pdata.leitner), st = LA.shell.round && LA.shell.round.st;
    const selbst = res.check && (res.check.obs || []).includes('SELBST');             // „nochmal“ in der Selbsteinschätzung: kein Fehler, aber nicht gewusst
    L.answer(task.w, res.result === 'ok' && !selbst && !(st && st.hint > 0), true, LA.engine.Leitner.day());
    s.pdata.leitner = L.toJSON();
    LA.shell.save();
  }

  /* ---------- Satzübungen: Sätze aus den Vorlagen der Inhaltsdatei (grammatik.satz) ---------- */
  const G = LA.grammatik, KI = LA.kisteInhalt;
  const WD = () => LA.data.woerter;
  const satzCache = {};
  const szeneDinge = () => (KISTE.szene && KISTE.szene.dinge) || [];
  const szeneOrte = () => ((KISTE.szene && KISTE.szene.orte) || []).map(o => o.id);
  /** Alle Sätze eines Felds (aussagen, luecken, satzbau, anweisungen) für einen Lernweg: [{ v, b }], nur erlaubte Wörter des Lernwegs. */
  function saetzeFuer(feld, lp, ohneAbwahl) {
    const s0 = appSet(), key = feld + '|' + lp + '|' + (ohneAbwahl ? '*' : (s0.woerterAus || []).join(',') + '|' + (s0.gruppenAus || []).join(','));
    if (satzCache[key]) return satzCache[key];
    const pool = ohneAbwahl ? KISTE.pakete[NIV[lp]].flat() : K.pool(lp), ids = Object.keys(WD()).filter(ohneAbwahl ? id => !!W(id) : K.erlaubt), out = [];
    for (const vid of (KISTE[feld] || {})[NIV[lp]] || []) {
      const v = KI.vorlage(KISTE.vorlagen.find(x => x.id === vid), KISTE, WD());
      for (const b of G.belegungen(v, ids, WD())) {
        if (!pool.includes(b.n)) continue;
        if (feld === 'anweisungen' && (!szeneDinge().includes(b.n) || (b.o && !szeneOrte().includes(b.o)))) continue;    // ausführbar in der Szene
        if (feld === 'luecken' && verschmolzen(v, b)) continue;                    // „ins Heft“: Artikel steckt in der Präposition → keine Lücke
        out.push({ v, b });
      }
    }
    if (!out.length && !ohneAbwahl) return (satzCache[key] = saetzeFuer(feld, lp, true));     // nach Abwahl kein Satz mehr → Abwahl greift hier nicht
    return (satzCache[key] = out);
  }
  /** Gesuchtes Wort mit Präposition, die mit dem Artikel verschmilzt (im, ins, zum …)? */
  function verschmolzen(v, b) {
    const i = v.teile.findIndex(x => x.slot === 'n'), t0 = v.teile[i];
    return !!(t0 && t0.praep && !G.satz(v, b, WD()).karten[i].text.startsWith(t0.praep + ' '));
  }
  const hatSatz = feld => (id, lp) => saetzeFuer(feld, lp || 'S').some(e => e.b.n === id);
  /** Satz zu einem Wort (opt.vorlage / opt.belegung legen fest). */
  function satzZu(feld, id, lp, rng, opt) {
    let alle = saetzeFuer(feld, lp);
    if (!alle.length) alle = saetzeFuer(feld, lp === 'F' ? 'S' : 'F');      // DaZ K3: kein Satz für den Lernweg (Lies und mach ohne N1, Link mit modus) → anderer Lernweg statt Absturz
    let kand = alle.filter(e => e.b.n === id && (!opt || !opt.vorlage || e.v.id === opt.vorlage));
    if (opt && opt.belegung) kand = kand.filter(e => Object.keys(opt.belegung).every(k => e.b[k] === opt.belegung[k]));
    if (!kand.length && opt && opt.vorlage) {                 // Test/Vorgabe: Vorlage auch außerhalb der Liste des Lernwegs
      const v = KI.vorlage(KISTE.vorlagen.find(x => x.id === opt.vorlage), KISTE, WD());
      kand = G.belegungen(v, Object.keys(WD()), WD()).filter(b => b.n === id && (!opt.belegung || Object.keys(opt.belegung).every(k => b[k] === opt.belegung[k]))).map(b => ({ v, b }));
    }
    if (!kand.length) kand = alle.length ? alle : [];
    const e = rng.pick(kand);
    return { v: e.v, b: e.b, s: G.satz(e.v, e.b, WD()) };
  }
  const satzDaten = (e, extra) => Object.assign({ vor: e.s.vor || null, id: e.b.n, vorlage: e.v.id, belegung: e.b, karten: e.s.karten, satz: e.s.text, typ: e.s.typ, ende: e.s.ende, ablenker: [] }, extra);
  /** Satz als Text mit hervorhebbaren Satzgliedern (Lücke: index der leeren Karte). */
  function satzZeile(karten, ende, luecke, vor) {
    const z = h('div', { class: 'satz-zeile' });
    karten.forEach((k, i) => {
      const txt = i === 0 ? k.text.charAt(0).toUpperCase() + k.text.slice(1) : k.text;
      if (i === luecke && vor) z.append(h('span', { class: 'satz-glied', text: i === 0 ? vor.charAt(0).toUpperCase() + vor.slice(1) : vor }), document.createTextNode(' '));
      if (i === luecke) { z.append(h('span', { class: 'satz-luecke', 'aria-label': 'Lücke', text: ' ' })); const m = /[,;:]$/.exec(k.text); if (m) z.append(document.createTextNode(m[0])); }      // Satzzeichen der Karte bleibt nach der Lücke
      else z.append(h('span', { class: 'satz-glied' + (k.slot === 'n' ? ' is-wort' : ''), text: txt }));
      z.append(document.createTextNode(i < karten.length - 1 ? ' ' : ''));
    });
    z.append(document.createTextNode(ende));
    return z;
  }
  const sprichSatz = (ctx, text) => { if (stimme()) ctx.speech.speak(text); };

  /* 7 Stimmt das? Bild (bzw. Dreifach-Bild) und Satz → ja / nein, zur Hälfte stimmt es. */
  FORMEN.stimmt = {
    passt: hatSatz('aussagen'),
    make(id, lp, rng, level, opt) {
      const e = satzZu('aussagen', id, lp, rng, opt), n = e.b.n, idx = e.v.teile.findIndex(x => x.slot === 'n'), zahl = e.v.teile[idx].zahl === 'pl' ? 'pl' : 'sg';
      let stimmt = opt && 'stimmt' in opt ? opt.stimmt : rng.next() < 0.5;
      const inVorlage = G.belegungen(e.v, Object.keys(WD()).filter(K.erlaubt), WD()).filter(b => b.n !== n && Object.keys(e.b).every(k => k === 'n' || b[k] === e.b[k])).map(b => b.n);
      const imLp = inVorlage.filter(x => K.pool(lp).includes(x)), passend = imLp.length ? imLp : inVorlage.filter(x => K.pool('S').includes(x));      // falsches Bild ergibt in der Vorlage einen gültigen Satz (Tipp nennt ihn)
      const andere = stimmt ? [] : K.ablenker(n, 1, rng, passend).filter(x => zahl !== 'pl' || mehrzahlBild(x));
      if (!andere.length) stimmt = true;
      const bild = stimmt ? n : andere[0];
      const richtig = G.satz(e.v, Object.assign({}, e.b, { n: bild }), WD()).text;
      return aufgabe('stimmt', n, { prompt: t('p.stimmt'), say: e.s.text, solution: stimmt ? 'ja' : 'nein', key: 'stimmt:' + e.s.text + ':' + bild,
        data: satzDaten(e, { bild, zahl, stimmt, ablenker: andere.slice(0, stimmt ? 0 : 1) }),
        hints: [{ stage: 1, text: t('h1.stimmt'), action: 'h1' }, { stage: 2, text: t(stimmt ? 'h2.stimmt.ja' : 'h2.stimmt.nein', { satz: richtig }), action: 'h2' }],
        praise: t('ok.satz', { satz: richtig }) });
    },
    check: (task, a) => (a === task.solution ? { ok: true } : { ok: false, errorCode: 'LV_LOKAL' }),
    render(stage, task, ctx) {
      stage.append(h('div', { class: 'stimmt-box' }, h('div', { class: 'kiste-bild' }, bildN(task.data.bild, task.data.zahl === 'pl' ? 3 : 1)), cur.zeile = satzZeile(task.data.karten, task.data.ende)));
    },
    input(entry, task, submit) {
      return bildKnoepfe(entry, ['ja', 'nein'], submit, { inhalt: v => h('span', { class: 'jn-knopf jn-' + v }, h('span', { class: 'jn-sym', 'aria-hidden': 'true', text: v === 'ja' ? '✓' : '✗' }), t('btn.' + v)), aria: v => t('btn.' + v) });
    },
    hint(hint, task, ctx) {
      if (hint.action !== 'h1') return;
      sprichSatz(ctx, task.data.satz);
      if (cur.zeile) cur.zeile.querySelectorAll('.is-wort').forEach(el => el.classList.add('is-hl'));
    }
  };

  /* 13 Lückensatz: Nominalgruppe fehlt – N1 drei Karten, N2 Artikel-Knopf + Tastatur. */
  const GN = ['m', 'f', 'n'];
  const ohneGross = s => s.charAt(0).toLowerCase() + s.slice(1);
  const gross1 = s => s.charAt(0).toUpperCase() + s.slice(1);
  const ohnePraefix = e => (e.trennbar ? e.wort.slice(e.trennbar.length) : e.wort);
  /** Lückensatz mit Verb, Adjektiv oder Funktionswort (K0: „___ das Bild an.“, K1: „Ich bin ___.“): gesucht ist die Karte des Worts;
      N1 drei Karten (Verb: Lösung, anderes Verb, Infinitiv; sonst: Lösung und zwei Wörter gleicher Wortart), N2 tippen. */
  function lueckeWort(e, lp, rng) {
    const n = e.b.n, ew = W(n), idx = e.v.teile.findIndex(x => x.slot === 'n'), verb = ew.wortart === 'verb';
    const zeichen = e.v.teile[idx].zeichen || '';                // „___, Lea!“: Komma bleibt im Satz, nicht in der Lücke
    const form = x => { const y = zeichen && x.endsWith(zeichen) ? x.slice(0, -zeichen.length) : x; return idx === 0 ? gross1(y) : y; };
    const solution = form(e.s.karten[idx].text);
    const data = satzDaten(e, { idx, verb: true, zeichen: zeichen || null, inf: verb ? form(ohnePraefix(ew)) : null });
    if (lp === 'F') {
      const nur = !verb && Array.isArray((e.v.slots.n || {}).nur) ? e.v.slots.n.nur : null;      // DaZ K11: zuerst Wörter der Slot-Liste („Der Ball ist ___.“: Farben, nicht „groß“)
      const andere = nur ? [...new Set(K.ablenker(n, 6, rng, nur).concat(K.ablenker(n, 6, rng)))] : K.ablenker(n, 6, rng);
      if (verb) andere.sort((a, b) => (!!W(b).trennbar - !!W(a).trennbar) || (W(b).trennbar === ew.trennbar) - (W(a).trennbar === ew.trennbar));
      const choices = [solution];
      data.ablenker = [];
      for (const a of andere) {
        if (choices.length >= (verb ? 2 : 3)) break;
        const x = form(G.satz(e.v, Object.assign({}, e.b, { n: a }), WD()).karten[idx].text);
        if (!choices.includes(x) && x !== data.inf) { choices.push(x); data.ablenker.push(a); }
      }
      if (verb && data.inf !== solution) choices.push(data.inf);
      data.choices = rng.shuffle(choices);
    } else data.sub = 'tippen';
    return aufgabe('luecke', n, { prompt: t('p.luecke.verb' + (lp === 'F' ? '' : '.tippen')), say: e.s.text, solution, key: 'luecke:' + e.s.text, data,
      hints: [{ stage: 1, text: t(verb ? 'h1.luecke.verb' : 'h1.luecke.wort'), action: 'h1' }, { stage: 2, text: t('h2.satz', { satz: e.s.text }), action: 'h2' }], praise: t('ok.satz', { satz: e.s.text }) });
  }
  function pruefeVerb(task, a) {
    const ant = String(a || '').trim(), sol = task.solution;
    if (ant === sol) return { ok: true };
    const low = ant.toLowerCase(), wa = W(task.data.id).wortart;
    if (task.data.inf && low === task.data.inf.toLowerCase()) return { ok: false, errorCode: 'KONJ_INF' };
    const anderes = Object.keys(WD()).find(x => x !== task.data.id && WD()[x].wortart === wa
      && [ohnePraefix(WD()[x]), String(WD()[x].imperativ || '').split(' ')[0], ...(WD()[x].praesens || [])].some(f => f && f.toLowerCase() === low));
    if (anderes) return { ok: false, errorCode: 'WORT_VERWECHSELT' };
    const r = LA.schreibcheck.pruefe(ant, sol);
    return { ok: false, errorCode: r.codes[0] || 'RS_LAUT_FEHLT', stellen: r.stellen };
  }
  /** DaZ K5: Wörter für falsche Antworten im Lückensatz – die erlaubten Wörter der Vorlage; reichen sie nicht (z. B. nur „Auge“),
      alle Wörter, die die Kiste in derselben Zahl einsetzt. null = Vorlage ohne feste Liste (wie bisher alle Kistenwörter). */
  function lueckePool(v, n, tl) {
    const nur = v.slots.n && v.slots.n.nur;
    if (!Array.isArray(nur)) return null;
    const ohne = (KISTE.vorlagen.find(w => w.id === v.id) || { slots: {} }).slots.n;      // DaZ K4: „ohne“ der Inhaltsdatei gilt auch für falsche Karten (nie „Das ist Eltern.“)
    const p = nur.filter(x => x !== n && K.erlaubt(x) && !((ohne && ohne.ohne) || []).includes(x));
    if (p.length >= 2) return p;
    const zahl = tl.zahl === 'pl';
    return [...new Set(KISTE.vorlagen.flatMap(w => w.teile.filter(x => x.slot && (x.zahl === 'pl') === zahl && Array.isArray((w.slots[x.slot] || {}).nur) && (w.slots[x.slot].wortart || 'nomen') === 'nomen')
      .flatMap(x => w.slots[x.slot].nur)))].filter(x => x !== n && K.erlaubt(x) && W(x) && W(x).wortart === 'nomen');
  }
  FORMEN.luecke = {
    passt: hatSatz('luecken'),
    make(id, lp, rng, level, opt) {
      const e = satzZu('luecken', id, lp, rng, opt), n = e.b.n, ew = W(n);
      if (ew.wortart !== 'nomen') return lueckeWort(e, lp, rng);
      const idx = e.v.teile.findIndex(x => x.slot === 'n'), teil = e.v.teile[idx];
      const tl = { kasus: teil.kasus || 'nom', art: teil.art || 'best', zahl: teil.zahl || 'sg', zahlwort: teil.zahlwort || null, praep: teil.praep || null };
      const ohneP = x => (tl.praep && x.startsWith(tl.praep + ' ') ? x.slice(tl.praep.length + 1) : x);       // Präposition bleibt im Satz stehen (K0: „Zeige auf ___.“)
      const solution = ohneP(e.s.karten[idx].text);
      const data = satzDaten(e, { idx, teil: tl });
      let formen = '';
      const nurWort = tl.art === 'ohne' && !tl.zahlwort;                     // DaZ K3: Fach ohne Artikel („Wir haben ___.“) – weder Artikel noch Mehrzahl
      if (nurWort) formen = t('h1.luecke.wort');
      else if (tl.art === 'ohne') formen = t('h1.luecke.pl', { zahlwort: tl.zahlwort });
      else if (tl.zahl === 'pl') formen = t('h1.luecke.plArt', { art: G.artikel('pl', tl.kasus, tl.art) });      // DaZ K5: „mit den Augen“, „meine Hände“ – Mehrzahl-Artikel statt der/die/das
      else formen = t('h1.luecke', { formen: GN.map(gn => G.artikel(gn, tl.kasus, tl.art) + ' ' + { m: '●', f: '▲', n: '■' }[gn]).join('  ·  ') });
      const karten = lp === 'F' || !/^[A-Za-zÄÖÜäöüß ]+$/.test(solution);      // DaZ K6: „das T-Shirt“ nicht tippbar → Karten
      if (karten) {
        const pool = lueckePool(e.v, n, tl);                               // DaZ K5: falsche Antworten nur aus Wörtern, die die Vorlage erlaubt (nie „zwei Münder“)
        const andere = (pool ? K.ablenker(n, 3, rng, pool) : K.ablenker(n, 3, rng)).filter(x => !(tl.zahl === 'pl' && !mitMehrzahl(x)));
        const choices = [solution];
        if (andere[0]) choices.push(ohneP(G.satz(e.v, Object.assign({}, e.b, { n: andere[0] }), WD()).karten[idx].text));
        let falsch;
        if (tl.art === 'ohne') falsch = (tl.zahlwort ? tl.zahlwort + ' ' : '') + ew.wort;
        else if (tl.zahl === 'pl') falsch = G.np(ew, { kasus: tl.kasus, art: tl.art, zahl: 'sg' });      // DaZ K5: Einzahl statt Mehrzahl („mit dem Auge“)
        else if (tl.kasus === 'akk' && ew.genus === 'm') falsch = G.np(ew, { kasus: 'nom', art: tl.art, zahl: tl.zahl });
        else falsch = GN.filter(gn => gn !== ew.genus).map(gn => G.np(Object.assign({}, ew, { genus: gn }), { kasus: tl.kasus, art: tl.art, zahl: tl.zahl })).find(x => x !== solution);
        if (falsch && !choices.includes(falsch)) choices.push(falsch);
        for (const a of andere.slice(1)) if (choices.length < 3) { const x = ohneP(G.satz(e.v, Object.assign({}, e.b, { n: a }), WD()).karten[idx].text); if (!choices.includes(x)) choices.push(x); }
        data.choices = rng.shuffle(choices);
        data.ablenker = andere.filter(a => choices.some(c => c.endsWith(' ' + W(a).wort) || c.endsWith(' ' + W(a).plural)));
      } else data.sub = 'tippen';
      return aufgabe('luecke', n, { prompt: t((nurWort ? 'p.luecke.verb' : 'p.luecke') + (karten ? '' : '.tippen')), say: e.s.text, solution, key: 'luecke:' + e.s.text, data,
        hints: [{ stage: 1, text: formen, action: 'h1' }, { stage: 2, text: t('h2.satz', { satz: e.s.text }), action: 'h2' }], praise: t('ok.satz', { satz: e.s.text }) });
    },
    check(task, a) {
      if (task.data.verb) return pruefeVerb(task, a);
      const sol = task.solution, tl = task.data.teil, e = W(task.data.id);
      const ant = String(a || '').trim().replace(/\s+/g, ' ');
      if (ant === sol) return { ok: true };
      const soll = tl.zahl === 'pl' ? e.plural : e.wort;
      let art = null, nomen = ant;
      if (tl.art === 'ohne') { if (tl.zahlwort && ant.toLowerCase().startsWith(tl.zahlwort + ' ')) nomen = ant.slice(tl.zahlwort.length + 1); }
      else { const m = /^(\S+)\s+(.+)$/.exec(ant); if (m) { art = m[1].toLowerCase(); nomen = m[2]; } }
      if (nomen !== soll) {
        const anderes = Object.keys(WD()).find(x => x !== task.data.id && WD()[x].wortart === 'nomen' && [WD()[x].wort, WD()[x].plural].includes(nomen));
        if (anderes) return { ok: false, errorCode: 'WORT_VERWECHSELT' };
        if (tl.art === 'ohne' && nomen === e.wort && e.wort !== e.plural) return { ok: false, errorCode: 'ART_PL' };
        const r = LA.schreibcheck.pruefe(nomen, soll);
        return { ok: false, errorCode: r.codes[0] || 'RS_LAUT_FEHLT', stellen: r.stellen };
      }
      if (tl.art === 'ohne') return { ok: true };
      const sollArt = sol.split(' ')[0].toLowerCase();
      if (art === sollArt) return { ok: true };
      if (tl.zahl === 'pl') return { ok: false, errorCode: 'ART_PL' };      // DaZ K5: Einzahl-Artikel vor der Mehrzahl („meinen Füße“)
      if (tl.kasus === 'akk' && art === G.artikel(e.genus, 'nom', tl.art)) return { ok: false, errorCode: 'KASUS_AKK' };
      return { ok: false, errorCode: 'ART_GENUS' };
    },
    artikelKnoepfe(tl) {                                                     // DaZ K5: in der Mehrzahl auch den Mehrzahl-Artikel anbieten („den“, „meine“)
      const f = GN.map(gn => G.artikel(gn, tl.kasus, tl.art)).concat(GN.map(gn => G.artikel(gn, 'nom', tl.art)));
      return [...new Set(tl.zahl === 'pl' ? f.concat(G.artikel('pl', tl.kasus, tl.art)) : f)];
    },
    render(stage, task) {
      stage.append(h('div', { class: 'stimmt-box' }, grossesBild(task.data.id), cur.zeile = satzZeile(task.data.karten, task.data.ende, task.data.idx, task.data.teil && task.data.teil.praep)));
    },
    input(entry, task, submit, ctx) {
      const fuellen = txt => { const l = cur.zeile && cur.zeile.querySelector('.satz-luecke'); if (l) l.textContent = txt || ' '; };
      if (task.data.choices) {
        const k = bildKnoepfe(entry, task.data.choices, c => { fuellen(task.data.idx === 0 ? c.charAt(0).toUpperCase() + c.slice(1) : c); submit(c); }, { inhalt: c => textKnopf(c), aria: c => c });
        const sol = k.solution;
        k.solution = tk => { sol(tk); fuellen(tk.solution); };
        return k;
      }
      if (task.data.verb) {                             // Verb tippen: nur Tastatur
        const vb = h('div', { class: 'merk-box' });
        cur.kb = new LA.Keyboard(vb, { layout: 'abc', ersterGross: task.data.idx === 0, maxLen: task.solution.length + 6, onOk: tx => { if (tx) { fuellen(tx); submit(tx); } } });
        ctx.onLeave(() => cur.kb && cur.kb.destroy());
        entry.append(vb);
        return {
          mark: k => { cur.kb.mark(k); if (k === 'again' && cur.stellen) cur.kb.markStellen(cur.stellen); },
          solution: tk => { cur.kb.clear(); cur.kb.type(tk.solution, true); cur.kb.mark(''); fuellen(tk.solution); },
          lock: () => cur.kb.lock()
        };
      }
      const tl = task.data.teil, e = W(task.data.id), box = h('div', { class: 'merk-box' });
      cur.art = null;
      let arts = null;
      if (tl.art !== 'ohne') {
        const formen = FORMEN.luecke.artikelKnoepfe(tl);
        arts = h('div', { class: 'art-knoepfe' }, formen.map(f => h('button', { type: 'button', class: 'btn art-knopf', 'data-art': f, text: f,
          onclick: ev => { cur.art = f; ev.currentTarget.blur(); arts.querySelectorAll('button').forEach(b => b.classList.toggle('is-active', b === ev.currentTarget)); fuellen(f + ' …'); } })));
        box.append(arts);
      } else box.append(h('div', { class: 'art-knoepfe' }, h('span', { class: 'luecke-zahl', text: tl.zahlwort || '' })));
      cur.kb = new LA.Keyboard(box, { layout: 'abc', maxLen: (tl.zahl === 'pl' ? e.plural : e.wort).length + 6, onOk: tx => {
        if (!tx) return;
        const ant = tl.art === 'ohne' ? (tl.zahlwort ? tl.zahlwort + ' ' : '') + tx : (cur.art ? cur.art + ' ' : '') + tx;
        fuellen(ant); submit(ant);
      } });
      ctx.onLeave(() => cur.kb && cur.kb.destroy());
      entry.append(box);
      return {
        mark: k => { cur.kb.mark(k); if (k === 'again' && cur.stellen) cur.kb.markStellen(cur.stellen); },
        solution: tk => { cur.kb.clear(); cur.kb.type(tk.solution.split(' ').slice(tl.art === 'ohne' && !tl.zahlwort ? 0 : 1).join(' '), true); cur.kb.mark(''); fuellen(tk.solution);
          if (arts) arts.querySelectorAll('button').forEach(b => b.classList.toggle('is-active', b.dataset.art === tk.solution.split(' ')[0])); },
        lock: () => { cur.kb.lock(); if (arts) arts.querySelectorAll('button').forEach(b => { b.disabled = true; }); }
      };
    },
    hint(hint, task) { if (hint.action === 'h1' && task.data.choices) aufZwei(task); }
  };

  /* 14 Sätze bauen: Satzstreifen mit den Satzgliedern; Prüfung der Verbstellung (grammatik.pruefeStellung). */
  FORMEN.saetze = {
    passt: hatSatz('satzbau'),
    make(id, lp, rng, level, opt) {
      const e = satzZu('satzbau', id, lp, rng, opt);
      return aufgabe('saetze', e.b.n, { prompt: t('p.saetze' + (e.s.typ === 'aussage' || e.s.typ === 'ns' ? '' : e.s.typ === 'imp' ? '.imp' : '.frage')), say: e.s.text, solution: e.s.karten.map((k, i) => i), key: 'saetze:' + e.s.text,
        data: satzDaten(e, { seed: Math.floor(rng.next() * 1e6) }),
        hints: [{ stage: 1, text: t({ jn: 'h1.saetze.jn', imp: 'h1.saetze.imp', ns: 'h1.saetze.ns' }[e.s.typ] || 'h1.saetze'), action: 'h1' }, { stage: 2, text: t('h2.satz', { satz: e.s.text }), action: 'h2' }],
        praise: t('ok.satz', { satz: e.s.text }) });
    },
    check(task, order) {
      const k = task.data.karten;
      if (!Array.isArray(order) || order.length !== k.length || new Set(order).size !== k.length) return { ok: false, errorCode: 'V2_FEHLT' };
      const r = G.pruefeStellung(k, order, task.data.typ);
      return r.ok ? { ok: true } : { ok: false, errorCode: r.errorCode || 'V2_FEHLT' };
    },
    brief: (order, task) => (Array.isArray(order) ? order.map(i => task.data.karten[i].text).join(' ') : String(order)),
    render(stage, task) { stage.append(task.data.vor ? h('div', { class: 'vor-box' }, grossesBild(task.data.id), h('p', { class: 'satz-vor', text: task.data.vor + ' …' })) : grossesBild(task.data.id)); },      // weil-Satz: Bild und Hauptsatz nebeneinander
    input(entry, task, submit) {
      const k = task.data.karten, typ = task.data.typ;
      cur.ss = new LA.SentenceStrip(entry, { karten: k.map(x => ({ text: x.text, rolle: x.rolle })), satzzeichen: task.data.ende, platz2: typ === 'aussage' || typ === 'w',
        ende: k.some(x => x.rolle === 'verb2'), seed: task.data.seed, onChange: order => { if (order) submit(order); } });
      return { retry: () => cur.ss.setValue([]), solution: tk => cur.ss.setValue(tk.solution), lock: () => cur.ss.lock() };
    },
    hint(hint, task) {
      if (hint.action !== 'h1' || !cur.ss) return;
      cur.ss.setValue([]);
      cur.ss.highlightPlatz(task.data.typ === 'ns' ? task.data.karten.length : task.data.typ === 'jn' || task.data.typ === 'imp' ? 1 : 2);
      cur.ss.wackeln(task.data.karten.findIndex(x => x.rolle === 'verb'));
    }
  };

  /* 15 Lies und mach: Anweisung lesen, in der Szene ausführen (legen oder färben). */
  const FARBEN = ['blau', 'rot', 'gelb', 'grün'];
  FORMEN.liesmach = {
    passt: hatSatz('anweisungen'),
    make(id, lp, rng, level, opt) {
      const e = satzZu('anweisungen', id, lp, rng, opt), n = e.b.n;
      const bildVon = id => W(id).bild, nb = szeneDinge().filter(K.erlaubt).filter((id, i, a) => bildVon(id) !== bildVon(n) && a.findIndex(x => bildVon(x) === bildVon(id)) === i);      // DaZ K3: je Bild nur ein Ding (Lehrer/Lehrerin)
      const andere = K.ablenker(n, 3, rng, nb);
      const dinge = rng.shuffle([n].concat(andere));
      const solution = e.b.o ? { ding: n, ort: e.b.o } : { ding: n, farbe: e.b.f };
      return aufgabe('liesmach', n, { prompt: t('p.liesmach'), say: e.s.text, solution, key: 'liesmach:' + e.s.text,
        data: satzDaten(e, { dinge, ablenker: andere, sub: e.b.o ? 'legen' : 'malen' }),
        hints: [{ stage: 1, text: t('h1.liesmach'), action: 'h1' }, { stage: 2, text: t('h2.satz', { satz: e.s.text }), action: 'h2' }], praise: t('ok.liesmach') });
    },
    check(task, a) {
      const sol = task.solution;
      if (!a || a.ding !== sol.ding) return { ok: false, errorCode: 'WORT_VERWECHSELT' };
      if (sol.ort) return a.ort === sol.ort ? { ok: true } : { ok: false, errorCode: 'PRAEP_FALSCH' };
      return a.farbe === sol.farbe ? { ok: true } : { ok: false, errorCode: 'WORT_VERWECHSELT' };
    },
    brief: a => (a && typeof a === 'object' ? a.ding + '→' + (a.ort || a.farbe || '?') : String(a)),
    render(stage, task) { stage.append(cur.zeile = satzZeile(task.data.karten, task.data.ende)); },
    input(entry, task, submit) {
      const orte = KISTE.szene.orte.map(o => Object.assign({}, o, { bild: W(o.id) && W(o.id).bild, label: label(o.id) }));
      const dinge = task.data.dinge.map(id => ({ id, bild: W(id).bild, label: label(id) }));
      let vorher = {};
      cur.sz = new LA.Scene(entry, { orte, dinge, onChange: v => {
        if (task.data.sub !== 'legen') return;
        const ding = Object.keys(v).find(d => v[d] && v[d] !== vorher[d]);
        vorher = v;
        if (ding) submit({ ding, ort: v[ding] });
      } });
      if (task.data.sub === 'malen') {
        cur.gewaehlt = null;
        const waehle = ev => { const d = ev.target.closest('.sz-ding'); if (d) { cur.gewaehlt = d.dataset.id; cur.sz.highlight(d.dataset.id); } };      // DropZones unterdrückt click
        cur.sz.el.addEventListener('pointerdown', waehle, true);
        cur.sz.el.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') waehle(ev); }, true);
        cur.farben = h('div', { class: 'farb-knoepfe' }, FARBEN.map(f => h('button', { type: 'button', class: 'btn farb-knopf farbe-' + f, 'data-farbe': f, text: f,
          onclick: () => { if (!cur.gewaehlt) return; cur.sz.faerben(cur.gewaehlt, f); submit({ ding: cur.gewaehlt, farbe: f }); } })));
        entry.append(cur.farben);
      }
      return {
        retry: () => { vorher = {}; cur.sz.setValue({}); task.data.dinge.forEach(d => cur.sz.faerben(d, null)); },
        solution: tk => { if (tk.solution.ort) cur.sz.setValue({ [tk.solution.ding]: tk.solution.ort }); else cur.sz.faerben(tk.solution.ding, tk.solution.farbe); cur.sz.highlight(tk.solution.ort || tk.solution.ding); },
        lock: () => { cur.sz.lock(); if (cur.farben) cur.farben.querySelectorAll('button').forEach(b => { b.disabled = true; }); }
      };
    },
    hint(hint, task, ctx) {
      if (hint.action !== 'h1') return;
      sprichSatz(ctx, task.data.satz);
      if (cur.sz) cur.sz.highlight(task.solution.ort || task.solution.ding);
    }
  };

  /* 18 Mini-Aufgaben (K0): Anweisung lesen oder hören und auf einem Mini-Arbeitsblatt ausführen. Werkzeug wählen → Ziel antippen. */
  const AKTIONEN = { zeigen: '☝', ankreuzen: '✗', einkreisen: '◯', unterstreichen: '▁', verbinden: '⟷', ausmalen: '■' };
  const blattDinge = () => ((KISTE.blatt && KISTE.blatt.dinge) || []);
  /** Werkzeuge eines Lernwegs: alle Aktionen, die in seinen Mini-Aufgaben vorkommen (feste Reihenfolge). */
  const werkzeuge = lp => { const da = new Set(saetzeFuer('blatt', lp, true).map(e => e.b.n)); return Object.keys(AKTIONEN).filter(a => da.has(a)); };
  FORMEN.blatt = {
    passt: hatSatz('blatt'),
    make(id, lp, rng, level, opt) {
      let e = satzZu('blatt', id, lp, rng, opt);
      if (nichtleser() && e.b.n === 'verbinden') {          // Nichtleser: Wortzeile ist nur Text → kein Verbinden
        const andere = saetzeFuer('blatt', lp).filter(x => x.b.n !== 'verbinden');
        if (andere.length) { const x = rng.pick(andere); e = { v: x.v, b: x.b, s: G.satz(x.v, x.b, WD()) }; }
      }
      const aktion = e.b.n, ziel = e.b.d;
      const andere = K.ablenker(ziel, lp === 'F' ? 2 : 3, rng, blattDinge());
      const dinge = rng.shuffle([ziel].concat(andere)), bilder = rng.shuffle(dinge.slice());
      return aufgabe('blatt', aktion, { prompt: t('p.blatt'), say: e.s.text, solution: { aktion, ziel }, key: 'blatt:' + e.s.text,
        data: satzDaten(e, { aktion, ziel, dinge, bilder, werkzeuge: werkzeuge(lp), ablenker: andere }),
        hints: [{ stage: 1, text: t('h1.blatt'), action: 'h1' }, { stage: 2, text: t('h2.blatt', { satz: e.s.text }), action: 'h2' }], praise: t('ok.satz', { satz: e.s.text }) });
    },
    check(task, a) {
      const sol = task.solution;
      if (!a || a.aktion !== sol.aktion) return { ok: false, errorCode: 'WORT_VERWECHSELT', data: { richtung: (a && a.aktion) + '>' + sol.aktion } };
      if (a.ziel !== sol.ziel || (sol.aktion === 'verbinden' && a.bild !== sol.ziel)) return { ok: false, errorCode: 'LV_WORT' };
      return { ok: true };
    },
    brief: a => (a && typeof a === 'object' ? a.aktion + '→' + a.ziel + (a.bild ? '/' + a.bild : '') : String(a)),
    render(stage, task, ctx) {
      const box = h('div', { class: 'blatt-auftrag' });
      if (stimme()) {
        const b = h('button', { type: 'button', class: 'btn hoer-btn', 'aria-label': t('btn.nochmal'), onclick: () => ctx.speech.speak(task.data.satz) });
        b.innerHTML = LA.icon('speaker');
        box.append(b);
        if (!sprichtAuto()) ctx.speech.speak(task.data.satz);
      }
      box.append(cur.zeile = satzZeile(task.data.karten, task.data.ende));
      stage.append(box);
    },
    input(entry, task, submit, ctx) {
      const d = task.data;
      let wz = null, start = null;
      const verbunden = [];                                // [Wort-ID, Bild-ID] – Linien werden bei jeder Größenänderung neu gezeichnet
      const leiste = h('div', { class: 'blatt-werkzeuge', role: 'toolbar', 'aria-label': t('blatt.werkzeuge') });
      const knopf = {};
      for (const a of d.werkzeuge) {
        knopf[a] = h('button', { type: 'button', class: 'btn blatt-wz', 'data-aktion': a, 'aria-pressed': 'false', onclick: () => waehle(a) },
          h('span', { class: 'blatt-sym', 'aria-hidden': 'true', text: AKTIONEN[a] }), h('span', { class: 'blatt-wz-wort', text: W(a) ? W(a).wort : a }));
        leiste.append(knopf[a]);
      }
      const waehle = a => { wz = a; start = null; seite.querySelectorAll('.is-start').forEach(x => x.classList.remove('is-start')); Object.entries(knopf).forEach(([k, b]) => { b.setAttribute('aria-pressed', String(k === a)); b.classList.toggle('is-active', k === a); }); };
      const zeile = id => h('button', { type: 'button', class: 'blatt-zeile', 'data-id': id, 'aria-label': W(id).wort, onclick: ev => tippe(ev.currentTarget) },
        h('span', { class: 'blatt-kasten', 'aria-hidden': 'true' }), h('span', { class: 'blatt-wort', text: W(id).wort }));
      const bild = id => h('button', { type: 'button', class: 'blatt-bild', 'data-id': id, 'aria-label': t('blatt.bild', { wort: W(id).wort }), onclick: ev => tippe(ev.currentTarget) },
        LA.symbol(W(id).bild, ''), h('span', { class: 'blatt-kasten', 'aria-hidden': 'true' }));
      const linien = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      linien.setAttribute('class', 'blatt-linien'); linien.setAttribute('aria-hidden', 'true');
      const seite = h('div', { class: 'blatt-seite' }, h('div', { class: 'blatt-woerter' }, d.dinge.map(zeile)), linien, h('div', { class: 'blatt-bilder' }, d.bilder.map(bild)));
      const el = (art, id) => seite.querySelector('.blatt-' + art + '[data-id="' + id + '"]');
      /** Linie von der Wortzeile zum Bild (gemerkt, damit sie beim Drehen des Geräts mitwandert). */
      function linie(wid, bid) { verbunden.push([wid, bid]); zeichne(); }
      function zeichne() { linien.replaceChildren(); for (const [w, b] of verbunden) strich(w, b); }
      function strich(wid, bid) {
        const r0 = seite.getBoundingClientRect(), a = el('zeile', wid).getBoundingClientRect(), b = el('bild', bid).getBoundingClientRect();
        const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        [['x1', a.right - r0.left], ['y1', a.top + a.height / 2 - r0.top], ['x2', b.left - r0.left], ['y2', b.top + b.height / 2 - r0.top]].forEach(([k, v]) => l.setAttribute(k, String(Math.round(v))));
        linien.append(l);
      }
      /** Spur der Aktion auf dem Blatt (auch für die Lösung). */
      function markiere(a, ziel, tapEl) {
        if (a === 'ankreuzen') (tapEl || el('zeile', ziel)).classList.add('is-kreuz');
        else if (a === 'einkreisen') (tapEl || el('bild', ziel)).classList.add('is-kreis');
        else if (a === 'unterstreichen') el('zeile', ziel).classList.add('is-strich');
        else if (a === 'ausmalen') el('bild', ziel).classList.add('is-farbe');
        else if (a === 'zeigen') (tapEl || el('bild', ziel)).classList.add('is-gezeigt');
      }
      function tippe(t0) {
        if (gesperrt) return;
        const id = t0.dataset.id, istBild = t0.classList.contains('blatt-bild');
        if (!wz) { leiste.classList.remove('is-wackeln'); void leiste.offsetWidth; leiste.classList.add('is-wackeln'); return; }
        if (wz === 'verbinden') {
          if (!start || start.classList.contains('blatt-bild') === istBild) { seite.querySelectorAll('.is-start').forEach(x => x.classList.remove('is-start')); start = t0; t0.classList.add('is-start'); return; }
          const wid = istBild ? start.dataset.id : id, bid = istBild ? id : start.dataset.id;
          start.classList.remove('is-start'); start = null;
          linie(wid, bid);
          return submit({ aktion: 'verbinden', ziel: wid, bild: bid });
        }
        markiere(wz, id, t0);
        submit({ aktion: wz, ziel: id });
      }
      let gesperrt = false;
      const leeren = () => { seite.querySelectorAll('.is-kreuz,.is-kreis,.is-strich,.is-farbe,.is-gezeigt,.is-start,.is-solution').forEach(x => x.classList.remove('is-kreuz', 'is-kreis', 'is-strich', 'is-farbe', 'is-gezeigt', 'is-start', 'is-solution')); verbunden.length = 0; linien.replaceChildren(); start = null; };
      if (typeof ResizeObserver !== 'undefined') { const ro = new ResizeObserver(() => { if (verbunden.length) zeichne(); }); ro.observe(seite); if (ctx && ctx.onLeave) ctx.onLeave(() => ro.disconnect()); }
      cur.blatt = { leiste, knopf, seite };
      const auftrag = entry.closest('.round') && entry.closest('.round').querySelector('.blatt-auftrag');
      if (auftrag) auftrag.after(leiste);                // Werkzeuge unter der Anweisung (links bzw. oben), das Blatt rechts bzw. unten
      entry.append(h('div', { class: 'blatt' }, auftrag ? null : leiste, seite));
      return {
        retry: () => { leeren(); waehle(null); },
        solution: tk => { leeren(); waehle(tk.solution.aktion); if (tk.solution.aktion === 'verbinden') linie(tk.solution.ziel, tk.solution.ziel); else markiere(tk.solution.aktion, tk.solution.ziel);
          [el('zeile', tk.solution.ziel), el('bild', tk.solution.ziel)].forEach(x => x.classList.add('is-solution')); },
        lock: () => { gesperrt = true; leiste.querySelectorAll('button').forEach(b => { b.disabled = true; }); }
      };
    },
    hint(hint, task, ctx) {
      if (hint.action !== 'h1') return;
      sprichSatz(ctx, task.data.satz);
      const b = cur.blatt && cur.blatt.knopf[task.solution.aktion];
      if (b) { b.classList.remove('is-wackeln'); void b.offsetWidth; b.classList.add('is-wackeln', 'is-hl'); }
    }
  };

  /* 16 Kleiner Text: Leseansicht mit dem Kistentext, Fragen nacheinander (Runde = Fragen eines Texts). */
  const LV_CODE = { lokal: 'LV_LOKAL', global: 'LV_GLOBAL', schluss: 'LV_SCHLUSS' };
  const frageFolge = new WeakMap();
  FORMEN.text = {
    textFuer(level, lp) { const tx = KISTE.texte[NIV[lp]] || []; return tx[(Math.max(1, level) - 1) % tx.length]; },
    roundSize(level, lp) { const tx = FORMEN.text.textFuer(level, lp); return tx ? tx.fragen.length : 1; },
    generate(level, lp, rng) {
      const tx = FORMEN.text.textFuer(level, lp), i = frageFolge.get(rng) || 0;
      frageFolge.set(rng, i + 1);
      return FORMEN.text.frage(tx, i % tx.fragen.length, lp, rng);
    },
    frage(tx, i, lp, rng) {
      const f = tx.fragen[i], data = { text: tx.id, frage: i, sub: f.art, ablenker: [] };
      let solution;
      if (f.art === 'bild') { solution = f.richtig; data.choices = rng.shuffle(f.antworten.slice()); data.ablenker = f.antworten.filter(x => x !== f.richtig); }
      else if (f.art === 'auswahl') { solution = f.richtig; data.choices = rng.shuffle(f.antworten.map((a, k) => k)); }
      else if (f.art === 'rf') solution = f.richtig ? 'ja' : 'nein';
      else { solution = f.antworten.map((a, k) => k); data.seed = Math.floor(rng.next() * 1e6); }
      const loesung = f.art === 'bild' ? label(f.richtig) : f.art === 'auswahl' ? f.antworten[f.richtig] : f.art === 'rf' ? t(f.richtig ? 'btn.ja' : 'btn.nein') : f.antworten.join(' – ');
      return { key: 'text:' + tx.id + ':' + i, kind: 'text', answerType: 'component', wide: true, prompt: f.frage, say: f.frage, solution, data,
        meta: { competence: KOMPETENZ.text }, hints: [{ stage: 1, text: t('h1.text'), action: 'h1' }, { stage: 2, text: t('h2.text', { loesung }), action: 'h2' }], praise: t('ok.text') };
    },
    variant: (task, rng, lp) => FORMEN.text.frage((KISTE.texte[NIV[lp]] || []).find(x => x.id === task.data.text), task.data.frage, lp, rng),
    check(task, a) {
      if (String(a) === String(task.solution)) return { ok: true };
      const f = FORMEN.text._f(task);
      return { ok: false, errorCode: f.art === 'reihe' ? 'LV_REIHE' : LV_CODE[f.ebene] || 'LV_LOKAL' };
    },
    _f: task => Object.values(KISTE.texte).flat().find(x => x.id === task.data.text).fragen[task.data.frage],
    brief: a => String(a),
    render(stage, task, ctx) {
      const tx = Object.values(KISTE.texte).flat().find(x => x.id === task.data.text);
      cur.rd = new LA.Reader(stage, { saetze: tx.saetze, neu: tx.neu || {}, silben: ctx.lp === 'F' ? silbenModus(ctx) : null, onWortHilfe: () => { task.wh = (task.wh || 0) + 1; } });
      ctx.onLeave(() => cur.rd && cur.rd.destroy());
    },
    input(entry, task, submit) {
      const f = FORMEN.text._f(task), sub = task.data.sub;
      if (sub === 'bild') return bildKnoepfe(entry, task.data.choices, submit);
      if (sub === 'auswahl') return bildKnoepfe(entry, task.data.choices, k => submit(Number(k)), { inhalt: k => textKnopf(f.antworten[k], 'satz'), aria: k => f.antworten[k] });
      if (sub === 'rf') return bildKnoepfe(entry, ['ja', 'nein'], submit, { inhalt: v => h('span', { class: 'jn-knopf jn-' + v }, h('span', { class: 'jn-sym', 'aria-hidden': 'true', text: v === 'ja' ? '✓' : '✗' }), t(v === 'ja' ? 'btn.richtig' : 'btn.falsch')), aria: v => t(v === 'ja' ? 'btn.richtig' : 'btn.falsch') });
      cur.ss = new LA.SentenceStrip(entry, { karten: f.antworten.map(x => ({ text: x, rolle: 'satz' })), platz2: false, seed: task.data.seed, onChange: order => { if (order) submit(order); } });
      cur.ss.el.classList.add('ss-reihe-text');
      return { retry: () => cur.ss.setValue([]), solution: tk => cur.ss.setValue(tk.solution), lock: () => cur.ss.lock() };
    },
    hint(hint, task) {
      if (hint.action !== 'h1') return;
      if (cur.rd) cur.rd.markStelle(FORMEN.text._f(task).stelle);
      if (task.data.sub === 'bild' || task.data.sub === 'auswahl') aufZwei(task);
    }
  };

  /* 17 Was passt nicht? Vier Wörter, eines antippen, dann die Begründung wählen. */
  const pnFolge = new WeakMap();
  FORMEN.passtnicht = {
    liste(lp) {
      const alle = (KISTE.passtNicht || []).filter(p => p.niveau.includes(lp === 'F' ? 1 : 2)), l = alle.filter(p => p.woerter.every(K.erlaubt));
      return l.length ? l : alle;                       // alles abgewählt → Abwahl greift hier nicht (Übung bliebe leer)
    },
    generate(level, lp, rng) {
      const l = FORMEN.passtnicht.liste(lp);
      let q = pnFolge.get(rng);
      if (!q || !q.length) { q = rng.shuffle(l.map((p, i) => i)); pnFolge.set(rng, q); }
      let p = l[q.shift()];
      if (!p) { q = rng.shuffle(l.map((x, i) => i)); pnFolge.set(rng, q); p = l[q.shift()]; }      // Liste hat sich geändert (Abwahl)
      return FORMEN.passtnicht.aus(p, rng);
    },
    aus(p, rng) {
      const inK = id => (W(id).kisten || []).includes(KISTE.id);
      const hilfe = p.grund === 'fremd' ? t('h1.passtnicht.fremd', { gruppe: KISTE.gruppe || KISTE.titel })
        : t('h1.passtnicht.artikel', { artikel: G.artikel(W(p.woerter.find(x => x !== p.aus)).genus, 'nom', 'best') });
      const tk = { key: 'passtnicht:' + p.woerter.join(','), kind: 'passtnicht', answerType: 'component', wide: true, prompt: t('p.passtnicht'), say: t('p.passtnicht'),
        solution: { wort: p.aus, grund: p.grund }, data: { woerter: rng.shuffle(p.woerter.slice()), aus: p.aus, grund: p.grund, ablenker: [] },
        meta: { competence: KOMPETENZ.passtnicht }, hints: [{ stage: 1, text: hilfe, action: 'h1' }, { stage: 2, text: t('h2.passtnicht', { label: label(p.aus) }), action: 'h2' }],
        praise: t('ok.passtnicht', { label: label(p.aus) }) };
      if (inK(p.aus)) tk.w = p.aus;
      return tk;
    },
    variant: (task, rng, lp) => FORMEN.passtnicht.generate(task.level || 1, lp, rng),
    check(task, a) {
      const code = task.data.grund === 'fremd' ? 'WORTFELD_FREMD' : 'ART_GENUS';
      if (!a || a.wort !== task.data.aus || a.grund !== task.data.grund) return { ok: false, errorCode: code };
      return { ok: true };
    },
    brief: a => (a && typeof a === 'object' ? a.wort + (a.grund ? ' / ' + a.grund : '') : String(a)),
    render() {},
    input(entry, task, submit) {
      const grundBox = h('div', { class: 'pn-gruende', hidden: true });
      const k = bildKnoepfe(entry, task.data.woerter, id => {
        if (id !== task.data.aus) return submit({ wort: id });
        cur.picks.forEach(b => b.classList.toggle('is-gewaehlt', b.dataset.id === id));
        grundBox.hidden = false;
      }, { inhalt: id => h('span', { class: 'pn-karte' }, W(id).bild ? LA.symbol(W(id).bild, '') : null, h('span', { class: 'pn-wort', text: label(id) })), aria: id => label(id) });
      setPrompt(t('p.passtnicht'));
      cur.gruende = ['fremd', 'artikel'].map(gr => h('button', { type: 'button', class: 'btn pn-grund', 'data-grund': gr, text: gr === 'fremd' ? (KISTE.grundFremd || t('grund.fremd')) : t('grund.artikel'),
        onclick: () => submit({ wort: task.data.aus, grund: gr }) }));
      grundBox.append(h('span', { class: 'pn-frage', text: t('p.passtnicht.warum') }), ...cur.gruende);
      entry.append(grundBox);
      const lock = k.lock;
      return Object.assign({}, k, {
        solution: tk => { k.solution({ solution: tk.solution.wort }); grundBox.hidden = false; cur.gruende.forEach(b => b.classList.toggle('is-solution', b.dataset.grund === tk.solution.grund)); },
        lock: () => { lock(); cur.gruende.forEach(b => { b.disabled = true; }); }
      });
    },
    hint() {}
  };

  /* ---------- Freie Formen (ohne Runde) ---------- */
  const FREI = {};
  const merkeRunde = (ctx, modeId) => { const s0 = LA.shell && LA.shell.session; if (s0 && s0.pdata) { LA.engine.markRound(s0.pdata, modeId, ctx.level); LA.shell.save(); } };
  /** Beobachtung ins Protokoll (Wort, richtig/falsch) – ohne Kompetenz, zählt nicht für die Einstufung. */
  function beobachte(modeId, level, id, ok) {
    const s0 = LA.shell && LA.shell.session;
    if (!s0 || !s0.pdata) return;
    LA.log.add(s0.pdata, { t: Math.floor(Date.now() / 1000), app: LA.data.manifest.id, mode: modeId, level, task: modeId + ':' + id, q: label(id), answer: [], ok: !!ok, tries: 1, hint: 0, ms: 0, err: [], c: null, w: id });
    LA.shell.save();
  }

  /* 1 Bildkarten entdecken: Karten des Pakets blättern, antippen = vorlesen, umdrehen = Mehrzahl; öffnet Phase 2 dieser Stufe. */
  FREI.entdecken = function (box, ctx) {
    const ids = K.stufe(ctx.level, ctx.lp), s0 = LA.shell && LA.shell.session;
    if (s0 && s0.pdata) { LA.engine.markEntdeckt(s0.pdata, ctx.level); LA.shell.save(); }
    let i = 0;
    const kartenPlatz = h('div', { class: 'ent-karte' }), zahl = h('div', { class: 'ent-zahl' });
    const leiste = h('div', { class: 'ent-leiste' }, ids.map((id, k) => h('button', { type: 'button', class: 'ent-mini', 'data-id': id, 'aria-label': label(id), onclick: () => zeige(k) }, LA.symbol(W(id).bild, ''))));
    const zurueck = LA.iconBtn('back', t('btn.zurueck'), () => zeige((i - 1 + ids.length) % ids.length), 'ent-nav');
    const weiter = LA.iconBtn('play', t('btn.weiter'), () => zeige((i + 1) % ids.length), 'ent-nav');
    const aufnahme = h('div', { class: 'ent-aufnahme' });
    function zeige(k) {
      i = k;
      kartenPlatz.replaceChildren();
      new LA.WordCard(kartenPlatz, { id: ids[i], silben: silbenModus(ctx), onTap: id => { if (stimme()) ctx.speech.speak(label(id)); } });
      zahl.textContent = (i + 1) + ' / ' + ids.length;
      leiste.querySelectorAll('.ent-mini').forEach((b, k2) => b.classList.toggle('is-sel', k2 === i));
      if (stimme()) ctx.speech.speak(label(ids[i]));
      aufnahme.replaceChildren();
      if (appSet().aufnahme && LA.recorder && LA.recorder.supported) aufnahme.append(LA.recorder.button({ mode: 'entdecken', task: 'entdecken:' + ids[i], q: label(ids[i]), label: t('btn.nachsprechen') }));
    }
    box.classList.add('ent-box');
    box.append(h('p', { class: 'free-hint', text: t('p.entdecken') }), h('div', { class: 'ent-reihe' }, zurueck, kartenPlatz, weiter), zahl, aufnahme, leiste);
    if (ids.length) zeige(0);
  };

  /* 3 Hör-Memory: N1 Bild–Bild (Ton beim Aufdecken), N2 Bild–Wort; ohne Stimme Bild–Bild mit Wort. Zu zweit möglich. */
  /** Wörter für das Hör-Memory: gemischt, je Bild nur eines. */
  const memoryWoerter = (level, lp, n, rng) => K.verschiedeneBilder(rng.shuffle(K.stufe(level, lp).slice())).slice(0, n);
  FREI.memory = function (box, ctx) {
    const rng = LA.rng.mulberry32(Date.now() % 100000), alle = istLetzteStufe(ctx.level, ctx.lp);
    const n = Math.min(alle ? 8 : ctx.lp === 'F' ? 4 : 6, K.verschiedeneBilder(K.stufe(ctx.level, ctx.lp)).length);
    const art = !stimme() ? 'bildwort' : ctx.lp === 'F' ? 'bild' : 'wort';
    let zuZweit = false, dran = 0, punkte = [0, 0], zuege = 0, offen = [], gefunden = 0, sperre = false;
    const feld = h('div', { class: 'mem-feld n' + n * 2 }), status = h('div', { class: 'mem-status' });
    const zweiKnopf = h('button', { type: 'button', class: 'btn btn-small mem-zwei', onclick: () => { zuZweit = !zuZweit; neu(); } });
    function karteInhalt(id, seite) {
      if (seite === 'wort') return h('span', { class: 'mem-wort', text: label(id) });
      return h('span', { class: 'mem-bild' }, LA.symbol(W(id).bild, ''), art === 'bildwort' ? h('span', { class: 'mem-unter', text: label(id) }) : null);
    }
    function zeigeStatus() {
      status.textContent = zuZweit ? t('mem.zwei', { a: punkte[0], b: punkte[1], kind: dran ? 'B' : 'A' }) : t('mem.zuege', { n: zuege });
      zweiKnopf.textContent = zuZweit ? t('mem.allein') : t('mem.zuzweit');
    }
    function neu() {
      const ids = memoryWoerter(ctx.level, ctx.lp, n, rng);
      const karten = rng.shuffle(ids.flatMap(id => [{ id, seite: 'bild' }, { id, seite: art === 'wort' ? 'wort' : 'bild' }]));
      dran = 0; punkte = [0, 0]; zuege = 0; offen = []; gefunden = 0; sperre = false;
      feld.className = 'mem-feld n' + karten.length;
      feld.replaceChildren(...karten.map(k => {
        const b = h('button', { type: 'button', class: 'mem-karte', 'data-id': k.id, 'aria-label': t('mem.verdeckt') }, h('span', { class: 'mem-rueck', 'aria-hidden': 'true', text: '?' }), h('span', { class: 'mem-vorn' }, karteInhalt(k.id, k.seite)));
        b.addEventListener('click', () => tippe(b));
        return b;
      }));
      zeigeStatus();
    }
    function tippe(b) {
      if (sperre || b.classList.contains('is-offen')) return;
      b.classList.add('is-offen'); b.setAttribute('aria-label', label(b.dataset.id));
      if (stimme()) ctx.speech.speak(label(b.dataset.id));
      offen.push(b);
      if (offen.length < 2) return;
      zuege++;
      const [a, c] = offen; offen = [];
      if (a.dataset.id === c.dataset.id) {
        a.classList.add('is-paar'); c.classList.add('is-paar'); gefunden++; punkte[dran]++;
        beobachte('memory', ctx.level, a.dataset.id, true);
        zeigeStatus();
        if (gefunden === n) ende();
        return;
      }
      sperre = true;
      setTimeout(() => { a.classList.remove('is-offen'); c.classList.remove('is-offen'); a.setAttribute('aria-label', t('mem.verdeckt')); c.setAttribute('aria-label', t('mem.verdeckt')); sperre = false; if (zuZweit) dran = 1 - dran; zeigeStatus(); }, 1100);
      zeigeStatus();
    }
    function ende() {
      const sterne = zuege <= n * 1.5 ? 3 : zuege <= n * 2.5 ? 2 : 1;
      merkeRunde(ctx, 'memory');
      const s0 = LA.shell && LA.shell.session;
      if (s0 && s0.pdata) { s0.pdata.stars += sterne; LA.shell.save(); }
      status.textContent = zuZweit ? t('mem.ende.zwei', { a: punkte[0], b: punkte[1] }) : t('mem.ende', { n: zuege, sterne: '★'.repeat(sterne) });
      feld.after(h('div', { class: 'mem-ende' }, h('button', { type: 'button', class: 'btn btn-primary', text: t('btn.nochmalspielen'), onclick: ev => { ev.currentTarget.parentNode.remove(); neu(); } })));
    }
    box.classList.add('mem-box');
    box.append(h('div', { class: 'mem-kopf' }, status, zweiKnopf), feld);
    neu();
  };

  /* 4 Ich sage – du zeigst (zu zweit): Kind A sieht das Bild und sagt das Wort, Kind B tippt das Bild. Rollen wechseln nach jeder Aufgabe. */
  FREI.zeigen = function (box, ctx) {
    const rng = LA.rng.mulberry32(Date.now() % 100000), wahl = ctx.lp === 'F' ? 4 : 6, runde = Math.min(ctx.lp === 'F' ? 6 : 8, K.stufe(ctx.level, ctx.lp).length * 2);
    let nr = 0, richtig = 0;
    const q = [];
    const naechstes = () => { if (!q.length) q.push(...rng.shuffle(K.stufe(ctx.level, ctx.lp).slice())); return q.shift(); };
    const platz = h('div', { class: 'zg-platz' }), kopf = h('div', { class: 'zg-kopf' });
    function aufgabeZeigen() {
      const id = naechstes(), A = nr % 2 ? 'B' : 'A', B = nr % 2 ? 'A' : 'B';
      kopf.textContent = t('zg.runde', { nr: nr + 1, n: runde });
      const tuch = h('button', { type: 'button', class: 'zg-tuch', text: t('zg.nurA', { kind: A }) });
      platz.replaceChildren(tuch);
      tuch.addEventListener('click', () => {
        const fertig = h('button', { type: 'button', class: 'btn btn-primary', text: t('btn.fertiggesagt') });
        platz.replaceChildren(h('div', { class: 'zg-bild' }, grossesBild(id), h('p', { class: 'zg-sag', text: t('zg.sag', { kind: A }) })), fertig);
        fertig.addEventListener('click', () => {
          const ids = rng.shuffle([id].concat(K.ablenker(id, wahl - 1, rng)));
          const grid = h('div', { class: 'pick-grid n' + ids.length });
          platz.replaceChildren(h('p', { class: 'zg-sag', text: t('zg.zeig', { kind: B }) }), grid);
          ids.forEach(x => grid.append(h('button', { type: 'button', class: 'pick', 'data-id': x, 'aria-label': W(x).wort, onclick: ev => {
            const ok = x === id;
            if (ok) richtig++;
            beobachte('zeigen', ctx.level, id, ok);
            grid.querySelectorAll('.pick').forEach(b => { b.disabled = true; b.classList.toggle('is-solution', b.dataset.id === id); });
            if (!ok) ev.currentTarget.classList.add('is-falsch');
            if (stimme()) ctx.speech.speak(label(id));
            nr++;
            platz.append(h('p', { class: 'zg-ergebnis', text: ok ? t('zg.ok', { label: label(id) }) : t('zg.nein', { label: label(id) }) }),
              h('button', { type: 'button', class: 'btn btn-primary', text: nr < runde ? t('zg.wechsel') : t('btn.fertig'), onclick: () => (nr < runde ? aufgabeZeigen() : ende()) }));
          } }, LA.symbol(W(x).bild, ''))));
        });
      });
    }
    function ende() {
      merkeRunde(ctx, 'zeigen');
      platz.replaceChildren(h('p', { class: 'zg-ergebnis', text: t('zg.ende', { r: richtig, n: runde }) }),
        h('button', { type: 'button', class: 'btn btn-primary', text: t('btn.nochmalspielen'), onclick: () => { nr = 0; richtig = 0; aufgabeZeigen(); } }));
    }
    box.classList.add('zg-box');
    box.append(kopf, platz);
    aufgabeZeigen();
  };

  /* ---------- Lehrkraftbereich: Wortliste je Kind, Wörter und Wortgruppen abwählen ---------- */
  function listeUmschalten(key, id, aus) {
    const a = LA.profiles.settings.app, l = (a[key] || []).filter(x => x !== id);
    if (aus) l.push(id);
    a[key] = l;
    if (LA.profiles.save) try { LA.profiles.save(); } catch (e) { /* Tests ohne Speicher */ }
  }
  const wortAus = (id, aus) => listeUmschalten('woerterAus', id, aus);
  const gruppeAus = (gr, aus) => listeUmschalten('gruppenAus', gr, aus);
  const alleWoerter = () => KISTE.pakete.N2.flat().concat(KISTE.pakete.N1.flat().filter(id => !KISTE.pakete.N2.flat().includes(id)));
  const SYMB = { sicher: '✓', geuebt: '~' };
  function teacherView(sec, pd, p) {
    const st = Object.fromEntries(LA.log.wortStats(pd).map(x => [x.w, x]));
    const ids = (p && p.lp === 'F' ? KISTE.pakete.N1.flat() : alleWoerter()).filter(id => W(id));
    sec.append(h('h3', { text: 'Wörter' }), h('div', { class: 't-scroll' }, h('table', { class: 't-table t-woerter' },
      h('thead', {}, h('tr', {}, ['Wort', 'erkennt', 'ruft ab', 'schreibt'].map(x => h('th', { text: x })))),
      h('tbody', {}, ids.map(id => { const x = st[id] || {}; return h('tr', { class: K.erlaubt(id) ? '' : 't-mute' }, h('td', { text: label(id) }),
        ['erkannt', 'abgerufen', 'geschrieben'].map(b => h('td', { class: 't-w-' + (x[b] || 'leer'), text: SYMB[x[b]] || '' }))); })))),
      h('p', { class: 't-mute', text: '✓ sicher (die letzten zwei Versuche ohne Hilfe richtig) · ~ geübt · leer: noch nicht geübt. Erkennen: hören, lesen, zeigen. Abrufen: Wort selbst sagen oder wählen, Artikel, Mehrzahl, Lückensatz. Schreiben: Merkwort, Wort schreiben.' }));
  }
  function teacherSettings(sec, ui) {
    sec.append(h('h3', { text: 'Wörter dieser Kiste' }), h('p', { class: 't-mute', text: 'Abgewählte Wörter kommen in keiner Übung mehr vor (auch nicht als Ablenker).' }),
      h('div', { class: 't-modes t-woerter-aus' }, alleWoerter().filter(id => W(id)).map(id => ui.check(label(id), () => !(appSet().woerterAus || []).includes(id), v => wortAus(id, !v)))));
    const gruppen = Object.keys(KISTE.gruppen || {});
    if (gruppen.length) sec.append(h('h3', { text: 'Wortgruppen' }),
      h('div', { class: 't-modes' }, gruppen.map(gr => ui.check(KISTE.gruppen[gr] || gr, () => !(appSet().gruppenAus || []).includes(gr), v => gruppeAus(gr, !v)))));
  }

  /* ---------- Wiederholung in anderer Form (T6) ---------- */
  const ALT = { hoeren: ['lesen', 'wasistdas'], lesen: ['hoeren', 'wasistdas'], einsviele: ['artikel', 'hoeren'], wasistdas: ['artikel', 'merkwort'],
    artikel: ['einsviele', 'wasistdas'], merkwort: ['wasistdas', 'silben'], silben: ['merkwort', 'hoeren'], blitz: ['lesen', 'wasistdas'],
    stimmt: ['lesen', 'hoeren'], luecke: ['saetze', 'wasistdas'], saetze: ['luecke'], liesmach: ['luecke', 'saetze'], blatt: ['luecke', 'hoeren'] };
  /** Nichtleser sehen Übungen ohne nichtleser:false; nichtleser:'stimme' nur mit Gerätestimme (Mini-Aufgaben). */
  const sichtbarFuerNichtleser = m => m.nichtleser !== false && !(m.nichtleser === 'stimme' && !stimme());
  /** Übungen, die das Kind gerade sieht und die auf dieser Stufe freigeschaltet sind. */
  function sichtbar(lp, level) {
    const M = LA.data.manifest, set = (LA.profiles && LA.profiles.root && LA.profiles.settings) || { app: {} };
    let ms = LA.engine.modesFor(M, lp, set).filter(m => FORMEN[m.id]);
    if (nichtleser()) ms = ms.filter(sichtbarFuerNichtleser);
    const ids = ms.map(m => m.id), sh = LA.shell || {}, pdata = sh.session && sh.session.pdata;
    const params = Object.assign({}, sh.params || {}, { verfuegbar: ids });
    return ids.filter(id => LA.engine.phaseBlock(M, pdata, id, level, set, params) === 0);
  }
  function andereForm(task, rng, lp) {
    const id = task.w || task.data.id, level = task.level || 1, ok = sichtbar(lp, level);
    const alt = (ALT[task.kind] || []).filter(k => ok.includes(k) && (!FORMEN[k].passt || FORMEN[k].passt(id, lp)));
    const kind = alt.length ? rng.pick(alt) : task.kind;
    const t2 = FORMEN[kind].make(id, lp, rng, level);
    t2.wh = (task.wh || 0) + 1;
    return t2;
  }

  /* ---------- Modi ---------- */
  const praise = task => (task.praise ? task.praise : W(task.w || task.data.id).wortart === 'nomen' ? t('ok', { label: label(task.w || task.data.id) }) : t('ok.wort', { Wort: W(task.w || task.data.id).wort }));
  const F = task => FORMEN[task.kind];
  function modus(kind) {
    const FM = FORMEN[kind];
    const passt = lp => (FM.passt ? id => FM.passt(id, lp) : null);
    const make = (id, lp, rng, level) => FM.make(id, lp, rng, level);
    return {
      make,
      generate: (level, lp, rng) => (FM.generate ? FM.generate(level, lp, rng) : make(K.naechstes(kind, level, lp, rng, passt(lp)), lp, rng, level)),
      variant: (task, rng, lp) => (F(task).variant ? F(task).variant(task, rng, lp) : task.w ? andereForm(task, rng, lp) : make(K.naechstes(kind, task.level || 1, lp, rng, passt(lp)), lp, rng, task.level || 1)),
      example: (level, lp, rng) => (FM.generate ? FM.generate(level, lp, rng) : make(K.stufe(level, lp).find(passt(lp) || (() => true)) || K.stufe(level, lp)[0], lp, rng, level)),
      roundSize: (level, lp, size) => (FM.roundSize ? FM.roundSize(level, lp, size) : K.rundengroesse(level, lp, size, passt(lp))),
      check: (task, a) => F(task).check(task, a),
      render: (stage, task, ctx) => { cur = { task }; const rd = stage.closest && stage.closest('.round'); if (rd) { rd.dataset.kind = task.kind; rd.dataset.sub = task.data.sub || ''; } F(task).render(stage, task, ctx); },
      input: (entry, task, submit, ctx) => F(task).input(entry, task, submit, ctx),
      applyHint: (hint, task, ctx) => { if (F(task).hint) F(task).hint(hint, task, ctx); if (hint.action === 'h2' && stimme()) ctx.speech.speak(task.data.satz || (task.w ? task.say : '')); },
      onResult, praise,
      label: task => task.data.satz || (task.kind === 'text' ? task.prompt : task.w ? label(task.w) : task.prompt),
      brief: (a, task) => (task && F(task).brief ? F(task).brief(a, task) : String(a)),
      resultText: sum => t('res.' + sum.stars)
    };
  }

  const modes = {};
  for (const m of LA.data.manifest.modes || []) if (FORMEN[m.id]) modes[m.id] = modus(m.id); else if (FREI[m.id]) modes[m.id] = { free: FREI[m.id] };
  LA.app = { kiste: K, FORMEN, FREI, ALT, modes, sichtbarFuerNichtleser, pluralFehler, fehlformen, wortAus, gruppeAus, teacherView, teacherSettings, _intern: { memoryWoerter, aufgabe, hinweise, bildKnoepfe, aufZwei, leseWort, modus, nichtleser, stimme, silbenModus, setPrompt, artikelWort, appSet, get cur() { return cur; }, set cur(v) { cur = v; } } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
