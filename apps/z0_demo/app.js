/* DaZ: neu – Demo-App z0 „Schulsachen“ (DAZ-LERNAPPS.md B1, Formen 2, 7, 10) auf dem DaZ-Kern.
   Wortpakete = Stufen (N1 zu 6 Wörtern, N2 zu 8; Stufe 4 = alle Wörter). Auswahl je Runde ohne Wiederholung,
   gewichtet über den Leitner-Kasten je Wort (pdata.leitner, Schlüssel = Wort-ID). */
(function (g) {
  'use strict';
  const LA = g.LA;
  const h = (...a) => LA.h(...a);
  const t = (k, v) => LA.t(k, v);
  const W = id => LA.woerter.get(id);
  const label = id => LA.woerter.label(id);
  const GROESSE = { F: 6, S: 8 }, RUNDE = { F: 5, S: 8 };
  const NUR_BUCHSTABEN = /^[A-Za-zÄÖÜäöüß]+$/;

  /* ---------- Wortvorrat, Pakete, Stufen ---------- */
  function pool(mode, lp) {
    return LA.woerter.liste({ wortart: 'nomen', mitBild: true, niveau: lp === 'F' ? 1 : 2 })
      .filter(id => mode !== 'merkwort' || NUR_BUCHSTABEN.test(W(id).wort));
  }
  /** Drei Pakete für die Stufen 1–3; ein Rest kleiner als eine Runde kommt zum vorigen Paket. */
  function pakete(mode, lp) {
    const p = LA.woerter.pakete(pool(mode, lp), GROESSE[lp]);
    while (p.length > 1 && p[p.length - 1].length < RUNDE[lp]) { const rest = p.pop(); p[p.length - 1] = p[p.length - 1].concat(rest); }
    return p.slice(0, 3);
  }
  function stufe(mode, level, lp) { return level >= 4 ? pool(mode, lp) : (pakete(mode, lp)[level - 1] || pool(mode, lp)); }

  /* ---------- Leitner: Reihenfolge der Wörter einer Runde ---------- */
  function kasten() { const s = LA.shell && LA.shell.session; return s && s.pdata ? new LA.engine.Leitner(s.pdata.leitner) : null; }
  /** Jede ID genau einmal; ab 6 Karten im Kasten zu 60 % aus Fach 1–2 (neue Wörter zählen dazu), zu 40 % aus Fach 3–5. */
  function reihenfolge(ids, L, rng) {
    const imKasten = L ? ids.filter(id => L.box(id) > 0).length : 0;
    if (imKasten < 6) return rng.shuffle(ids);
    const lo = rng.shuffle(ids.filter(id => L.box(id) <= 2)), hi = rng.shuffle(ids.filter(id => L.box(id) >= 3)), out = [];
    while (lo.length || hi.length) out.push((lo.length && (!hi.length || rng.next() < 0.6) ? lo : hi).shift());
    return out;
  }
  /* Je Runde (eigener Zufallsgenerator) ein Stapel ohne Wiederholung; leer → neu gemischt. */
  const stapel = new WeakMap();
  function naechstes(mode, level, lp, rng) {
    const sig = mode + '|' + level + '|' + lp;
    let s = stapel.get(rng);
    if (!s || s.sig !== sig || !s.q.length) { s = { sig, q: reihenfolge(stufe(mode, level, lp), kasten(), rng) }; stapel.set(rng, s); }
    return s.q.shift();
  }

  /* ---------- Aufgaben ---------- */
  const base = (kind, id, extra) => Object.assign({
    key: kind[0] + ':' + id, kind, answerType: 'component', wide: true, say: label(id), data: { id },
    meta: { competence: { hoeren: 'verstehen', artikel: 'artikel', merkwort: 'schreiben' }[kind] }
  }, extra);
  const hinweise = (kind, id) => [{ stage: 1, text: t('h1.' + kind), action: 'h1' }, { stage: 2, text: t('h2', { label: label(id) }), action: 'h2' }];

  const make = {
    hoeren(id, lp, rng) {
      const abl = LA.woerter.ablenker(id, (lp === 'F' ? 3 : 6) - 1, rng, { pool: pool('hoeren', 'S') });
      return base('hoeren', id, { prompt: t('p.hoeren'), spoken: t('p.hoeren') + ' ' + label(id), solution: id, data: { id, choices: rng.shuffle([id].concat(abl)) }, hints: hinweise('hoeren', id) });
    },
    artikel(id) {
      return base('artikel', id, { prompt: t('p.artikel'), spoken: t('p.artikel') + ' ' + W(id).wort, solution: W(id).genus, hints: hinweise('artikel', id) });
    },
    merkwort(id) {
      return base('merkwort', id, { prompt: t('p.merkwort'), spoken: t('p.merkwort') + ' ' + label(id), solution: W(id).wort, hints: hinweise('merkwort', id) });
    }
  };
  const check = {
    hoeren: (task, a) => (a === task.solution ? { ok: true } : { ok: false, errorCode: 'WORT_VERWECHSELT' }),
    artikel: (task, a) => (a === task.solution ? { ok: true } : { ok: false, errorCode: 'ART_GENUS', data: { richtung: a + '>' + task.solution } }),
    merkwort(task, a) {
      const r = LA.schreibcheck.pruefe(String(a || ''), task.solution);
      return r.ok ? { ok: true } : { ok: false, errorCode: r.codes[0] || 'RS_LAUT_FEHLT', stellen: r.stellen };
    }
  };

  /* ---------- Darstellung und Eingabe ---------- */
  let cur = {};                                          // Bezug der laufenden Aufgabe: Karte, Knöpfe, Ablage, Tastatur
  const sprichtAuto = () => !!(LA.shell && LA.shell.autoSpeak && LA.shell.autoSpeak());
  const stimme = () => !!(LA.speech && LA.speech.available && LA.speech.enabled);
  const silbenModus = ctx => (ctx.settings && ctx.settings.silben) || 'boegen';

  function renderHoeren(stage, task, ctx) {
    cur = { task };
    const rd = stage.closest('.round'); if (rd) rd.dataset.kind = task.kind;        // Layout je Übung (app.css)
    if (stimme()) {
      const b = h('button', { type: 'button', class: 'btn hoer-btn', 'aria-label': t('btn.nochmal'), onclick: () => ctx.speech.speak(task.say) });
      b.innerHTML = LA.icon('speaker');
      stage.append(b);
      if (!sprichtAuto()) ctx.speech.speak(task.say);
    } else {                                             // ohne Gerätestimme: Wort lesen statt hören
      if (LA.shell && LA.shell.promptEl) LA.shell.promptEl.textContent = t('p.hoeren.lesen');
      const e = W(task.data.id);
      stage.append(h('div', { class: 'lese-wort' }, h('span', { class: 'art-' + e.genus, text: LA.grammatik.artikel(e.genus, 'nom', 'best') }), ' ', LA.Silben.render(e.silben, silbenModus(ctx))));
    }
  }
  function inputHoeren(entry, task, submit) {
    const grid = h('div', { class: 'pick-grid n' + task.data.choices.length });
    cur.picks = task.data.choices.map(id => {
      const b = h('button', { type: 'button', class: 'pick', 'data-id': id, 'aria-label': W(id).wort, onclick: () => { cur.last = b; submit(id); } }, LA.symbol(W(id).bild, ''));
      grid.append(b);
      return b;
    });
    entry.append(grid);
    return {
      mark: k => { if (k === 'ok' && cur.last) cur.last.classList.add('is-ok'); },
      solution: tk => cur.picks.forEach(b => b.classList.toggle('is-solution', b.dataset.id === tk.solution)),
      lock: () => cur.picks.forEach(b => { b.disabled = true; })
    };
  }

  function renderArtikel(stage, task, ctx) {
    cur = { task };
    const rd = stage.closest('.round'); if (rd) rd.dataset.kind = task.kind;        // Layout je Übung (app.css)
    cur.card = new LA.WordCard(stage, { id: task.data.id, artikel: false, rueckseite: false, silben: silbenModus(ctx) });
  }
  function inputArtikel(entry, task, submit) {
    const e = W(task.data.id);
    const chip = h('div', { class: 'art-chip', 'aria-label': e.wort }, LA.symbol(e.bild, ''), h('span', { text: e.wort }));
    const vorrat = h('div', { class: 'art-pool' }, chip);
    const SYM = { m: '●', f: '▲', n: '■' };
    cur.garagen = {};
    const reihe = h('div', { class: 'garagen' }, ['m', 'f', 'n'].map(gn => (cur.garagen[gn] = h('div', { class: 'garage art-' + gn, 'data-genus': gn, role: 'button', 'aria-label': t('garage.' + gn) },
      h('span', { class: 'garage-dach', 'aria-hidden': 'true' }), h('span', { class: 'garage-art', text: t('garage.' + gn) }), h('span', { class: 'garage-sym', 'aria-hidden': 'true', text: SYM[gn] })))));
    entry.append(vorrat, reihe);
    cur.dz = new LA.DropZones(entry, { items: [{ id: 'w', el: chip }], zones: ['m', 'f', 'n'].map(gn => ({ id: gn, el: cur.garagen[gn] })), onDrop: (i, gn) => { cur.last = gn; submit(gn); } });
    return {
      mark: k => { if (k === 'ok') cur.garagen[cur.last].classList.add('is-ok'); },
      retry: () => cur.dz.setValue({}),
      solution: tk => { cur.dz.setValue({ w: tk.solution }); cur.garagen[tk.solution].classList.add('is-solution'); },
      lock: () => cur.dz.lock()
    };
  }

  function renderMerkwort(stage, task, ctx) {
    cur = { task };
    const rd = stage.closest('.round'); if (rd) rd.dataset.kind = task.kind;        // Layout je Übung (app.css)
    cur.card = new LA.WordCard(stage, { id: task.data.id, rueckseite: false, silben: silbenModus(ctx) });
  }
  function inputMerkwort(entry, task, submit, ctx) {
    const e = W(task.data.id), lp = ctx.lp;
    const box = h('div', { class: 'merk-box' });
    const go = h('button', { type: 'button', class: 'btn btn-primary merk-go', text: t('btn.gemerkt'), onclick: () => {
      cur.card.cover(true);
      cur.stage = ctx.stage; if (cur.stage) cur.stage.classList.add('is-schreiben');      // Karte wird klein: nur noch das Wort (abgedeckt), damit Tastatur und Karte passen
      if (LA.shell && LA.shell.promptEl) LA.shell.promptEl.textContent = t('p.merkwort.schreiben');
      go.remove();
      cur.kb = new LA.Keyboard(box, lp === 'F'
        ? { layout: 'vorgabe', buchstaben: [...e.wort], ablenker: 2, ersterGross: true, rng: ctx.rng, maxLen: e.wort.length + 4, onOk: tx => { if (tx) submit(tx); } }
        : { layout: 'abc', maxLen: e.wort.length + 6, onOk: tx => { if (tx) submit(tx); } });
      ctx.onLeave(() => cur.kb && cur.kb.destroy());
    } });
    box.append(go);
    entry.append(box);
    return {
      mark: k => { if (!cur.kb) return; cur.kb.mark(k); if (k === 'again' && cur.stellen) cur.kb.markStellen(cur.stellen); },
      solution: tk => { cur.card.cover(false); if (cur.kb) { cur.kb.clear(); cur.kb.type(tk.solution, true); cur.kb.mark(''); } },
      lock: () => { if (cur.kb) cur.kb.lock(); go.disabled = true; }
    };
  }

  /* ---------- Hilfen ---------- */
  function applyHint(hint, task, ctx) {
    const id = task.data.id, e = W(id);
    if (task.kind === 'hoeren') {
      if (hint.action === 'h1' && cur.picks) {                // Auswahl wird kleiner (2 statt 3/6), Wort langsam in Silben
        const keep = cur.picks.find(b => b.dataset.id !== task.solution && b !== cur.last) || cur.picks.find(b => b.dataset.id !== task.solution);
        cur.picks.forEach(b => { if (b.dataset.id !== task.solution && b !== keep) b.hidden = true; });
        ctx.speech.speakSlow([LA.grammatik.artikel(e.genus, 'nom', 'best')].concat(e.silben));
      }
      if (hint.action === 'h2' && cur.picks) cur.picks.forEach(b => { b.hidden = false; b.classList.toggle('is-solution', b.dataset.id === task.solution); });
    }
    if (task.kind === 'artikel' && cur.garagen) {
      if (hint.action === 'h1') { const weg = ['m', 'f', 'n'].find(gn => gn !== task.solution && gn !== cur.last) || ['m', 'f', 'n'].find(gn => gn !== task.solution); cur.garagen[weg].hidden = true; }
      if (hint.action === 'h2') Object.values(cur.garagen).forEach(gEl => { gEl.hidden = false; });
    }
    if (task.kind === 'merkwort' && cur.card && hint.action === 'h1' && cur.kb) {        // Wort 1,5 s zeigen, dann wieder abdecken
      LA.Cover.flash(cur.card, 1500, ctx.onLeave);
    }
    if (hint.action === 'h2' && stimme()) ctx.speech.speak(label(id));
  }

  /* ---------- Leitner fortschreiben (nur bei abgeschlossener Aufgabe) ---------- */
  function onResult(task, res) {
    if (task.kind === 'merkwort') cur.stellen = res.check && res.check.stellen;
    if (res.result !== 'ok' && res.result !== 'solution') return;
    const s = LA.shell && LA.shell.session;
    if (!s || !s.pdata) return;
    const L = new LA.engine.Leitner(s.pdata.leitner), st = LA.shell.round && LA.shell.round.st;
    L.answer(task.data.id, res.result === 'ok' && !(st && st.hint > 0), true, LA.engine.Leitner.day());
    s.pdata.leitner = L.toJSON();
    LA.shell.save();
  }

  const praise = task => (W(task.data.id).wortart === 'nomen' ? t('ok', { label: label(task.data.id) }) : t('ok.verb', { Wort: W(task.data.id).wort }));
  function modus(kind, render, input) {
    return {
      make: (id, lp, rng) => make[kind](id, lp, rng),
      generate: (level, lp, rng) => make[kind](naechstes(kind, level, lp, rng), lp, rng),
      variant: (task, rng, lp) => make[kind](naechstes(kind, task.level, lp, rng), lp, rng),
      example: (level, lp, rng) => make[kind](stufe(kind, level, lp)[0], lp, rng),
      check: check[kind], render, input, applyHint, onResult, praise,
      label: task => label(task.data.id),
      brief: a => String(a),
      resultText: sum => t('res.' + sum.stars)
    };
  }

  LA.app = {
    pool, pakete, stufe, reihenfolge,                    // für Tests
    modes: {
      hoeren: modus('hoeren', renderHoeren, inputHoeren),
      artikel: modus('artikel', renderArtikel, inputArtikel),
      merkwort: modus('merkwort', renderMerkwort, inputMerkwort)
    }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
