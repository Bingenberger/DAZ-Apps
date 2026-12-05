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

  /* Hör genau (B1 Nr. 2): Wort hören → Bild aus 3 (N1) / 6 (N2). */
  FORMEN.hoeren = {
    make(id, lp, rng) {
      const abl = K.ablenker(id, (lp === 'F' ? 3 : 6) - 1, rng);
      return aufgabe('hoeren', id, { prompt: t('p.hoeren'), spoken: t('p.hoeren') + ' ' + label(id), solution: id,
        data: { id, choices: rng.shuffle([id].concat(abl)) }, hints: hinweise('hoeren', id) });
    },
    check: (task, a) => (a === task.solution ? { ok: true } : { ok: false, errorCode: 'WORT_VERWECHSELT' }),
    render(stage, task, ctx) {
      if (stimme()) {
        const b = h('button', { type: 'button', class: 'btn hoer-btn', 'aria-label': t('btn.nochmal'), onclick: () => ctx.speech.speak(task.say) });
        b.innerHTML = LA.icon('speaker');
        stage.append(b);
        if (!sprichtAuto()) ctx.speech.speak(task.say);
      } else {                                           // ohne Gerätestimme: Wort lesen statt hören
        setPrompt(t('p.lesen'));
        stage.append(leseWort(task.data.id, ctx));
      }
    },
    input: (entry, task, submit) => bildKnoepfe(entry, task.data.choices, submit),
    hint(hint, task, ctx) {
      if (hint.action === 'h1') { aufZwei(task); ctx.speech.speakSlow([artikelWort(task.data.id)].concat(W(task.data.id).silben)); }
    }
  };
  function leseWort(id, ctx) {
    const e = W(id);
    return h('div', { class: 'lese-wort' }, e.wortart === 'nomen' ? h('span', { class: 'art-' + e.genus, text: artikelWort(id) }) : null, ' ', LA.Silben.render(e.silben, silbenModus(ctx)));
  }

  /* ---------- Leitner fortschreiben (nur bei abgeschlossener Aufgabe) ---------- */
  function onResult(task, res) {
    if (res.check && res.check.stellen) cur.stellen = res.check.stellen;
    if (res.result !== 'ok' && res.result !== 'solution') return;
    const s = LA.shell && LA.shell.session;
    if (!s || !s.pdata || !task.w) return;
    const L = new LA.engine.Leitner(s.pdata.leitner), st = LA.shell.round && LA.shell.round.st;
    L.answer(task.w, res.result === 'ok' && !(st && st.hint > 0), true, LA.engine.Leitner.day());
    s.pdata.leitner = L.toJSON();
    LA.shell.save();
  }

  /* ---------- Modi ---------- */
  const praise = task => (task.praise ? task.praise : W(task.w || task.data.id).wortart === 'nomen' ? t('ok', { label: label(task.w || task.data.id) }) : t('ok.wort', { Wort: W(task.w || task.data.id).wort }));
  const F = task => FORMEN[task.kind];
  function modus(kind) {
    const make = (id, lp, rng, level) => FORMEN[kind].make(id, lp, rng, level);
    return {
      make,
      generate: (level, lp, rng) => make(K.naechstes(kind, level, lp, rng, FORMEN[kind].passt), lp, rng, level),
      variant: (task, rng, lp) => make(K.naechstes(kind, task.level || 1, lp, rng, FORMEN[kind].passt), lp, rng, task.level || 1),
      example: (level, lp, rng) => make(K.stufe(level, lp).find(FORMEN[kind].passt || (() => true)) || K.stufe(level, lp)[0], lp, rng, level),
      roundSize: (level, lp, size) => K.rundengroesse(level, lp, size),
      check: (task, a) => F(task).check(task, a),
      render: (stage, task, ctx) => { cur = { task }; F(task).render(stage, task, ctx); },
      input: (entry, task, submit, ctx) => F(task).input(entry, task, submit, ctx),
      applyHint: (hint, task, ctx) => { if (F(task).hint) F(task).hint(hint, task, ctx); if (hint.action === 'h2' && stimme() && task.w) ctx.speech.speak(task.say); },
      onResult, praise,
      label: task => (task.w ? label(task.w) : task.prompt),
      brief: a => String(a),
      resultText: sum => t('res.' + sum.stars)
    };
  }

  LA.app = { kiste: K, FORMEN, modes: { hoeren: modus('hoeren') }, _intern: { aufgabe, hinweise, bildKnoepfe, aufZwei, leseWort, modus, stimme, silbenModus, setPrompt, artikelWort, appSet, get cur() { return cur; }, set cur(v) { cur = v; } } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
