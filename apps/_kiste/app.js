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
  const K = {
    /** Wort darf erscheinen: nicht abgewählt, keine abgewählte Wortgruppe. */
    erlaubt(id) {
      const s = appSet(), e = W(id);
      return !!e && !(s.woerterAus || []).includes(id) && !(e.gruppen || []).some(gr => (s.gruppenAus || []).includes(gr));
    },
    pakete(lp) { return KISTE.pakete[NIV[lp]].map(p => p.filter(K.erlaubt)); },
    pool(lp) { return K.pakete(lp).flat(); },
    stufe(level, lp) { const p = K.pakete(lp); return level <= p.length ? p[level - 1] : p.flat(); },
    /** Runde nie größer als die Wörter der Stufe (kein Wort zweimal als Lösung). */
    rundengroesse(level, lp, size) { return Math.max(1, Math.min(size, K.stufe(level, lp).length)); },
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
      const ids = K.stufe(level, lp).filter(filter || (() => true));
      s = { sig, q: K.reihenfolge(ids.length ? ids : K.stufe(level, lp), K.kasten(), rng) };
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
  const artikelWort = id => LA.grammatik.artikel(W(id).genus, 'nom', 'best');

  /* ---------- Übungsformen ---------- */
  const FORMEN = {};
  const nichtleser = () => !!(LA.shell && LA.shell.noread);
  const mitMehrzahl = id => { const e = W(id); return !!e && e.wortart === 'nomen' && !!e.plural && !e.nurMehrzahl && !!e.bild; };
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
    const art = e.wortart === 'nomen' ? h('span', { class: 'art-' + (pl ? 'pl' : e.genus), text: pl ? LA.grammatik.artikel('pl', 'nom', 'best') : artikelWort(id) }) : null;
    return h('div', { class: 'lese-wort' }, art, ' ', LA.Silben.render(pl ? (e.plSilben || [e.plural]) : e.silben, silbenModus(ctx)));
  }
  const grossesBild = id => h('div', { class: 'kiste-bild' }, LA.symbol(W(id).bild, ''));
  const textKnopf = (txt, cls) => h('span', { class: 'pick-wort' + (cls ? ' ' + cls : ''), text: txt });
  function nimmAblenker(id, n, rng, filter) { return K.ablenker(id, n * 3, rng).filter(filter || (() => true)).slice(0, n); }

  /* 2 Hör genau: Wort hören → Bild aus 3 (N1) / 6 (N2); N2 zu 30 % Mehrzahl (Dreifach-Bild gegen Einzelbild). */
  FORMEN.hoeren = {
    make(id, lp, rng, level, opt) {
      const n = lp === 'F' ? 3 : 6;
      const zahl = (opt && opt.zahl) || (lp === 'S' && mitMehrzahl(id) && rng.next() < 0.3 ? 'pl' : 'sg');
      if (zahl === 'pl') {
        const abl = nimmAblenker(id, n - 2, rng, mitMehrzahl);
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
      if (nichtleser()) return aufgabe('wasistdas', id, { prompt: t('p.wasistdas.sag'), solution: 'gut', data: { id, sub: 'selbst', ablenker: [] }, hints: hinweise('wasistdas', id, t('h1.wasistdas.sag')) });
      if (lp === 'F') {
        const abl = nimmAblenker(id, 2, rng, nomenEinzahl);
        const falsch = rng.pick(GENUS.filter(gn => gn !== e.genus));
        const zweite = rng.next() < 0.5 || abl.length < 2 ? id + '|' + falsch : abl[1] + '|' + W(abl[1]).genus;
        const choices = rng.shuffle([id + '|' + e.genus, zweite].concat(abl.slice(0, 1).map(a => a + '|' + W(a).genus)));
        return aufgabe('wasistdas', id, { prompt: t('p.wasistdas'), solution: id + '|' + e.genus,
          data: { id, sub: 'karten', choices, ablenker: choices.map(c => c.split('|')[0]).filter(x => x !== id) }, hints: hinweise('wasistdas', id) });
      }
      const n = e.silben.length;
      return aufgabe('wasistdas', id, { prompt: t('p.wasistdas.tippen'), solution: label(id), data: { id, sub: 'tippen', ablenker: [] },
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
        onclick: ev => { cur.art = gn; arts.querySelectorAll('button').forEach(b => b.classList.toggle('is-active', b === ev.currentTarget)); } })));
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
      const e = W(id), sub = (opt && opt.sub) || (lp === 'S' && rng.next() < 0.3 ? 'unbest' : 'best');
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
    passt: mitMehrzahl,
    make(id, lp, rng, level, opt) {
      const e = W(id);
      if (lp === 'F') {
        const zahl = (opt && opt.zahl) || (rng.next() < 0.5 ? 'pl' : 'sg');
        const anderes = nimmAblenker(id, 1, rng, mitMehrzahl);
        const choices = rng.shuffle([id + '*1', id + '*3'].concat(anderes.flatMap(a => [a + '*1', a + '*3'])));
        const say = LA.woerter.label(id, zahl === 'pl' ? 'pl' : undefined);
        return aufgabe('einsviele', id, { prompt: t('p.einsviele'), say, spoken: t('p.einsviele') + ' ' + say, solution: id + (zahl === 'pl' ? '*3' : '*1'),
          key: 'einsviele:' + id + ':' + zahl, data: { id, zahl, sub: 'zeigen', choices, ablenker: anderes }, hints: hinweise('einsviele', id, t('h1.einsviele')),
          praise: zahl === 'pl' ? t('ok.pl', { label: say }) : undefined });
      }
      const tippen = istLetzteStufe(level || 1, lp);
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
      if (sub === 'zahl') return aufgabe('silben', id, Object.assign(base, { prompt: t('p.silben.zahl'), solution: e.silben.length, data: Object.assign(base.data, { choices: [1, 2, 3, 4] }) }));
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

  /* ---------- Wiederholung in anderer Form (T6) ---------- */
  const ALT = { hoeren: ['lesen', 'wasistdas'], lesen: ['hoeren', 'wasistdas'], einsviele: ['artikel', 'hoeren'], wasistdas: ['artikel', 'merkwort'],
    artikel: ['einsviele', 'wasistdas'], merkwort: ['wasistdas', 'silben'], silben: ['merkwort', 'hoeren'], blitz: ['lesen', 'wasistdas'] };
  /** Übungen, die das Kind gerade sieht und die auf dieser Stufe freigeschaltet sind. */
  function sichtbar(lp, level) {
    const M = LA.data.manifest, set = (LA.profiles && LA.profiles.root && LA.profiles.settings) || { app: {} };
    let ms = LA.engine.modesFor(M, lp, set).filter(m => FORMEN[m.id]);
    if (nichtleser()) ms = ms.filter(m => m.nichtleser !== false);
    const ids = ms.map(m => m.id), sh = LA.shell || {}, pdata = sh.session && sh.session.pdata;
    const params = Object.assign({}, sh.params || {}, { verfuegbar: ids });
    return ids.filter(id => LA.engine.phaseBlock(M, pdata, id, level, set, params) === 0);
  }
  function andereForm(task, rng, lp) {
    const id = task.w || task.data.id, level = task.level || 1, ok = sichtbar(lp, level);
    const alt = (ALT[task.kind] || []).filter(k => ok.includes(k) && (!FORMEN[k].passt || FORMEN[k].passt(id)));
    const kind = alt.length ? rng.pick(alt) : task.kind;
    const t2 = FORMEN[kind].make(id, lp, rng, level);
    t2.wh = (task.wh || 0) + 1;
    return t2;
  }

  /* ---------- Modi ---------- */
  const praise = task => (task.praise ? task.praise : W(task.w || task.data.id).wortart === 'nomen' ? t('ok', { label: label(task.w || task.data.id) }) : t('ok.wort', { Wort: W(task.w || task.data.id).wort }));
  const F = task => FORMEN[task.kind];
  function modus(kind) {
    const make = (id, lp, rng, level) => FORMEN[kind].make(id, lp, rng, level);
    return {
      make,
      generate: (level, lp, rng) => make(K.naechstes(kind, level, lp, rng, FORMEN[kind].passt), lp, rng, level),
      variant: (task, rng, lp) => (task.w ? andereForm(task, rng, lp) : make(K.naechstes(kind, task.level || 1, lp, rng, FORMEN[kind].passt), lp, rng, task.level || 1)),
      example: (level, lp, rng) => make(K.stufe(level, lp).find(FORMEN[kind].passt || (() => true)) || K.stufe(level, lp)[0], lp, rng, level),
      roundSize: (level, lp, size) => K.rundengroesse(level, lp, size),
      check: (task, a) => F(task).check(task, a),
      render: (stage, task, ctx) => { cur = { task }; const rd = stage.closest && stage.closest('.round'); if (rd) { rd.dataset.kind = task.kind; rd.dataset.sub = task.data.sub || ''; } F(task).render(stage, task, ctx); },
      input: (entry, task, submit, ctx) => F(task).input(entry, task, submit, ctx),
      applyHint: (hint, task, ctx) => { if (F(task).hint) F(task).hint(hint, task, ctx); if (hint.action === 'h2' && stimme() && task.w) ctx.speech.speak(task.say); },
      onResult, praise,
      label: task => (task.w ? label(task.w) : task.prompt),
      brief: a => String(a),
      resultText: sum => t('res.' + sum.stars)
    };
  }

  const modes = {};
  for (const m of LA.data.manifest.modes || []) if (FORMEN[m.id]) modes[m.id] = modus(m.id);
  LA.app = { kiste: K, FORMEN, ALT, modes, pluralFehler, fehlformen, _intern: { aufgabe, hinweise, bildKnoepfe, aufZwei, leseWort, modus, nichtleser, stimme, silbenModus, setPrompt, artikelWort, appSet, get cur() { return cur; }, set cur(v) { cur = v; } } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
