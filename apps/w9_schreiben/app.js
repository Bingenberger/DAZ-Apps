/* DaZ: neu – Schreib-Werkstatt W9 (DAZ-LERNAPPS.md B3 W9, D3.7): Laute hören, Silben schreiben, Merkwort, Sätze nach Muster, Rechtschreib-Tricks (N2);
   frei und ohne Bewertung: Text nach Mustertext, Bildergeschichte (N2), Meine Mappe. Freie Texte bleiben lokal (pdata.mappe, nicht in SCORM/CSV). */
(function (g) {
  'use strict';
  const LA = g.LA, W9 = LA.w9;
  const h = (...a) => LA.h(...a);
  const t = (k, v) => LA.t(k, v);
  const W = id => LA.woerter.get(id);
  const wort = id => W(id).wort;
  const label = id => LA.woerter.label(id);
  const n1 = (lp, id) => lp !== 'F' || W(id).niveau === 1;
  const NUR_BUCHSTABEN = /^[A-Za-zÄÖÜäöüß]+$/;
  /** Lernweg der Aufgabe (gesetzt von generate/make), sonst der Shell. */
  const lernweg = task => task.lp || (LA.shell && LA.shell.lp) || 'S';
  const appSet = () => (LA.profiles && LA.profiles.root && LA.profiles.settings.app) || {};

  /* ---------- Reihenfolge ---------- */
  const stapel = new WeakMap();
  function naechstes(sig, ids, rng) {
    let s = stapel.get(rng);
    if (!s || s.sig !== sig || !s.q.length) { s = { sig, q: rng.shuffle(ids.slice()) }; stapel.set(rng, s); }
    return s.q.shift();
  }

  /* ---------- Bausteine ---------- */
  const stimme = () => !!(LA.speech && LA.speech.available && LA.speech.enabled);
  const nichtleser = () => !!(LA.shell && LA.shell.noread);
  const sprich = s => { if (stimme()) LA.speech.speak(s); };
  const bild = (id, cls) => h('span', { class: 'w9-bild' + (cls ? ' ' + cls : '') }, LA.symbol(W(id).bild, ''));
  const hoerKnopf = (say, cls) => { const b = h('button', { type: 'button', class: 'btn w9-hoer' + (cls ? ' ' + cls : ''), 'aria-label': t('btn.nochmal'), onclick: () => (typeof say === 'function' ? say() : sprich(say)) }); b.innerHTML = LA.icon('speaker'); return b; };
  const layout = lp => (lp === 'F' && appSet().tastatur !== 'abc' ? 'anlaut' : 'abc');
  const grossModus = () => !!appSet().gross;
  const hinweise = (h1, loesung, h1spoken) => [{ stage: 1, text: h1, spoken: h1spoken || h1, action: 'h1' }, { stage: 2, text: t('h2', { loesung }), action: 'h2' }];
  let cur = {};
  const rahmen = (stage, task) => { cur = { task, stellen: null, code: null }; const rd = stage.closest('.round'); if (rd) { rd.dataset.kind = task.kind; rd.dataset.sub = task.data.sub || ''; } };
  function knoepfe(entry, choices, submit, inhalt, opts) {
    const grid = h('div', { class: 'w9-wahl n' + choices.length + (opts && opts.cls ? ' ' + opts.cls : '') });
    let last = null;
    const bs = choices.map((c, i) => {
      const b = h('button', { type: 'button', class: 'pick w9-pick', 'data-wahl': String(c), 'aria-label': opts && opts.aria ? opts.aria(c, i) : String(c), onclick: () => { last = b; submit(c); } }, inhalt(c, i));
      grid.append(b);
      return b;
    });
    entry.append(grid);
    return {
      mark: k => { if (k === 'ok' && last) last.classList.add('is-ok'); },
      solution: tk => bs.forEach((b, i) => { b.hidden = false; b.classList.toggle('is-solution', choices[i] === tk.solution); }),
      lock: () => bs.forEach(b => { b.disabled = true; }),
      zwei: tk => { const falsch = bs.filter((b, i) => choices[i] !== tk.solution && !b.hidden); falsch.slice(0, falsch.length - 1).forEach(b => { b.hidden = true; }); }
    };
  }
  const textKnopf = (s, cls) => h('span', { class: 'w9-karte' + (cls ? ' ' + cls : ''), text: s });
  /** Schreibprüfung (RS_*-Codes, Stellen); N1: lautgetreu richtig wird gewürdigt (RS_LAUTGETREU zuerst). */
  function schreibPruefung(a, ziel, lp) {
    const gr = grossModus(), r = LA.schreibcheck.pruefe(gr ? String(a || '').toUpperCase() : String(a || ''), gr ? ziel.toUpperCase() : ziel);
    if (r.ok) return { ok: true };
    const nurGross = String(a || '').toLowerCase() === ziel.toLowerCase();      // nur Groß/klein falsch → RS_GROSS, nicht „lautgetreu“
    const code = lp === 'F' && r.lautgetreu && !nurGross ? 'RS_LAUTGETREU' : (r.codes.filter(c => c !== 'RS_LAUTGETREU')[0] || r.codes[0] || 'RS_LAUT_FEHLT');
    return { ok: false, errorCode: code, stellen: r.stellen, lautgetreu: !!r.lautgetreu };
  }
  /** Tastatur in der Antwortzone; Würdigung „Man hört alles“ bei lautgetreuer Schreibung in N1. */
  function tastatur(entry, task, submit, ctx, opts) {
    const box = h('div', { class: 'w9-schreibbox' }), lob = h('p', { class: 'w9-lob', role: 'status' });
    entry.append(box);
    const kb = new LA.Keyboard(box, Object.assign({ layout: layout(ctx.lp), gross: grossModus() ? 'immer' : 'auto', maxLen: 24, onOk: tx => { if (tx) submit(opts && opts.collect ? opts.collect(tx) : tx); } }, opts && opts.kb));
    box.append(lob);
    ctx.onLeave(() => kb.destroy());
    cur.kb = kb;
    return {
      mark: k => { kb.mark(k); lob.textContent = ''; if (k === 'again' && cur.stellen) kb.markStellen(cur.stellen); if (k === 'again' && cur.code === 'RS_LAUTGETREU') lob.textContent = t('lob.lautgetreu', { wort: opts && opts.ziel ? opts.ziel() : String(task.solution) }); },      // D3.8: richtige Form zeigen
      solution: tk => { lob.textContent = ''; kb.clear(); kb.type(opts && opts.solutionText ? opts.solutionText(tk) : tk.solution, true); kb.mark(''); if (opts && opts.onSolution) opts.onSolution(tk); },
      lock: () => kb.lock()
    };
  }

  /* ---------- 1 Laute hören (S1): Anlaut, Endlaut, Lücke im Wort ---------- */
  const ANLAUTE = ['A', 'B', 'D', 'E', 'F', 'G', 'H', 'K', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'W', 'Z', 'Sch', 'Ei', 'Au'];
  const ENDLAUTE = ['e', 'l', 'n', 't', 's', 'a', 'o', 'f', 'm', 'r'];
  function lautPool(lp, ohneLesen) {
    const out = [];
    for (const id of W9.lautWoerter(lp)) {
      if (W9.anlaut(id)) out.push(id + '|anlaut');
      if (W9.endlaut(id)) out.push(id + '|endlaut');
      if (!ohneLesen && W9.luecke(id)) out.push(id + '|luecke');
    }
    return out;
  }
  const laute = {
    pool: (level, lp) => lautPool(lp, nichtleser()),
    make(keim, level, lp, rng) {
      const [id, sub] = keim.split('|'), base = { key: 'laute:' + keim, kind: 'laute', answerType: 'component', wide: true, level, meta: { competence: 'laute' } };
      let sol, choices, anzeige = null, prompt, h1;
      if (sub === 'anlaut') { sol = W9.anlaut(id); choices = rng.shuffle([sol].concat(rng.shuffle(ANLAUTE.filter(x => x[0] !== sol[0])).slice(0, 2))); prompt = t('p.anlaut'); h1 = t('h1.anlaut'); }
      else if (sub === 'endlaut') { sol = W9.endlaut(id); choices = rng.shuffle([sol].concat(rng.shuffle(ENDLAUTE.filter(x => x !== sol)).slice(0, 2))); prompt = t('p.endlaut'); h1 = t('h1.endlaut'); }
      else { const l = W9.luecke(id); sol = l.sol; choices = rng.shuffle([sol].concat(l.ablenker)); anzeige = l.vor + '_' + l.nach; prompt = t('p.luecke'); h1 = t('h1.luecke'); }
      const loesung = sub === 'luecke' ? wort(id) : t(sub === 'anlaut' ? 'loes.anlaut' : 'loes.endlaut', { wort: wort(id), laut: sol });
      return Object.assign(base, { prompt, say: wort(id), spoken: prompt + ' ' + wort(id), solution: sol, loesung, data: { id, sub, anzeige, choices, woerter: [id] }, hints: hinweise(h1, loesung) });
    },
    check: (task, a) => (a === task.solution ? { ok: true } : { ok: false, errorCode: 'RS_LAUT_FEHLT' }),
    praise: task => t('ok.wort', { wort: wort(task.data.id) }),
    render(stage, task) {
      rahmen(stage, task);
      cur.anz = task.data.anzeige ? h('p', { class: 'w9-luecke', text: task.data.anzeige }) : null;
      stage.append(h('div', { class: 'w9-bildbox' }, bild(task.data.id, 'is-gross'), h('div', { class: 'w9-satzbox' }, stimme() ? hoerKnopf(task.say) : null, cur.anz)));
      if (stimme()) sprich(task.say);
    },
    input(entry, task, submit) {
      cur.k = knoepfe(entry, task.data.choices, submit, c => textKnopf(c, 'gross'), { cls: 'is-laute', aria: c => c,
      });
      const k = cur.k;
      return Object.assign({}, k, { solution: tk => { k.solution(tk); if (cur.anz) cur.anz.textContent = wort(tk.data.id); } });
    },
    applyHint(hint, task) { if (hint.action === 'h1') { cur.k.zwei(task); if (stimme()) LA.speech.speakSlow(W(task.data.id).silben); } }
  };

  /* ---------- 2 Silben schreiben (S2): Wort in Silben hören → Silbe für Silbe schreiben ---------- */
  const silben = {
    pool: (level, lp) => W9.lautWoerter(lp).filter(id => W(id).silben.length >= 2),
    make(id, level) {
      const s = W(id).silben, loesung = s.join('-');
      return { key: 'silben:' + id, kind: 'silben', answerType: 'component', wide: true, level, prompt: t('p.silben'), say: wort(id), spoken: t('p.silben') + ' ' + s.join(' – '),
        solution: grossModus() ? wort(id).toUpperCase() : wort(id), loesung, data: { id, silben: s, woerter: [id] }, meta: { competence: 'laute' }, hints: hinweise(t('h1.silben'), loesung) };
    },
    check: (task, a) => schreibPruefung(a, wort(task.data.id), lernweg(task)),
    praise: task => t('ok.wort', { wort: wort(task.data.id) }),
    render(stage, task) {
      rahmen(stage, task);
      cur.kaesten = task.data.silben.map(() => h('span', { class: 'w9-silbe' }));
      const sag = () => (stimme() ? LA.speech.speakSlow(task.data.silben) : null);
      cur.falsch = h('p', { class: 'w9-falsch', 'aria-live': 'polite' });
      stage.append(h('div', { class: 'w9-bildbox' }, bild(task.data.id, 'is-gross'),
        h('div', { class: 'w9-satzbox' }, stimme() ? hoerKnopf(sag) : null, h('div', { class: 'w9-silben', 'aria-label': t('aria.silben', { n: task.data.silben.length }) }, cur.kaesten)),
        stimme() ? null : h('p', { class: 'w9-silben-wort', text: task.data.silben.join(' · ') }), cur.falsch));
      sag();
    },
    input(entry, task, submit, ctx) {
      let fertig = [];
      const zeige = jetzt => cur.kaesten.forEach((k, i) => { k.textContent = i < fertig.length ? fertig[i] : i === fertig.length ? jetzt || '' : ''; k.classList.toggle('is-jetzt', i === fertig.length); });
      const erster = ctx.lp === 'F' && !grossModus() && W(task.data.id).wortart === 'nomen';      // N1: erste Silbe des Nomens groß vorbelegt
      const inp = tastatur(entry, task, submit, ctx, {
        kb: { ersterGross: erster, onInput: tx => zeige(tx), onBackLeer: () => {      // ⌫ im leeren Kasten: vorige Silbe wieder bearbeiten
          if (!fertig.length) return;
          const vorige = fertig.pop(); if (!fertig.length) cur.kb.opts.ersterGross = erster;
          cur.kb.type(vorige, true); zeige(vorige);
        }, onOk: tx => {
          if (!tx) return;
          fertig.push(tx); cur.kb.opts.ersterGross = false; cur.kb.clear();
          if (fertig.length < task.data.silben.length) { zeige(''); return; }
          zeige(''); const ganz = fertig.join(''); cur.letztes = ganz; submit(ganz);
        } },
        solutionText: () => '', onSolution: tk => { fertig = tk.data.silben.slice(); zeige(''); cur.kaesten.forEach(k => k.classList.remove('is-jetzt')); }
      });
      zeige('');
      return Object.assign({}, inp, {
        mark: k => {
          inp.mark(k);
          cur.falsch.replaceChildren(...(k === 'again' && cur.letztes ? [...cur.letztes].map((c, i) => h('span', { class: (cur.stellen || []).includes(i) ? 'is-stelle' : '', text: c })) : []));
        },
        retry: () => { fertig = []; cur.kb.opts.ersterGross = erster; cur.kb.clear(); zeige(''); }
      });
    },
    applyHint(hint, task) {
      if (hint.action !== 'h1') return;
      if (stimme()) LA.speech.speakSlow(task.data.silben);
      cur.kaesten.forEach((k, i) => k.setAttribute('data-silbe', task.data.silben[i]));
      cur.kaesten[0].classList.add('is-tipp');
    }
  };

  /* ---------- 3 Merkwort (S3): anschauen, abdecken, schreiben ---------- */
  const merkwort = {
    pool: (level, lp) => (LA.data.manifest.woerter || []).filter(id => NUR_BUCHSTABEN.test(wort(id)) && n1(lp, id) && (lp === 'S' || W(id).wortart === 'nomen')),
    make(id, level) {
      return { key: 'merkwort:' + id, kind: 'merkwort', answerType: 'component', wide: true, level, prompt: t('p.merkwort'), spoken: t('p.merkwort') + ' ' + label(id),
        solution: grossModus() ? wort(id).toUpperCase() : wort(id), loesung: label(id), data: { id, woerter: [id] }, meta: { competence: 'woerter' }, hints: hinweise(t('h1.merkwort'), label(id)) };
    },
    check: (task, a) => schreibPruefung(a, wort(task.data.id), lernweg(task)),
    praise: task => t('ok.wort', { wort: wort(task.data.id) }),
    render(stage, task) { rahmen(stage, task); cur.card = new LA.WordCard(stage, { id: task.data.id, rueckseite: false, silben: 'boegen' }); },
    input(entry, task, submit, ctx) {
      const box = h('div', { class: 'w9-merk' });
      let inp = null;
      const go = h('button', { type: 'button', class: 'btn btn-primary w9-merk-go', text: t('btn.gemerkt'), onclick: () => {
        cur.card.cover(true); go.remove();
        if (ctx.stage) ctx.stage.classList.add('is-schreiben');      // Wortkarte kompakt wie in den Kisten
        LA.shell && LA.shell.coach && LA.shell.coach.say(t('p.merkwort.schreiben'), { state: 'idle' });
        inp = tastatur(box, task, submit, ctx, { kb: { ersterGross: !grossModus() && W(task.data.id).wortart === 'nomen' && ctx.lp === 'F', maxLen: wort(task.data.id).length + 6 } });
      } });
      box.append(go);
      entry.append(box);
      return {
        mark: k => inp && inp.mark(k),
        solution: tk => { cur.card.cover(false); if (inp) inp.solution(tk); },
        lock: () => { go.disabled = true; if (inp) inp.lock(); }
      };
    },
    applyHint(hint, task, ctx) { if (hint.action === 'h1' && cur.card && cur.kb) LA.Cover.flash(cur.card, 1500, ctx.onLeave); }
  };

  /* ---------- 4 Sätze nach Muster (S4): Bild wählen → Wort schreiben („Das ist ein Ball.“) ---------- */
  const musterVorne = (task, id) => W9.musterSatz(task.data.frame, id).vorne;
  const muster = {
    pool: (level, lp) => W9.musterPaare(lp),
    make(keim, level, lp, rng) {
      const [frame, id] = keim.split('|'), andere = rng.shuffle(W9.musterNomen(lp).filter(x => x !== id && W9.passtZuFrame(frame, x))).slice(0, 2), s = W9.musterSatz(frame, id);
      return { key: 'muster:' + keim, kind: 'muster', answerType: 'component', wide: true, level, prompt: t('p.muster'), spoken: t('p.muster'),
        solution: id + '|' + (grossModus() ? s.wort.toUpperCase() : s.wort), loesung: s.satz, data: { frame, bilder: [id].concat(andere), woerter: [id].concat(andere) }, meta: { competence: 'saetze' },
        hints: hinweise(t('h1.muster'), s.satz) };
    },
    check(task, a) {
      const [id, tx] = String(a || '').split('|');
      if (!task.data.bilder.includes(id)) return { ok: false, errorCode: 'RS_LAUT_FEHLT', stellen: [] };
      return schreibPruefung(tx, wort(id), lernweg(task));
    },
    praise: task => t('ok.satz', { satz: cur.gewaehlt ? W9.musterSatz(task.data.frame, cur.gewaehlt).satz : task.loesung }),
    render(stage, task) {
      rahmen(stage, task);
      cur.zeile = h('p', { class: 'w9-satz', text: t('muster.waehle') });
      cur.bildReihe = h('div', { class: 'w9-wahl n3 is-bilder' }, task.data.bilder.map((id, i) => h('button', { type: 'button', class: 'pick w9-pick w9-musterbild', 'data-wahl': id, 'aria-label': t('aria.bild', { n: i + 1 }),
        onclick: ev => waehle(id, ev.currentTarget) }, bild(id))));
      stage.append(h('div', { class: 'w9-musterbox' }, cur.bildReihe, cur.zeile));
      function waehle(id, b) {
        if (cur.gesperrt) return;
        cur.gewaehlt = id;
        cur.bildReihe.querySelectorAll('button').forEach(x => x.classList.toggle('is-gewaehlt', x === b));
        cur.zeile.textContent = musterVorne(task, id) + ' ___.';
        task.hints[1].text = t('h2', { loesung: W9.musterSatz(task.data.frame, id).satz });      // Hilfe 2 und Lösung zum gewählten Bild (D3.8)
        task.hints[1].spoken = task.hints[1].text;
        if (cur.kb) { cur.kb.el.hidden = false; }
        sprich(musterVorne(task, id) + ' ' + label(id).split(' ').pop());
      }
      cur.waehle = waehle;
    },
    input(entry, task, submit, ctx) {
      const zeige = tx => { if (cur.gewaehlt) cur.zeile.textContent = musterVorne(task, cur.gewaehlt) + ' ' + (tx || '___') + '.'; };
      const inp = tastatur(entry, task, submit, ctx, { kb: { onInput: zeige, ersterGross: !grossModus() && ctx.lp === 'F' }, collect: tx => (cur.gewaehlt || '') + '|' + tx, ziel: () => wort(cur.gewaehlt || task.data.bilder[0]),
        solutionText: tk => wort(cur.gewaehlt || tk.data.bilder[0]), onSolution: tk => { const id = cur.gewaehlt || tk.data.bilder[0]; cur.waehle(id, cur.bildReihe.querySelector('[data-wahl="' + id + '"]')); zeige(wort(id)); } });
      cur.kb.el.hidden = true;
      return Object.assign({}, inp, { lock: () => { inp.lock(); cur.gesperrt = true; cur.bildReihe.querySelectorAll('button').forEach(b => { b.disabled = true; }); } });
    },
    applyHint(hint, task) {
      if (hint.action !== 'h1') return;
      const id = cur.gewaehlt || task.data.bilder[0];
      sprich(label(id));
      cur.zeile.textContent = musterVorne(task, id) + ' ' + wort(id).charAt(0) + '….';
    }
  };

  /* ---------- 5 Rechtschreib-Tricks (N2, S5): richtige Schreibweise wählen ---------- */
  const tricks = {
    pool: () => W9.TRICKS.flatMap(art => W9.trickWoerter(art).map(id => art + '|' + id)),
    make(keim, level, lp, rng) {
      const [art, id] = keim.split('|'), x = W9.trick(art, id);
      const h1 = t('h1.trick.' + art, { probe: x.probe || '', wort: x.richtig });
      return { key: 'tricks:' + keim, kind: 'tricks', answerType: 'component', wide: true, level, prompt: t('p.tricks'), say: x.richtig, spoken: t('p.tricks') + ' ' + x.richtig,
        solution: x.richtig, loesung: x.richtig, data: { art, id, falsch: x.falsch, code: x.code, choices: rng.shuffle([x.richtig, x.falsch]), woerter: [id] }, meta: { competence: 'woerter' },
        hints: hinweise(h1, x.richtig + (x.probe ? ' – ' + x.probe : '')) };
    },
    check: (task, a) => (a === task.solution ? { ok: true } : { ok: false, errorCode: task.data.code }),
    praise: task => t('ok.trick.' + task.data.art, { wort: task.solution, probe: W9.trick(task.data.art, task.data.id).probe || '' }),
    render(stage, task) {
      rahmen(stage, task);
      stage.append(h('div', { class: 'w9-bildbox' }, bild(task.data.id, 'is-gross'), h('div', { class: 'w9-satzbox' }, stimme() ? hoerKnopf(task.say) : null)));
      sprich(task.say);
    },
    input(entry, task, submit) { cur.k = knoepfe(entry, task.data.choices, submit, c => textKnopf(c, 'wort'), { cls: 'is-woerter', aria: c => c }); return cur.k; },
    applyHint() {}
  };

  /* ---------- freie Texte: gemeinsamer Schreibplatz (Stellen/Sätze, Wortgeländer, Tastatur, Fragen „Meinst du …?“) ---------- */
  function schreibplatz(host, opts) {
    const lp = (LA.shell && LA.shell.lp) || 'S';
    const ruf = h('p', { class: 'w9-ruf', role: 'status' }), karten = h('div', { class: 'w9-gelaender' }), fragen = h('div', { class: 'w9-fragen' });
    const kbBox = h('div', { class: 'w9-frei-kb' });
    let aktiv = 0, gezeigt = false, ruhig = false;
    const werte = opts.stellen.map(() => '');
    const knoepfe = opts.stellen.map((s, i) => h('button', { type: 'button', class: 'w9-stelle', 'data-i': String(i), onclick: () => waehle(i) }));
    const kb = new LA.Keyboard(kbBox, { layout: layout(lp), gross: grossModus() ? 'immer' : 'auto', maxLen: opts.maxLen || 40, leertaste: true, satzzeichen: !!opts.satzzeichen,
      onInput: tx => { if (ruhig) return; werte[aktiv] = tx; zeichne(); }, onOk: () => weiter() });
    function zeichne() {
      knoepfe.forEach((b, i) => { b.textContent = werte[i] || opts.stellen[i].leer || '…'; b.classList.toggle('is-aktiv', i === aktiv); b.classList.toggle('is-leer', !werte[i]); });
      if (opts.onChange) opts.onChange(werte);
    }
    function waehle(i) {
      const v = werte[i];
      ruhig = true; aktiv = i; kb.clear(); kb.type(v, true); ruhig = false; werte[i] = kb.text;      // Wechsel der Lücke: Inhalt nicht über onInput löschen
      karten.replaceChildren(...(opts.stellen[i].karten || []).map(k => h('button', { type: 'button', class: 'btn w9-wortkarte', text: k, onclick: () => { kb.clear(); kb.type(k, true); } })));
      zeichne();
    }
    function weiter() { const leer = werte.findIndex((w, i) => i > aktiv && !w.trim()); if (leer >= 0) waehle(leer); }
    const fertigBtn = h('button', { type: 'button', class: 'btn btn-primary w9-fertig', onclick: () => fertig() });
    fertigBtn.innerHTML = LA.icon('check'); fertigBtn.append(h('span', { text: t('frei.fertig') }));
    function fertig() {
      const leer = werte.findIndex(w => !w.trim());
      if (leer >= 0) { ruf.textContent = t('frei.leer'); sprich(t('frei.leer')); waehle(leer); return; }
      if (opts.satzzeichen) {
        const ohne = werte.findIndex(w => !/[.!?]\s*$/.test(w));
        if (ohne >= 0) { ruf.textContent = t('frei.punkt'); sprich(t('frei.punkt')); waehle(ohne); return; }
      }
      const fr = [];
      werte.forEach((w, i) => { for (const x of W9.pruefeText(opts.satz ? opts.satz(i, w) : w).woerter) if (x.frage && w.includes(x.text)) fr.push({ i, alt: x.text, neu: x.frage }); });
      if (fr.length && !gezeigt) {
        gezeigt = true;
        ruf.textContent = t('frei.frage');
        fragen.replaceChildren(...fr.map(f => h('button', { type: 'button', class: 'btn w9-frage', onclick: ev => {
          werte[f.i] = werte[f.i].replace(new RegExp('(^|[^A-Za-zÄÖÜäöüß])' + f.alt + '(?![A-Za-zÄÖÜäöüß])'), '$1' + f.neu); ev.currentTarget.remove(); if (aktiv === f.i) waehle(f.i); else zeichne();
        } }, h('span', { text: t('frei.meinst', { wort: f.neu }) }))));
        return;
      }
      opts.onFertig(werte.slice());
    }
    host.classList.add('w9-schreibplatz');
    host.append(ruf, h('div', { class: 'w9-links' }, opts.kopf || '', h('div', { class: 'w9-text' }, opts.zeile(knoepfe)), fragen, karten, h('div', { class: 'w9-frei-knopf' }, fertigBtn)), kbBox);
    waehle(0);
    return { ruf, werte, kb, destroy: () => { kb.destroy(); host.classList.remove('w9-schreibplatz'); } };
  }
  const sterne = () => { const s0 = LA.shell && LA.shell.session; if (s0 && s0.pdata) { s0.pdata.stars += 1; LA.shell.save(); } };
  function gespeichert(box, titel, text, neu) {
    const s0 = LA.shell && LA.shell.session;
    if (s0 && s0.pdata) { W9.inMappe(s0.pdata, { titel, text, art: neu.art }); }
    sterne();
    const vorlesen = h('button', { type: 'button', class: 'btn w9-vorlesen', onclick: () => sprich(text) }); vorlesen.innerHTML = LA.icon('speaker'); vorlesen.append(h('span', { text: t('mappe.vorlesen') }));
    const nochmal = h('button', { type: 'button', class: 'btn btn-primary w9-neu', onclick: neu.fn }); nochmal.innerHTML = LA.icon('play'); nochmal.append(h('span', { text: t('frei.neu') }));
    box.replaceChildren(h('p', { class: 'w9-ruf', text: t('frei.gespeichert') }), h('h3', { class: 'w9-titel', text: titel }), h('p', { class: 'w9-fertigtext', text }), h('div', { class: 'w9-frei-knopf' }, stimme() ? vorlesen : null, nochmal));
    sprich(t('frei.gespeichert'));
  }
  function auswahl(box, hinweis, liste, onWahl) {
    box.replaceChildren(h('p', { class: 'free-hint', text: hinweis }), h('div', { class: 'w9-auswahl' }, liste.map(x => h('button', { type: 'button', class: 'pick w9-thema', 'data-id': x.id, onclick: () => onWahl(x) },
      x.bild ? bild(x.bild) : null, h('span', { text: x.titel })))));
  }

  /* ---------- 6 Text nach Mustertext (frei, S6) ---------- */
  function mustertext(box, ctx) {
    const lp = (LA.shell && LA.shell.lp) || 'S';
    box.classList.add('w9-frei');
    let platz = null;
    const aufraeumen = () => { if (platz) platz.destroy(); platz = null; };
    if (ctx && ctx.onLeave) ctx.onLeave(aufraeumen);
    const start = () => { aufraeumen(); auswahl(box, t('mt.hinweis'), W9.texte(lp).map(x => ({ id: x.id, titel: x.titel, bild: (Object.values(x.slots).find(s => s.aus) || { aus: [] }).aus[0] })), x => lesen(W9.TEXTE.find(y => y.id === x.id))); };
    function lesen(tx) {
      const fills = Object.fromEntries(Object.entries(tx.slots).map(([k, s]) => [k, W9.karten(s)[0]]));
      const teile = tx.saetze.split(/(\{\w+\})/).map(p => { const m = p.match(/^\{(\w+)\}$/); return m ? h('mark', { class: 'w9-tausch', text: fills[m[1]] }) : document.createTextNode(p); });
      const text = W9.fuelle(tx, fills);
      const los = h('button', { type: 'button', class: 'btn btn-primary w9-los', onclick: () => schreiben(tx) }); los.innerHTML = LA.icon('play'); los.append(h('span', { text: t('mt.los') }));
      box.replaceChildren(h('p', { class: 'w9-ruf', text: t('mt.lies') }), h('h3', { class: 'w9-titel', text: tx.titel }),
        h('p', { class: 'w9-mustertext' }, stimme() ? hoerKnopf(text, 'klein') : null, ...teile), h('div', { class: 'w9-frei-knopf' }, los));
      sprich(text);
    }
    function schreiben(tx) {
      const namen = [...tx.saetze.matchAll(/\{(\w+)\}/g)].map(m => m[1]);
      box.replaceChildren();
      platz = schreibplatz(box, {
        stellen: namen.map(k => ({ karten: W9.karten(tx.slots[k]) })),
        kopf: h('h3', { class: 'w9-titel', text: tx.titel }),
        zeile: kn => tx.saetze.split(/(\{\w+\})/).map(p => { const m = p.match(/^\{(\w+)\}$/); return m ? kn[namen.indexOf(m[1])] : document.createTextNode(p); }),
        onFertig: werte => { const text = W9.fuelle(tx, Object.fromEntries(namen.map((k, i) => [k, werte[i].trim()]))); aufraeumen(); gespeichert(box, tx.titel, text, { art: 'mustertext', fn: start }); }
      });
      platz.ruf.textContent = t('mt.schreib');
    }
    start();
  }

  /* ---------- 7 Bildergeschichte (frei, N2, S7) ---------- */
  function geschichte(box, ctx) {
    box.classList.add('w9-frei');
    let platz = null;
    const aufraeumen = () => { if (platz) platz.destroy(); platz = null; };
    if (ctx && ctx.onLeave) ctx.onLeave(aufraeumen);
    const start = () => { aufraeumen(); auswahl(box, t('bg.hinweis'), W9.GESCHICHTEN.map(x => ({ id: x.id, titel: x.titel, bild: x.bilder[0] })), x => schreiben(W9.GESCHICHTEN.find(y => y.id === x.id))); };
    function schreiben(gs) {
      const anf = W9.anfaenge(gs.bilder.length);
      box.replaceChildren();
      platz = schreibplatz(box, {
        satzzeichen: true, maxLen: 50,
        stellen: gs.bilder.map((id, i) => ({ karten: gs.gelaender[i] })),
        satz: (i, w) => anf[i] + ' ' + w,
        kopf: h('h3', { class: 'w9-titel', text: gs.titel }),
        zeile: kn => [h('ol', { class: 'w9-geschichte' }, gs.bilder.map((id, i) => h('li', {}, bild(id), h('span', { class: 'w9-anfang', text: anf[i] }), kn[i])))],
        onFertig: werte => { const text = werte.map((w, i) => anf[i] + ' ' + w.trim()).join(' '); aufraeumen(); gespeichert(box, gs.titel, text, { art: 'geschichte', fn: start }); }
      });
      platz.ruf.textContent = t('bg.schreib');
    }
    start();
  }

  /* ---------- 8 Meine Mappe (frei) ---------- */
  const mappeZeilen = pd => (pd.mappe || []).slice().reverse().map(e => [e.titel + ' (' + e.datum + ')', e.text]);
  function mappe(box) {
    const s0 = LA.shell && LA.shell.session, z = mappeZeilen((s0 && s0.pdata) || {});
    box.classList.add('w9-frei');
    if (!z.length) { box.replaceChildren(h('p', { class: 'w9-ruf', text: t('mappe.leer') })); return; }
    box.replaceChildren(h('p', { class: 'free-hint', text: t('mappe.hinweis') }), h('ul', { class: 'w9-mappe' }, z.map(([kopf, text]) => h('li', {}, h('h3', { class: 'w9-titel', text: kopf }),
      h('p', { class: 'w9-fertigtext' }, stimme() ? hoerKnopf(text, 'klein') : null, text)))));
  }
  /** Lehrkraftbereich: Mappe des Kindes anzeigen (nicht bewertet). */
  function teacherView(sec, pd) {
    const z = mappeZeilen(pd || {});
    sec.append(h('h3', { text: t('lk.mappe') }), z.length ? h('ul', { class: 'w9-lk-mappe' }, z.map(([kopf, text]) => h('li', {}, h('b', { text: kopf }), h('br'), text))) : h('p', { class: 't-mute', text: t('lk.mappe.leer') }),
      h('p', { class: 't-mute', text: t('lk.mappe.hinweis') }));
  }

  /* ---------- Rahmen ---------- */
  function modus(id, f) {
    const gen = (level, lp, rng) => { const tk = f.make(naechstes(id + '|' + level + '|' + lp + (nichtleser() ? '|nl' : ''), f.pool(level, lp), rng), level, lp, rng); tk.lp = lp; return tk; };
    return {
      make: (k, level, lp, rng) => { const tk = f.make(k, level, lp, rng); tk.lp = lp; return tk; },
      check: f.check, render: f.render, input: f.input, applyHint: f.applyHint, praise: f.praise,
      onResult: (task, res) => { if (res.check) { cur.stellen = res.check.stellen || null; cur.code = res.check.errorCode || null; } },
      generate: gen,
      variant: (task, rng, lp) => gen(task.level, lp, rng),
      example: (level, lp, rng) => { const tk = f.make(f.pool(level, lp)[0], level, lp, rng); tk.lp = lp; return tk; },
      label: task => task.loesung,
      brief: a => String(a).replace(/^[^|]*\|/, ''),
      resultText: sum => t('res.' + sum.stars)
    };
  }

  const FORMEN = { laute, silben, merkwort, muster, tricks };
  const modes = {};
  for (const m of LA.data.manifest.modes || []) if (FORMEN[m.id]) modes[m.id] = modus(m.id, FORMEN[m.id]);
  modes.mustertext = { free: mustertext };
  modes.geschichte = { free: geschichte };
  modes.mappe = { free: mappe };

  LA.app = { modes, teacherView, W9: { FORMEN, lautPool, musterVorne, mappeZeilen, schreibPruefung } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
