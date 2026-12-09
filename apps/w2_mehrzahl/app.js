/* DaZ: neu – Mehrzahl-Werkstatt W2 (DAZ-LERNAPPS.md B3 W2): Eins oder viele, Mehrzahl hören und wählen, Mehrzahl bauen (Endungskarte + Umlautpunkte),
   Muster-Häuser (Endung auf dem Dach), Mehrzahl schreiben, Zählen und sprechen, Muster-Forscher.
   Wortvorrat = Wörter des Manifests (Nomen mit Bild und Mehrzahl), Stufen und Prüfung aus data.js (LA.w2), Diagnose aus LA.grammatik.pluralFehler.
   Einstellung „Nur Wörter aus Kiste“ mit Rückfall auf alle, wenn die Kiste keine Runde füllt. Auswahl je Runde ohne Wiederholung, gewichtet über den Leitner-Kasten. */
(function (g) {
  'use strict';
  const LA = g.LA, W2 = LA.w2;
  const h = (...a) => LA.h(...a);
  const t = (k, v) => LA.t(k, v);
  const W = id => LA.woerter.get(id);
  const label = (id, zahl) => LA.woerter.label(id, zahl);
  const RUNDE = { F: 5, S: 8 };
  const DACH = { e: '-e', n: '-(e)n', er: '-er', s: '-s', 0: '–' };

  /* ---------- Einstellungen, Wortvorrat, Reihenfolge ---------- */
  const einst = () => Object.assign({ kiste: 'alle', silben: 'boegen' }, (LA.profiles && LA.profiles.root && LA.profiles.appSettings()) || {});      // A35: mit Link-Zusatz kiste=
  /** Wörter der Stufe; N1 nur Niveau 1; mitAusnahme: Muster x (Busse) in S5 erlaubt. */
  const MEHR = () => LA.data.manifest.bildMehrere || [];
  /** ohneMehr: Bilder mit mehreren Personen/Dingen weglassen (Eins oder viele, Hören, Zählen – Final W2). */
  function pool(level, lp, mitAusnahme, ohneMehr) {
    const alle = (LA.data.manifest.woerter || []).filter(id => W(id) && W2.stufePasst(level, id, mitAusnahme) && (lp !== 'F' || W(id).niveau === 1) && !(ohneMehr && MEHR().includes(id)));
    const k = einst().kiste;
    if (k && k !== 'alle') { const nurKiste = alle.filter(id => (W(id).kisten || []).includes(k)); if (nurKiste.length >= RUNDE[lp]) return nurKiste; }
    return alle;
  }
  function kasten() { const s = LA.shell && LA.shell.session; return s && s.pdata ? new LA.engine.Leitner(s.pdata.leitner) : null; }
  function reihenfolge(ids, L, rng) {
    const imKasten = L ? ids.filter(id => L.box(id) > 0).length : 0;
    if (imKasten < 6) return rng.shuffle(ids.slice());
    const lo = rng.shuffle(ids.filter(id => L.box(id) <= 2)), hi = rng.shuffle(ids.filter(id => L.box(id) >= 3)), out = [];
    while (lo.length || hi.length) out.push((lo.length && (!hi.length || rng.next() < 0.6) ? lo : hi).shift());
    return out;
  }
  const stapel = new WeakMap();
  function naechstes(sig, ids, rng) {
    sig = sig + '|' + einst().kiste;
    let s = stapel.get(rng);
    if (!s || s.sig !== sig || !s.q.length) { s = { sig, q: reihenfolge(ids, kasten(), rng) }; stapel.set(rng, s); }
    return s.q.shift();
  }

  /* ---------- Bausteine ---------- */
  const stimme = () => !!(LA.speech && LA.speech.available && LA.speech.enabled);
  const autoSpricht = () => !!(LA.shell && LA.shell.autoSpeak && LA.shell.autoSpeak());
  const nichtleser = () => !!(LA.shell && LA.shell.noread);
  const sprich = s => { if (stimme()) LA.speech.speak(s); };
  const silben = (arr, ctx) => { const el = LA.Silben.render(arr, (ctx && ctx.settings && ctx.settings.silben) || einst().silben); el.classList.add('w2-wort'); return el; };
  const plDie = id => 'die ' + W(id).plural;
  const gross = x => x.charAt(0).toUpperCase() + x.slice(1);
  const hausName = hs => hs === '0' ? t('haus.ohne') : DACH[hs];
  /** n Bilder eines Worts (Einzelbild, Dreifach-Bild, Zählbild). */
  function bilder(id, n, cls) {
    const box = h('span', { class: 'w2-bilder n' + n + (cls ? ' ' + cls : '') });
    for (let i = 0; i < n; i++) box.append(LA.symbol(W(id).bild, ''));
    return box;
  }
  const hoerKnopf = say => { const b = h('button', { type: 'button', class: 'btn w2-hoer', 'aria-label': t('btn.nochmal'), onclick: () => sprich(say) }); b.innerHTML = LA.icon('speaker'); return b; };
  /** Auswahlknöpfe; inhalt(c) baut den Knopf. Nichtleser (sprich gesetzt): erster Tipp spricht und markiert, zweiter Tipp wählt. */
  function knoepfe(entry, choices, submit, inhalt, opts) {
    const grid = h('div', { class: 'w2-wahl n' + choices.length + (opts && opts.cls ? ' ' + opts.cls : '') });
    let last = null, markiert = null;
    const bs = choices.map((c, i) => {
      const b = h('button', { type: 'button', class: 'pick w2-pick', 'data-i': String(i), 'aria-label': opts && opts.aria ? opts.aria(c, i) : String(c) }, inhalt(c, i));
      b.addEventListener('click', () => {
        if (opts && opts.sprich) {
          sprich(opts.sprich(c));
          if (markiert !== b) { bs.forEach(x => x.classList.remove('is-markiert')); markiert = b; b.classList.add('is-markiert'); return; }
        }
        last = b; submit(c);
      });
      grid.append(b);
      return b;
    });
    entry.append(grid);
    const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    return {
      mark: k => { if (k === 'ok' && last) last.classList.add('is-ok'); },
      solution: tk => bs.forEach((b, i) => { b.hidden = false; b.classList.toggle('is-solution', gleich(choices[i], tk.solution)); }),
      lock: () => bs.forEach(b => { b.disabled = true; }),
      zwei: tk => { const falsch = bs.filter((b, i) => !gleich(choices[i], tk.solution) && !b.hidden); if (falsch.length > 1) falsch[0].hidden = true; }
    };
  }
  const hinweise = (h1, loesung, h1spoken) => [{ stage: 1, text: h1, spoken: h1spoken || h1, action: 'h1' }, { stage: 2, text: t('h2', { loesung }), action: 'h2' }];
  let cur = {};
  const rahmen = (stage, task) => { cur = { task }; const rd = stage.closest('.round'); if (rd) { rd.dataset.kind = task.kind; rd.dataset.sub = task.data.sub || ''; } };

  /* ---------- 1 Eins oder viele? (🔇) ---------- */
  const zahlWahl = c => { const [id, n] = String(c).split('*'); return { id, n: Number(n) }; };
  const einsviele = {
    make(id, level, lp, rng) {
      const zahl = rng.next() < 0.5 ? 3 : 1, anderes = LA.woerter.ablenker(id, 1, rng, { pool: pool(level, lp, true, true).concat(pool(1, lp, true, true)) })[0];
      const say = zahl === 3 ? label(id, 'pl') : label(id);
      return { key: 'einsviele:' + id + ':' + zahl, kind: 'einsviele', answerType: 'component', wide: true, level, prompt: t('p.einsviele'), say, spoken: t('p.einsviele') + ' ' + say,
        solution: id + '*' + zahl, loesung: say, data: { id, zahl, choices: rng.shuffle([id + '*1', id + '*3', anderes + '*1', anderes + '*3']) }, meta: { competence: 'erkennen' },
        hints: hinweise(t('h1.einsviele'), say, t('h1.einsviele') + ' ' + say) };
    },
    check(task, a) {
      if (String(a) === task.solution) return { ok: true };
      return { ok: false, errorCode: zahlWahl(a).id === task.data.id ? 'ART_PL' : 'WORT_VERWECHSELT' };
    },
    praise: task => t(task.data.zahl === 3 ? 'ok.pl' : 'ok.eins', { loesung: task.loesung }),
    render(stage, task) {
      rahmen(stage, task);
      const box = h('div', { class: 'w2-hoerbox' }, hoerKnopf(task.say));
      if (!stimme()) box.append(h('p', { class: 'w2-satz', text: task.say }));
      stage.append(box);
    },
    input(entry, task, submit) {
      cur.k = knoepfe(entry, task.data.choices, submit, c => { const x = zahlWahl(c); return bilder(x.id, x.n); }, { aria: c => { const x = zahlWahl(c); return label(x.id, x.n > 1 ? 'pl' : undefined); }, cls: 'is-bilder' });
      return cur.k;
    },
    applyHint(hint, task) { if (hint.action === 'h1') { cur.k.zwei(task); if (!autoSpricht()) sprich(task.say); } },
    pool: (level, lp) => pool(level, lp, true, true)
  };

  /* ---------- 2 Mehrzahl hören und wählen (🔇) ---------- */
  const hoeren = {
    make(id, level, lp, rng) {
      const e = W(id), richtig = plDie(id), falsch = LA.grammatik.pluralFehlformen(e, rng).map(f => 'die ' + f);
      if (level >= 3 && e.genus !== 'f' && rng.next() < 0.5) falsch[1] = LA.grammatik.artikel(e.genus, 'nom', 'best') + ' ' + e.plural;      // „der Bälle“: ART_PL
      return { key: 'hoeren:' + id, kind: 'hoeren', answerType: 'component', wide: true, level, prompt: t(nichtleser() ? 'p.hoeren.nl' : 'p.hoeren'), say: richtig, spoken: t(nichtleser() ? 'p.hoeren.nl' : 'p.hoeren'),
        solution: richtig, loesung: richtig, data: { id, choices: rng.shuffle([richtig].concat(falsch)) }, meta: { competence: 'bilden' },
        hints: hinweise(t('h1.hoeren', { einzahl: label(id) }), richtig) };
    },
    check(task, a) {
      if (a === task.solution) return { ok: true };
      if (!String(a).startsWith('die ')) return { ok: false, errorCode: 'ART_PL' };
      return W2.pruefeForm(String(a).slice(4), task.data.id);
    },
    praise: task => t('ok.pl', { loesung: task.loesung }),
    render(stage, task) {
      rahmen(stage, task);
      stage.append(h('div', { class: 'w2-bildbox' }, bilder(task.data.id, 3)));
    },
    input(entry, task, submit) {
      const nl = nichtleser();
      cur.k = knoepfe(entry, task.data.choices, submit, (c, i) => nl ? h('span', { class: 'w2-nl' }, h('span', { class: 'w2-nl-icon', html: LA.icon('speaker') }), h('span', { text: String(i + 1) })) : h('span', { class: 'w2-form', text: c }),
        { aria: (c, i) => nl ? t('aria.form', { n: i + 1 }) : c, sprich: nl ? c => c : null, cls: 'is-formen' });
      return cur.k;
    },
    applyHint(hint, task) { if (hint.action === 'h1') { cur.k.zwei(task); sprich(label(task.data.id)); } },
    pool: (level, lp) => pool(level, lp, true, true)
  };

  /* ---------- 3 Mehrzahl bauen: Wortkarte + Endungskarte (+ Umlautpunkte ab S4) ---------- */
  /** Hilfe 1: Haus des Worts; keine Endung und Ausnahme-Muster (Busse) eigens. */
  const hausHinweis = id => { const hs = W2.haus(id); return hs === null ? t('h1.einzahl', { einzahl: label(id) }) : hs === '0' ? t('h1.bauen.0') : t('h1.bauen', { dach: DACH[hs] }); };
  const endKarte = en => en ? '-' + en : t('endung.keine');
  const bauen = {
    make(id, level) {
      const loesung = plDie(id);
      return { key: 'bauen:' + id, kind: 'bauen', answerType: 'component', wide: true, level, prompt: t(level >= 4 ? 'p.bauen.um' : 'p.bauen'), say: label(id), spoken: t(level >= 4 ? 'p.bauen.um' : 'p.bauen') + ' ' + label(id),
        solution: { endung: W2.endung(id), umlaut: W2.mitUmlaut(id) }, loesung, data: { id, endungen: W2.ENDUNGEN_STUFE[level].slice(), umlaut: level >= 4 }, meta: { competence: 'bilden' },
        hints: hinweise(hausHinweis(id), loesung) };
    },
    check(task, a) { return W2.pruefeForm(W2.bau(task.data.id, a && a.endung, a && a.umlaut), task.data.id); },
    praise: task => t('ok.pl', { loesung: task.loesung }),
    render(stage, task, ctx) {
      rahmen(stage, task);
      const id = task.data.id;
      cur.vorschau = h('span', { class: 'w2-vorschau', text: W(id).wort });
      stage.append(h('div', { class: 'w2-paar' },
        h('div', { class: 'w2-eins' }, bilder(id, 1), h('div', { class: 'w2-zeile' }, h('span', { class: 'art-' + W(id).genus, text: LA.grammatik.artikel(W(id).genus, 'nom', 'best') }), silben(W(id).silben, ctx))),
        h('span', { class: 'w2-pfeil', 'aria-hidden': 'true', text: '→' }),
        h('div', { class: 'w2-viele' }, bilder(id, 3), h('div', { class: 'w2-zeile' }, h('span', { class: 'art-pl', text: 'die' }), cur.vorschau))));
      if (!autoSpricht()) sprich(label(id));
    },
    input(entry, task, submit) {
      const id = task.data.id;
      let um = false, last = null;
      const zeige = en => { cur.vorschau.textContent = W2.bau(id, en, um); };
      const reihe = h('div', { class: 'w2-endungen' });
      if (task.data.umlaut) {
        cur.umBtn = h('button', { type: 'button', class: 'btn w2-umlaut', 'aria-pressed': 'false', 'aria-label': t('aria.umlaut'), text: '¨',
          onclick: () => { um = !um; cur.umBtn.setAttribute('aria-pressed', String(um)); cur.umBtn.classList.toggle('is-an', um); zeige(''); } });
        reihe.append(cur.umBtn);
      }
      const bs = task.data.endungen.map(en => {
        const b = h('button', { type: 'button', class: 'btn w2-endung', 'data-endung': en, text: endKarte(en), 'aria-label': en ? t('aria.endung', { endung: en }) : t('endung.keine'),
          onclick: () => { last = b; zeige(en); submit({ endung: en, umlaut: um }); } });
        reihe.append(b);
        return b;
      });
      entry.append(reihe);
      cur.bs = bs;
      return {
        mark: k => { if (k === 'ok' && last) last.classList.add('is-ok'); },
        retry: () => zeige(''),
        solution: tk => { um = tk.solution.umlaut; if (cur.umBtn) { cur.umBtn.classList.toggle('is-an', um); cur.umBtn.setAttribute('aria-pressed', String(um)); } zeige(tk.solution.endung); bs.forEach(b => b.classList.toggle('is-solution', b.dataset.endung === tk.solution.endung)); },
        lock: () => { bs.forEach(b => { b.disabled = true; }); if (cur.umBtn) cur.umBtn.disabled = true; }
      };
    },
    applyHint(hint, task) {
      if (hint.action !== 'h1') return;
      const weg = cur.bs.filter(b => b.dataset.endung !== task.solution.endung && !b.hidden);
      weg.slice(0, Math.max(0, weg.length - 1)).forEach(b => { b.hidden = true; });
      if (task.solution.umlaut && cur.umBtn) cur.umBtn.classList.add('is-blink');
    },
    pool: (level, lp) => pool(level, lp)
  };

  /* ---------- 4 Muster-Häuser: Mehrzahlwort ins Haus mit seiner Endung ziehen ---------- */
  const haeuser = {
    make(id, level) {
      const loesung = plDie(id), hs = W2.haus(id);
      return { key: 'haeuser:' + id, kind: 'haeuser', answerType: 'component', wide: true, level, prompt: t('p.haeuser'), say: loesung, spoken: t('p.haeuser') + ' ' + loesung,
        solution: hs, loesung, data: { id, haeuser: W2.HAEUSER_STUFE[level].slice() }, meta: { competence: 'muster' },
        hints: [{ stage: 1, text: t('h1.haeuser', { einzahl: label(id), mehrzahl: loesung }), action: 'h1' }, { stage: 2, text: t('h2.haeuser', { Loesung: gross(loesung), haus: hausName(hs) }), action: 'h2' }] };
    },
    check(task, a) { return a === task.solution ? { ok: true } : { ok: false, errorCode: a === 's' ? 'PL_S_UEBER' : 'PL_ENDUNG' }; },
    praise: task => t('ok.haus', { Loesung: gross(task.loesung), haus: hausName(task.solution) }),
    render(stage, task, ctx) {
      rahmen(stage, task);
      const e = W(task.data.id);
      stage.append(h('div', { class: 'w2-bildbox' }, bilder(task.data.id, 3), h('div', { class: 'w2-zeile' }, h('span', { class: 'art-pl', text: 'die' }), silben(e.plSilben || [e.plural], ctx))));
    },
    input(entry, task, submit) {
      const e = W(task.data.id), chip = h('div', { class: 'w2-chip', 'aria-label': plDie(task.data.id) }, bilder(task.data.id, 2), h('span', { text: e.plural }));
      const els = {};
      const reihe = h('div', { class: 'w2-haeuser n' + task.data.haeuser.length }, task.data.haeuser.map(hs => (els[hs] = h('div', { class: 'w2-haus', 'data-z': hs, role: 'button', 'aria-label': t('aria.haus.' + hs) },
        h('span', { class: 'w2-dach', text: DACH[hs] }), h('span', { class: 'w2-tuer', 'aria-hidden': 'true' })))));
      entry.append(h('div', { class: 'w2-chippool' }, chip), reihe);
      cur.haeuser = els;
      cur.dz = new LA.DropZones(entry, { items: [{ id: 'w', el: chip }], zones: Object.keys(els).map(z => ({ id: z, el: els[z] })), onDrop: (i, z) => { cur.lastZ = z; submit(z); } });
      return {
        mark: k => { if (k === 'ok' && els[cur.lastZ]) els[cur.lastZ].classList.add('is-ok'); },
        retry: () => cur.dz.setValue({}),
        solution: tk => { cur.dz.setValue({ w: tk.solution }); els[tk.solution].classList.add('is-solution'); },
        lock: () => cur.dz.lock()
      };
    },
    applyHint(hint, task) {
      if (hint.action !== 'h1') return;
      if (!autoSpricht()) sprich(label(task.data.id) + ' – ' + task.loesung);
      const el = cur.haeuser && cur.haeuser[task.solution];
      if (el) { el.classList.remove('is-blink'); void el.offsetWidth; el.classList.add('is-blink'); }
    },
    pool: (level, lp) => pool(level, lp)
  };

  /* ---------- 5 Mehrzahl schreiben (N2) ---------- */
  const schreiben = {
    make(id, level) {
      const loesung = plDie(id);
      return { key: 'schreiben:' + id, kind: 'schreiben', answerType: 'component', wide: true, level, prompt: t('p.schreiben'), say: label(id), spoken: t('p.schreiben') + ' ' + label(id),
        solution: W(id).plural, loesung, data: { id }, meta: { competence: 'bilden' }, hints: hinweise(hausHinweis(id), loesung) };
    },
    check(task, a) { return W2.pruefeForm(a, task.data.id); },
    praise: task => t('ok.pl', { loesung: task.loesung }),
    render(stage, task, ctx) { bauen.render(stage, task, ctx); cur.vorschau.textContent = '?'; stage.querySelector('.w2-paar').classList.add('is-schreiben'); },
    input(entry, task, submit) {
      const box = h('div', { class: 'w2-tasten' });
      cur.kb = new LA.Keyboard(box, { layout: 'abc', ersterGross: true, maxLen: W(task.data.id).plural.length + 6, onOk: tx => { if (tx) { cur.vorschau.textContent = tx; submit(tx); } } });
      entry.append(box);
      return { mark: k => cur.kb.mark(k), solution: tk => { cur.kb.clear(); cur.kb.type(tk.solution, true); cur.kb.mark(''); cur.vorschau.textContent = tk.solution; }, lock: () => cur.kb.lock() };
    },
    applyHint(hint, task) { if (hint.action === 'h1' && !autoSpricht()) sprich(label(task.data.id)); },
    pool: (level, lp) => pool(level, lp, true)
  };

  /* ---------- 6 Zählen und sprechen: „drei Äpfel“ ---------- */
  const zaehlen = {
    make(id, level, lp, rng) {
      const e = W(id), n = 2 + Math.floor(rng.next() * 4), z = W2.ZAHL[n], richtig = W2.zaehl(n, id);
      const falsch = [];
      if (e.plural !== e.wort) falsch.push(z + ' ' + e.wort);
      LA.grammatik.pluralFehlformen(e, rng).forEach(f => { const s = z + ' ' + f; if (falsch.length < 2 && !falsch.includes(s)) falsch.push(s); });
      return { key: 'zaehlen:' + id + ':' + n, kind: 'zaehlen', answerType: 'component', wide: true, level, prompt: t('p.zaehlen'), say: richtig, spoken: t('p.zaehlen'),
        solution: richtig, loesung: richtig, data: { id, n, choices: rng.shuffle([richtig].concat(falsch)) }, meta: { competence: 'zaehlen' },
        hints: hinweise(t('h1.zaehlen', { eins: W2.zaehl(1, id), n }), richtig) };
    },
    check(task, a) {
      if (a === task.solution) return { ok: true };
      return W2.pruefeForm(String(a).split(' ').slice(1).join(' '), task.data.id);
    },
    praise: task => t('ok.zaehlen', { loesung: task.loesung }),
    render(stage, task) {
      rahmen(stage, task);
      stage.append(h('div', { class: 'w2-bildbox' }, bilder(task.data.id, task.data.n, 'is-zaehl')));
    },
    input(entry, task, submit) {
      cur.k = knoepfe(entry, task.data.choices, submit, c => h('span', { class: 'w2-form', text: c }), { cls: 'is-formen' });
      return cur.k;
    },
    applyHint(hint, task) { if (hint.action === 'h1') { cur.k.zwei(task); sprich(W2.zaehl(1, task.data.id)); } },
    pool: (level, lp) => pool(level, lp, true, true)
  };

  /* ---------- 7 Muster-Forscher (Profi): Regel vermuten (Beispiele), Regel anwenden (neues Wort) ---------- */
  /* Feste Rundenfolge (Final W2): jede dritte Aufgabe eine Regel-Frage, die Regeln reihum – Lösungen -n, keine Endung, -s gleich verteilt.
     Echte Ausnahmen gibt es im freigegebenen Wortschatz nicht (Frau, Bäckerei: Doppellaut; Tier, Papier: -ier), daher keine Ausnahme-Frage. */
  const regelWoerter = rid => (LA.data.manifest.woerter || []).filter(id => { const v = W2.regelVon(id); return v && v.regel === rid && !v.ausnahme; });
  const paarText = id => label(id) + ' – ' + plDie(id);
  const forscherZaehler = new WeakMap();
  const forscher = {
    gen(level, lp, rng) {
      const i = forscherZaehler.get(rng) || 0; forscherZaehler.set(rng, i + 1);
      const r = W2.REGELN[i % W2.REGELN.length];
      return forscher.make(i % 3 === 0 ? 'regel|' + r.id : 'anwenden|' + rng.pick(regelWoerter(r.id)), level, lp, rng);
    },
    make(keim, level, lp, rng) {
      const [sub, x] = keim.split('|');
      const base = { kind: 'forscher', answerType: 'component', wide: true, level, meta: { competence: 'muster' } };
      if (sub === 'regel') {
        const r = W2.REGELN.find(y => y.id === x), bsp = rng.shuffle(regelWoerter(x)).slice(0, 3), loesung = t('regel.' + x).replace(/\.$/, '');
        return Object.assign(base, { key: 'forscher:regel:' + x, prompt: t('p.forscher.regel'), say: t('p.forscher.regel'), spoken: t('p.forscher.regel'), solution: r.haus, loesung,
          data: { id: bsp[0], sub, regel: x, beispiele: bsp, choices: ['n', 's', '0'] }, hints: hinweise(t('h1.forscher.regel'), loesung) });
      }
      const v = W2.regelVon(x), r = W2.REGELN.find(y => y.id === v.regel), loesung = paarText(x);
      return Object.assign(base, { key: 'forscher:anwenden:' + x, prompt: t('p.forscher.anwenden'), say: label(x), spoken: t('p.forscher.anwenden') + ' ' + label(x), solution: r.haus, loesung,
        data: { id: x, sub: 'anwenden', regel: v.regel, choices: ['n', 's', '0'] }, hints: hinweise(t('regel.' + v.regel), loesung) });
    },
    check(task, a) { return a === task.solution ? { ok: true } : { ok: false, errorCode: a === 's' ? 'PL_S_UEBER' : 'PL_ENDUNG' }; },
    praise: task => t('ok.satz', { satz: task.loesung }),
    render(stage, task) {
      rahmen(stage, task);
      const karte = id => h('div', { class: 'w2-fkarte' }, LA.symbol(W(id).bild, ''), h('span', { class: 'w2-fzeile', text: paarText(id) }));
      if (task.data.sub === 'regel') stage.append(h('div', { class: 'w2-fbox' }, task.data.beispiele.map(karte)));
      else stage.append(h('div', { class: 'w2-fbox' }, h('div', { class: 'w2-fkarte' }, LA.symbol(W(task.data.id).bild, ''), h('span', { class: 'w2-fzeile', text: label(task.data.id) + ' – die ?' }))));
    },
    input(entry, task, submit) {
      const txt = c => c === '0' ? t('endung.keine') : '-' + c;
      cur.k = knoepfe(entry, task.data.choices, submit, c => h('span', { class: 'w2-form', text: txt(c) }), { aria: txt, cls: 'is-formen' });
      return cur.k;
    },
    applyHint(hint, task) { if (hint.action === 'h1') cur.k.zwei(task); },
    pool: () => W2.REGELN.map(r => 'regel|' + r.id)
  };

  /* ---------- Rahmen: Modus aus einer Form ---------- */
  function onResult(task, res) {
    if (res.result !== 'ok' && res.result !== 'solution') return;
    const s = LA.shell && LA.shell.session;
    if (!s || !s.pdata || task.kind === 'forscher') return;
    const L = new LA.engine.Leitner(s.pdata.leitner), st = LA.shell.round && LA.shell.round.st;
    L.answer(task.data.id, res.result === 'ok' && !(st && st.hint > 0), true, LA.engine.Leitner.day());
    s.pdata.leitner = L.toJSON();
    LA.shell.save();
  }
  function modus(id, f) {
    const gen = f.gen || ((level, lp, rng) => f.make(naechstes(id + '|' + level + '|' + lp, f.pool(level, lp), rng), level, lp, rng));
    return {
      make: f.make, check: f.check, render: f.render, input: f.input, applyHint: f.applyHint, praise: f.praise, onResult,
      generate: gen,
      variant: (task, rng, lp) => gen(task.level, lp, rng),
      example: (level, lp, rng) => f.make(f.pool(level, lp)[0], level, lp, rng),
      label: task => task.loesung,
      brief: a => (a && typeof a === 'object' ? W2.bau(cur.task ? cur.task.data.id : '', a.endung, a.umlaut) : String(a)),
      resultText: sum => t('res.' + sum.stars)
    };
  }

  const FORMEN = { einsviele, hoeren, bauen, haeuser, schreiben, zaehlen, forscher };
  const modes = {};
  for (const m of LA.data.manifest.modes || []) if (FORMEN[m.id]) modes[m.id] = modus(m.id, FORMEN[m.id]);

  LA.app = { modes, W2: { pool, DACH, FORMEN } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
