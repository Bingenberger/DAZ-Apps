/* DaZ: neu – Artikel-Werkstatt W1 (DAZ-LERNAPPS.md B3 W1): Garagen der/die/das (+ Mehrzahl-die, ein/eine, kein/keine),
   Artikel-Memory, Lückensätze, bestimmt/unbestimmt, kein/keine, Komposita, Regel-Detektiv.
   Wortvorrat = Wörter des Manifests (Nomen mit Bild); Einstellung „Nur Wörter aus Kiste“ (settings.app.kiste) mit Rückfall auf alle,
   wenn weniger als 4 Wörter übrig bleiben. Auswahl je Runde ohne Wiederholung, gewichtet über den Leitner-Kasten (pdata.leitner). */
(function (g) {
  'use strict';
  const LA = g.LA;
  const h = (...a) => LA.h(...a);
  const t = (k, v) => LA.t(k, v);
  const W = id => LA.woerter.get(id);
  const label = (id, zahl) => LA.woerter.label(id, zahl);
  const SYM = { m: '●', f: '▲', n: '■', pl: '◆' };
  const GARAGEN = { 1: ['m', 'f'], 2: ['m', 'f', 'n'], 3: ['m', 'f', 'n', 'pl'], 4: ['ein', 'eine'], 5: ['kein', 'keine'] };
  const MIN_KISTE = 4;

  /* ---------- Einstellungen und Wortvorrat ---------- */
  const einst = () => Object.assign({ kiste: 'alle', farben: true, symbole: true, silben: 'boegen' }, (LA.profiles && LA.profiles.root && LA.profiles.settings.app) || {});
  const nomenMitBild = () => LA.woerter.liste({ wortart: 'nomen', mitBild: true });
  /** Grundvorrat je Lernweg: N1 nur Kernwortschatz (Niveau 1), N2 alle Nomen mit Bild. */
  function basis(lp) {
    const alle = nomenMitBild(), n1 = alle.filter(id => W(id).niveau === 1);
    return lp === 'F' && n1.length >= 8 ? n1 : alle;
  }
  /** Passt das Wort zur Stufe? Stufe 1 nur der/die; Wörter nur in der Mehrzahl (die Eltern) nur in Stufe 3. */
  function stufePasst(level, id) {
    const e = W(id);
    if (level === 3) return !!(e.genus || e.nurMehrzahl);
    if (e.nurMehrzahl || !e.genus) return false;
    return level === 1 ? e.genus !== 'n' : true;
  }
  /** Wörter für Lernweg und Stufe; filter (optional) schränkt weiter ein. Kisten-Filter fällt bei < 4 Treffern weg. */
  function pool(lp, level, filter) {
    let p = basis(lp).filter(id => stufePasst(level, id) && (!filter || filter(id)));
    if (!p.length && lp === 'F') p = basis('S').filter(id => stufePasst(level, id) && (!filter || filter(id)));
    const k = einst().kiste;
    if (k && k !== 'alle') {
      const nurKiste = p.filter(id => (W(id).kisten || []).includes(k));
      if (nurKiste.length >= MIN_KISTE) return nurKiste;
    }
    return p;
  }

  /* ---------- Leitner: Reihenfolge der Wörter einer Runde ---------- */
  function kasten() { const s = LA.shell && LA.shell.session; return s && s.pdata ? new LA.engine.Leitner(s.pdata.leitner) : null; }
  function reihenfolge(ids, L, rng) {
    const imKasten = L ? ids.filter(id => L.box(id) > 0).length : 0;
    if (imKasten < 6) return rng.shuffle(ids.slice());
    const lo = rng.shuffle(ids.filter(id => L.box(id) <= 2)), hi = rng.shuffle(ids.filter(id => L.box(id) >= 3)), out = [];
    while (lo.length || hi.length) out.push((lo.length && (!hi.length || rng.next() < 0.6) ? lo : hi).shift());
    return out;
  }
  /* Je Runde (eigener Zufallsgenerator) ein Stapel ohne Wiederholung; leer → neu gemischt. */
  const stapel = new WeakMap();
  function naechstes(sig, ids, rng) {
    sig = sig + '|' + einst().kiste;
    let s = stapel.get(rng);
    if (!s || s.sig !== sig || !s.q.length) { s = { sig, q: reihenfolge(ids, kasten(), rng) }; stapel.set(rng, s); }
    return s.q.shift();
  }

  /* ---------- Artikel-Bausteine ---------- */
  const art = (genus, sorte) => LA.grammatik.artikel(genus, 'nom', sorte);
  /** „ein Stift“, „keine Schere“ */
  const unbestNP = (id, kein) => art(W(id).genus, kein ? 'kein' : 'unbest') + ' ' + W(id).wort;
  const silbenModus = ctx => (ctx && ctx.settings && ctx.settings.silben) || einst().silben;
  const stimme = () => !!(LA.speech && LA.speech.available && LA.speech.enabled);

  /** Garagen-Reihe mit Dach, Artikelwort und Symbol; Farbe nur zusätzlich (Klasse art-…). */
  function garagenReihe(zonen) {
    const els = {};
    const reihe = h('div', { class: 'garagen n' + zonen.length }, zonen.map(z => (els[z] = h('div', {
      class: 'garage art-' + (SYM[z] ? z : 'u'), 'data-z': z, role: 'button', 'aria-label': t(z === 'pl' ? 'garage.pl.lang' : 'garage.' + z)
    }, h('span', { class: 'garage-dach', 'aria-hidden': 'true' }), h('span', { class: 'garage-art', text: t('garage.' + z) }),
    SYM[z] ? h('span', { class: 'garage-sym', 'aria-hidden': 'true', text: SYM[z] }) : null))));
    return { reihe, els };
  }
  /** Wort-Chip zum Ziehen: Bild (bei Mehrzahl zweimal) und Wort. */
  function chip(id, zahl) {
    const e = W(id), pl = zahl === 'pl' || e.nurMehrzahl, wort = pl ? e.plural || e.wort : e.wort;
    const bilder = e.bild ? (pl ? [LA.symbol(e.bild, ''), LA.symbol(e.bild, '')] : [LA.symbol(e.bild, '')]) : [];
    return h('div', { class: 'art-chip' + (pl ? ' is-pl' : ''), 'aria-label': wort }, h('span', { class: 'chip-bilder' }, bilder), h('span', { text: wort }));
  }
  /** Bildkarte ohne Artikel: Bild (Mehrzahl dreimal), Wort in Silben, Knopf „Hör noch einmal“ (nur das Wort, ohne Artikel). */
  function karte(stage, id, zahl, ctx, sagen) {
    const e = W(id), pl = zahl === 'pl' || e.nurMehrzahl;
    const bilder = h('div', { class: pl ? 'k-bilder is-pl' : 'k-bilder' }, e.bild ? (pl ? [0, 1, 2] : [0]).map(() => LA.symbol(e.bild, '')) : h('span', { class: 'k-gross', text: e.wort }));
    const wort = LA.Silben.render(pl ? (e.plSilben || [e.plural || e.wort]) : e.silben, silbenModus(ctx));
    wort.classList.add('k-wort');
    const el = h('div', { class: 'w1-karte' }, bilder, wort);
    if (LA.speech) el.append(LA.iconBtn('speaker', t('btn.nochmal'), () => LA.speech.speak(sagen), 'speak k-speak'));
    stage.append(el);
    return el;
  }
  function stil(stage, ctx) {
    const s = Object.assign(einst(), (ctx && ctx.settings) || {}), rd = stage.closest('.round') || stage;
    rd.classList.toggle('w1-ohnefarben', s.farben === false);
    rd.classList.toggle('w1-ohnesymbol', s.symbole === false);
  }

  let cur = {};

  /* ---------- Form 1: Garagen-Spiel ---------- */
  const garagen = {
    make(id, level, lp, rng, zahl) {
      const e = W(id);
      if (level === 3) zahl = e.nurMehrzahl ? 'pl' : e.nurEinzahl ? 'sg' : zahl || (rng.next() < 0.33 ? 'pl' : 'sg');
      else zahl = 'sg';
      const pl = zahl === 'pl';
      const solution = pl ? 'pl' : level === 4 ? art(e.genus, 'unbest') : level === 5 ? art(e.genus, 'kein') : e.genus;
      const loesung = level >= 4 ? unbestNP(id, level === 5) : label(id, pl ? 'pl' : undefined);
      const say = pl ? e.plural || e.wort : e.wort;
      return {
        key: 'garagen:' + id + (pl ? ':pl' : level >= 4 ? ':' + solution : ''), kind: 'garagen', answerType: 'component', wide: true, level,
        prompt: t('p.garagen'), say, spoken: t('p.garagen') + ' ' + say, solution, loesung,
        data: { id, zahl, level }, meta: { competence: 'genus' },
        hints: [{ stage: 1, text: t('h1'), spoken: t('h1') + ' ' + loesung, action: 'h1' }, { stage: 2, text: t('h2', { label: loesung }), action: 'h2' }]
      };
    },
    check(task, a) {
      if (a === task.solution) return { ok: true };
      if (task.data.level === 3 && (a === 'pl' || task.solution === 'pl')) return { ok: false, errorCode: 'ART_PL' };
      return { ok: false, errorCode: task.data.level >= 4 ? 'ART_UNBEST' : 'ART_GENUS', data: { richtung: a + '>' + task.solution } };
    },
    praise(task) {
      if (task.data.zahl === 'pl') return t('ok.pl', { label: task.loesung });
      return task.data.level >= 4 ? t('ok.unbest', { np: task.loesung }) : t('ok', { label: task.loesung });
    },
    render(stage, task, ctx) {
      cur = { task };
      const rd = stage.closest('.round'); if (rd) rd.dataset.kind = task.kind;
      stil(stage, ctx);
      karte(stage, task.data.id, task.data.zahl, ctx, task.say);
    },
    input(entry, task, submit) {
      const c = chip(task.data.id, task.data.zahl), { reihe, els } = garagenReihe(GARAGEN[task.data.level]);
      cur.garagen = els;
      entry.append(h('div', { class: 'art-pool' }, c), reihe);
      cur.dz = new LA.DropZones(entry, { items: [{ id: 'w', el: c }], zones: Object.keys(els).map(z => ({ id: z, el: els[z] })), onDrop: (i, z) => { cur.lastZ = z; submit(z); } });
      return {
        mark: k => { if (k === 'ok' && cur.garagen[cur.lastZ]) cur.garagen[cur.lastZ].classList.add('is-ok'); },
        retry: () => cur.dz.setValue({}),
        solution: tk => { cur.dz.setValue({ w: tk.solution }); cur.garagen[tk.solution].classList.add('is-solution'); },
        lock: () => cur.dz.lock()
      };
    },
    applyHint(hint, task) {
      if (hint.action !== 'h1') return;
      if (stimme() && !(LA.shell && LA.shell.autoSpeak && LA.shell.autoSpeak())) LA.speech.speak(task.loesung);   // N1: die Eule spricht „Hör noch einmal. der Stift“
      const gEl = cur.garagen && cur.garagen[task.solution];
      if (gEl) { gEl.classList.remove('is-blink'); void gEl.offsetWidth; gEl.classList.add('is-blink'); }
    },
    pool: (level, lp) => pool(lp, level)
  };

  /* ---------- Rahmen: Modus aus einer Form ---------- */
  function onResult(task, res) {
    if (res.result !== 'ok' && res.result !== 'solution') return;
    const s = LA.shell && LA.shell.session;
    if (!s || !s.pdata) return;
    const L = new LA.engine.Leitner(s.pdata.leitner), st = LA.shell.round && LA.shell.round.st;
    L.answer(task.data.id, res.result === 'ok' && !(st && st.hint > 0), true, LA.engine.Leitner.day());
    s.pdata.leitner = L.toJSON();
    LA.shell.save();
  }
  function modus(id, f) {
    const gen = (level, lp, rng) => f.make(naechstes(id + '|' + level + '|' + lp, f.pool(level, lp), rng), level, lp, rng);
    return {
      make: f.make, check: f.check, render: f.render, input: f.input, applyHint: f.applyHint, praise: f.praise, onResult,
      generate: gen,
      variant: (task, rng, lp) => gen(task.level || task.data.level, lp, rng),
      example: (level, lp, rng) => f.make(f.pool(level, lp)[0], level, lp, rng),
      label: task => task.loesung,
      brief: a => String(a),
      resultText: sum => t('res.' + sum.stars)
    };
  }

  const FORMEN = { garagen };
  const modes = {};
  for (const m of LA.data.manifest.modes || []) if (FORMEN[m.id]) modes[m.id] = modus(m.id, FORMEN[m.id]);

  LA.app = {
    modes,
    W1: { SYM, garagen: level => GARAGEN[level].slice(), pool, basis, stufePasst, reihenfolge }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
